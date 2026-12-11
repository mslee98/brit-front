import { getMe } from '../api/auth.api'
import {
  applyServerAccountState,
  getAuthNextAction,
  isAuthenticated,
} from '../stores/authSession.store'
import { shouldUseHttpApi } from '../../../shared/api/apiMode'
import { tryRefreshAccessToken } from '../../../shared/api/httpClient'

/** 알림(SSE)은 서버 커밋 직전에 올 수 있어, 바뀐 상태가 보일 때까지 짧게 다시 확인한다. */
const RETRY_DELAYS_MS = [1000, 2000, 4000]

let inFlight: Promise<void> | null = null

async function syncOnce(): Promise<boolean> {
  const before = getAuthNextAction()
  const me = await getMe()
  if (me.nextAction === 'NONE' && before !== 'NONE' && shouldUseHttpApi()) {
    await tryRefreshAccessToken()
  }
  applyServerAccountState({ status: me.status, nextAction: me.nextAction })
  return me.nextAction !== before
}

/**
 * 가입 승인·반려처럼 로그인 뒤에 바뀐 계정 상태를 세션에 맞춘다.
 * 승인으로 NONE이 되면 토큰을 먼저 갱신해 JWT의 status도 ACTIVE로 바꾼다.
 * (refresh는 ACTIVE 사용자만 성공하므로 승인 전에는 호출하지 않는다.)
 *
 * @param options.expectChange 상태가 바뀌었다는 신호(승인·반려 알림)를 받았을 때 true.
 */
export function syncAccountStateFromServer(options?: { expectChange?: boolean }): Promise<void> {
  if (!isAuthenticated()) return Promise.resolve()
  if (inFlight) return inFlight
  const run = (async () => {
    try {
      if (await syncOnce()) return
      if (!options?.expectChange) return
      for (const delay of RETRY_DELAYS_MS) {
        await new Promise((resolve) => setTimeout(resolve, delay))
        if (!isAuthenticated() || (await syncOnce())) return
      }
    } catch {
      // 다음 포커스·알림 때 다시 맞춘다
    }
  })()
  inFlight = run
  return run.finally(() => {
    if (inFlight === run) inFlight = null
  })
}
