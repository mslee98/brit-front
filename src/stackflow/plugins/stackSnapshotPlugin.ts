import type { Stack, StackflowPlugin } from '@stackflow/core'

export interface LiveActivity {
  id: string
  name: string
}

/** 퇴장 중·퇴장 완료를 뺀 현재 스택 (아래 → 위) */
let liveActivities: LiveActivity[] = []
let liveEpoch = 0
const listeners = new Set<() => void>()

export function getLiveActivities(): readonly LiveActivity[] {
  return liveActivities
}

export function getLiveActivityNames(): readonly string[] {
  return liveActivities.map((activity) => activity.name)
}

/** 스택 스냅샷 변경 구독 — AuthEntryNavigation 등 */
export function subscribeLiveActivities(listener: () => void): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function getLiveActivitiesEpoch(): number {
  return liveEpoch
}

function notify() {
  liveEpoch += 1
  listeners.forEach((listener) => listener())
}

export function stackSnapshotPlugin(): StackflowPlugin {
  const sync = (stackActions: { getStack: () => Stack }) => {
    const next = stackActions
      .getStack()
      .activities.filter(
        (activity) =>
          activity.transitionState === 'enter-active' ||
          activity.transitionState === 'enter-done',
      )
      .map((activity) => ({ id: activity.id, name: activity.name }))

    const same =
      next.length === liveActivities.length &&
      next.every(
        (activity, index) =>
          activity.id === liveActivities[index]?.id &&
          activity.name === liveActivities[index]?.name,
      )
    liveActivities = next
    if (!same) notify()
  }

  return () => ({
    key: 'plugin-stack-snapshot',
    onInit({ actions }) {
      sync(actions)
    },
    onChanged({ actions }) {
      sync(actions)
    },
  })
}
