import { getLiveActivities } from './plugins/stackSnapshotPlugin'
import { actions } from './stackflow'

/**
 * 로그아웃·세션 만료 후 스택을 루트 Login으로 정리합니다.
 * `replace('Login')`만 하면 My·AccountSettings 등 depth가 남아
 * 헤더/제스처 뒤로가기로 이전 화면에 진입할 수 있습니다.
 *
 * `entry: 'forced'` — Login에서 뒤로가기 비활성 (홈·설정 잔상 방지).
 *
 * @see navigateToRootHome — 로그인 성공 시 대칭 패턴
 */
export function navigateToRootLogin(
  activityCount?: number,
  options?: { animate?: boolean },
) {
  const liveCount = getLiveActivities().length
  const count = Math.max(activityCount ?? 0, liveCount)
  const popCount = Math.max(0, count - 1)
  if (popCount > 0) {
    actions.pop(popCount, { animate: false })
  }
  actions.replace(
    'Login',
    { entry: 'forced' },
    { animate: options?.animate ?? true },
  )
}
