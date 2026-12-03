import { useCallback, useState } from 'react'

import {
  useAuthStatus,
  useAuthUser,
} from '../features/auth/stores/authSession.store'
import type { AuthUserSummary } from '../features/auth/types/signup'

type EmbedAccountConfirmation = {
  authStatus: ReturnType<typeof useAuthStatus>
  user: AuthUserSummary | null
  /** claim/loadIntent 등 진행 가능 */
  accountReady: boolean
  /** 로그인됨 + 아직 이 팝업에서 미확인 */
  needsAccountConfirm: boolean
  confirmAccount: () => void
  /** 계정 전환(clearSession) 직전 호출 */
  resetAccountConfirmation: () => void
}

/**
 * Embed 팝업에서 진행 전 BRIT 계정을 한 번 확인한다 (B13).
 * 메인·Embed가 같은 localStorage 세션을 쓰므로(R12 잔존) 실수 완화가 목적이다.
 */
export function useEmbedAccountConfirmation(): EmbedAccountConfirmation {
  const authStatus = useAuthStatus()
  const user = useAuthUser()
  const [confirmedUserId, setConfirmedUserId] = useState<string | null>(null)

  const accountReady = Boolean(
    authStatus === 'authenticated' && user && confirmedUserId === user.id,
  )
  const needsAccountConfirm = Boolean(
    authStatus === 'authenticated' && user && !accountReady,
  )

  const confirmAccount = useCallback(() => {
    if (user) setConfirmedUserId(user.id)
  }, [user])

  const resetAccountConfirmation = useCallback(() => {
    setConfirmedUserId(null)
  }, [])

  return {
    authStatus,
    user,
    accountReady,
    needsAccountConfirm,
    confirmAccount,
    resetAccountConfirmation,
  }
}
