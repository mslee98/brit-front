import type { StackflowPlugin } from '@stackflow/core'

import { logNavigation } from '../navigationLog'

/**
 * 화면 전환(enter/exit 애니메이션) 중에 들어온 이동을 전환이 끝난 뒤로 미룬다.
 *
 * Seed AppScreen 전환은 최상단 Activity의 transitionState 변화로 인라인 transform을 건다.
 * 전환이 겹치면 진행 중 애니메이션이 취소되고 도착 화면이 임시 위치에 남을 수 있어,
 * 사용자가 누른 이동이 반영되지 않은 것처럼 보인다.
 *
 * - push·replace: 이 플러그인의 onBefore 훅에서 막고 큐에 넣는다.
 * - pop: 막으면 안 된다. 다른 플러그인 훅은 계속 실행되어 history-sync가
 *   history.back()을 예약해 URL만 뒤로 간다. 호출부에서 `runWhenStackIdle`로 미룬다.
 * - loading 고착 시 STUCK_LOADING_MS 후 강제 idle + flush (헤더 뒤 먹통 완화).
 *
 * 별개로 SEED AppScreen(usePreventTouchDuringTransition)은 전환 중 touch 이벤트를 막아
 * 터치 기기에서 click이 아예 생기지 않는다. `isStackTouchBlocked`는 그 상태를 그대로 알려 준다
 * (워치독과 무관하게 Stackflow globalTransitionState를 따른다). @see transitionTapRecovery
 */

type Task = { key?: string; run: () => void }

/** Seed transitionDuration(300) + 여유 */
const STUCK_LOADING_MS = 700

let transitioning = false
/** Stackflow globalTransitionState === 'loading' 원본. 워치독이 바꾸지 않는다 */
let stackLoading = false
/** 마지막으로 loading이 끝난 시각 (performance.now). touch 차단 리스너는 React effect라 조금 늦게 풀린다 */
let stackLoadingEndedAt = -Infinity
let flushing = false
const queue: Task[] = []
let stuckTimer: ReturnType<typeof setTimeout> | null = null

/** SEED AppScreen이 touch를 막고 있거나 막 풀린 참인지 (전환 애니메이션 중·직후) */
export function isStackTouchBlocked(graceMs = 0): boolean {
  return stackLoading || performance.now() - stackLoadingEndedAt <= graceMs
}

export function isStackTransitioning(): boolean {
  return transitioning || queue.length > 0
}

/**
 * 전환 중이면 끝난 뒤 실행한다. key가 같은 작업은 하나만 대기한다
 * (전환 중 뒤로가기 연타가 여러 화면을 닫지 않도록).
 */
export function runWhenStackIdle(run: () => void, key?: string): void {
  if (!isStackTransitioning() || flushing) {
    run()
    return
  }
  if (key && queue.some((task) => task.key === key)) {
    logNavigation('drop-duplicate', { key })
    return
  }
  logNavigation('defer', { key })
  queue.push({ key, run })
}

function clearStuckWatchdog() {
  if (stuckTimer == null) return
  clearTimeout(stuckTimer)
  stuckTimer = null
}

function armStuckWatchdog() {
  clearStuckWatchdog()
  stuckTimer = setTimeout(() => {
    stuckTimer = null
    if (!transitioning) return
    logNavigation('force-idle', { reason: 'stuck-loading' })
    transitioning = false
    if (queue.length > 0) queueMicrotask(flush)
  }, STUCK_LOADING_MS)
}

function flush() {
  if (transitioning || flushing) return
  const task = queue.shift()
  if (!task) return
  flushing = true
  try {
    task.run()
  } finally {
    flushing = false
  }
  // 실행한 작업이 새 전환을 시작하면 남은 작업은 다음 idle에서 이어간다
  if (!transitioning && queue.length > 0) queueMicrotask(flush)
}

export function navigationSchedulerPlugin(): StackflowPlugin {
  return () => ({
    key: 'plugin-navigation-scheduler',
    onInit({ actions }) {
      transitioning = actions.getStack().globalTransitionState === 'loading'
      stackLoading = transitioning
      if (transitioning) armStuckWatchdog()
    },
    onChanged({ actions }) {
      const next = actions.getStack().globalTransitionState === 'loading'
      if (stackLoading && !next) stackLoadingEndedAt = performance.now()
      stackLoading = next
      const becameIdle = transitioning && !next
      transitioning = next
      if (next) {
        armStuckWatchdog()
      } else {
        clearStuckWatchdog()
      }
      if (becameIdle && queue.length > 0) queueMicrotask(flush)
    },
    onBeforePush({ actionParams, actions: { preventDefault, push } }) {
      logNavigation('push', { activity: actionParams.activityName })
      if (flushing || !isStackTransitioning()) return
      preventDefault()
      runWhenStackIdle(() => push(actionParams))
    },
    onBeforeReplace({ actionParams, actions: { preventDefault, replace } }) {
      logNavigation('replace', { activity: actionParams.activityName })
      if (flushing || !isStackTransitioning()) return
      preventDefault()
      runWhenStackIdle(() => replace(actionParams))
    },
    onBeforePop({ actions }) {
      logNavigation('pop', {
        from: actions.getStack().activities.find((a) => a.isTop)?.name,
      })
    },
  })
}
