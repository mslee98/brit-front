/**
 * useAccountSettingsScreen
 *
 * 설정 허브: 주제 화면으로 이동 + 로그아웃.
 */
import { useCallback, useEffect, useState } from 'react'
import { useFlow, useStack } from '@stackflow/react'

import { getMe, logout, logoutAll } from '../api/auth.api'
import { clearSession, useAuthStatus } from '../stores/authSession.store'
import type { AuthMeResult } from '../types/signup'
import { navigateToRootLogin } from '../../../stackflow/navigateToRootLogin'

function getVerificationLabel(me: AuthMeResult): string {
  if (me.status === 'ACTIVE' && me.bankAccount.status === 'ACTIVE') {
    return '본인 인증 완료'
  }
  return '인증 필요'
}

export function useAccountSettingsScreen() {
  const { push } = useFlow()
  const { activities } = useStack()
  const authStatus = useAuthStatus()
  const isAuthenticated = authStatus === 'authenticated'
  const [seenAuthStatus, setSeenAuthStatus] = useState(authStatus)
  const [me, setMe] = useState<AuthMeResult | null>(null)
  const [loading, setLoading] = useState(isAuthenticated)
  const [loggingOut, setLoggingOut] = useState(false)

  if (seenAuthStatus !== authStatus) {
    setSeenAuthStatus(authStatus)
    setMe(null)
    setLoading(authStatus === 'authenticated')
  }

  useEffect(() => {
    if (!isAuthenticated) return
    let cancelled = false
    void getMe()
      .then((result) => {
        if (!cancelled) setMe(result)
      })
      .catch(() => {
        if (!cancelled) setMe(null)
      })
      .finally(() => {
        if (!cancelled) setLoading(false)
      })
    return () => {
      cancelled = true
    }
  }, [isAuthenticated])

  const openSecuritySettings = useCallback(() => {
    push('SecuritySettings', {}, { animate: true })
  }, [push])

  const openTradeSettings = useCallback(() => {
    push('TradeSettings', {}, { animate: true })
  }, [push])

  const openPartnerLinks = useCallback(() => {
    push('PartnerLinks', {}, { animate: true })
  }, [push])

  const openNotificationSettings = useCallback(() => {
    push('NotificationSettings', {}, { animate: true })
  }, [push])

  const handleLogoutThisDevice = useCallback(async () => {
    if (loggingOut) return
    setLoggingOut(true)
    try {
      await logout()
    } finally {
      clearSession()
      setLoggingOut(false)
      navigateToRootLogin(activities.length)
    }
  }, [activities.length, loggingOut])

  const handleLogoutAllDevices = useCallback(async () => {
    if (loggingOut) return
    const ok = window.confirm(
      '모든 기기에서 로그아웃할까요?\n다른 기기·탭의 로그인도 함께 끊겨요.',
    )
    if (!ok) return
    setLoggingOut(true)
    try {
      await logoutAll()
    } finally {
      clearSession()
      setLoggingOut(false)
      navigateToRootLogin(activities.length)
    }
  }, [activities.length, loggingOut])

  return {
    loading,
    loggingOut,
    nickname: me?.nickname ?? me?.loginId ?? me?.name ?? '',
    loginId: me?.loginId ?? '',
    verificationLabel: me ? getVerificationLabel(me) : '',
    openSecuritySettings,
    openTradeSettings,
    openPartnerLinks,
    openNotificationSettings,
    handleLogoutThisDevice,
    handleLogoutAllDevices,
  }
}
