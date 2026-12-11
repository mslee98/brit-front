import { useCallback, useEffect, useMemo, useState } from 'react'

import { useAuthStatus } from '../../auth/stores/authSession.store'
import {
  listMySupportConversations,
  type SupportConversationDetail,
} from '../../support/api/supportConversations.api'
import { buildHomeSupportItems } from '../utils/buildHomeSupportItems'

/**
 * 홈 「확인할 소식」 — 내 상담 중 답장이 필요하거나 진행 중인 것.
 * 홈이 다시 보일 때마다 새로 받는다(상담 화면에서 답장하고 돌아오면 사라져야 한다).
 */
export function useHomeSupportItems(isActive: boolean) {
  const isAuthenticated = useAuthStatus() === 'authenticated'
  const [conversations, setConversations] = useState<SupportConversationDetail[]>([])

  const refresh = useCallback(async () => {
    if (!isAuthenticated) {
      setConversations([])
      return
    }
    try {
      setConversations(await listMySupportConversations())
    } catch {
      // 홈 보조 섹션이라 실패해도 비워 두지 않고 이전 값을 유지한다
    }
  }, [isAuthenticated])

  useEffect(() => {
    if (!isActive) return
    void refresh()
  }, [isActive, refresh])

  const items = useMemo(
    () => (isAuthenticated ? buildHomeSupportItems(conversations) : []),
    [conversations, isAuthenticated],
  )

  return { supportItems: items, refreshSupportItems: refresh }
}
