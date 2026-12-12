import { logNavigation } from './navigationLog'
import { isStackTouchBlocked } from './plugins/navigationSchedulerPlugin'

/**
 * 화면 전환 중 탭 보정 (전역, 한 번 설치).
 *
 * SEED AppScreen은 Stackflow `usePreventTouchDuringTransition`으로 전환(약 300ms) 동안
 * touchstart/touchend를 preventDefault한다. 터치 기기에서는 그래서 click이 아예 생기지 않아,
 * 화면이 열리자마자 누른 헤더 뒤로가기·목록 항목·버튼이 조용히 무시됐다.
 *
 * 전환 중(또는 직후)에 시작·끝난 한 손가락 탭이고, touch가 실제로 막혔다면
 * 눌린 버튼·링크에 click()을 한 번 보낸다. 이동은 navigationSchedulerPlugin이 전환 뒤로 미룬다.
 *
 * - touch가 막히지 않았으면 브라우저가 click을 만들므로 아무것도 하지 않는다 (중복 실행 없음).
 * - 손가락이 움직였으면(스크롤) 탭이 아니다.
 * - 나가는 중(exit-*)인 화면 안의 요소는 누르지 않는다.
 * - 리스너는 document capture 단계라 AppScreen의 stopPropagation보다 먼저 받는다.
 */

const CLICKABLE_SELECTOR = [
  'button',
  'a[href]',
  'label',
  'summary',
  '[role="button"]',
  '[role="link"]',
  '[role="tab"]',
  '[role="menuitem"]',
  '[role="option"]',
  '[role="checkbox"]',
  '[role="radio"]',
  '[role="switch"]',
].join(',')

/** 탭으로 볼 최대 이동 거리 */
const TAP_MOVE_TOLERANCE_PX = 10
/** loading이 끝난 뒤에도 touch 차단 리스너가 풀리기까지(React effect) 여유 */
const BLOCK_RELEASE_GRACE_MS = 120

type Gesture = {
  target: HTMLElement
  x: number
  y: number
  moved: boolean
  duringTransition: boolean
  start: TouchEvent
}

let gesture: Gesture | null = null
let installed = false

function clickableOf(node: EventTarget | null): HTMLElement | null {
  if (!(node instanceof Element)) return null
  const element = node.closest(CLICKABLE_SELECTOR)
  if (!(element instanceof HTMLElement)) return null
  if (element.matches(':disabled, [aria-disabled="true"], [data-disabled]')) return null
  // SEED AppScreen 루트: data-activity-id + data-transition-state
  const activity = element.closest('[data-activity-id][data-transition-state]')
  if (activity?.getAttribute('data-transition-state')?.startsWith('exit')) return null
  return element
}

function handleTouchStart(event: TouchEvent) {
  const touch = event.touches[0]
  const target = event.touches.length === 1 ? clickableOf(event.target) : null
  if (!touch || !target) {
    gesture = null
    return
  }
  gesture = {
    target,
    x: touch.clientX,
    y: touch.clientY,
    moved: false,
    duringTransition: isStackTouchBlocked(BLOCK_RELEASE_GRACE_MS),
    start: event,
  }
}

function handleTouchMove(event: TouchEvent) {
  const touch = event.touches[0]
  if (!gesture || !touch) return
  if (
    Math.abs(touch.clientX - gesture.x) > TAP_MOVE_TOLERANCE_PX ||
    Math.abs(touch.clientY - gesture.y) > TAP_MOVE_TOLERANCE_PX
  ) {
    gesture.moved = true
  }
}

function handleTouchEnd(event: TouchEvent) {
  const current = gesture
  gesture = null
  if (!current || current.moved || event.touches.length > 0) return
  if (!current.duringTransition && !isStackTouchBlocked(BLOCK_RELEASE_GRACE_MS)) return

  // 이벤트 전파가 끝난 뒤에야 다른 리스너가 preventDefault했는지 알 수 있다
  setTimeout(() => {
    if (!current.start.defaultPrevented && !event.defaultPrevented) return
    if (!current.target.isConnected || clickableOf(current.target) !== current.target) return
    logNavigation('tap-during-transition', {
      label: current.target.getAttribute('aria-label') ?? current.target.textContent?.trim().slice(0, 20),
    })
    current.target.click()
  }, 0)
}

function handleTouchCancel() {
  gesture = null
}

export function installTransitionTapRecovery(): void {
  if (installed || typeof document === 'undefined') return
  installed = true
  const options = { capture: true, passive: true } as const
  document.addEventListener('touchstart', handleTouchStart, options)
  document.addEventListener('touchmove', handleTouchMove, options)
  document.addEventListener('touchend', handleTouchEnd, options)
  document.addEventListener('touchcancel', handleTouchCancel, options)
}
