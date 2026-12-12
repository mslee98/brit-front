import { useCallback, useEffect, useState } from 'react'
import { useActivity, useFlow } from '@stackflow/react'

import { useAuthRequiredPrompt } from '../../auth/hooks/useAuthRequiredPrompt'
import { useAuthStatus } from '../../auth/stores/authSession.store'
import {
  listMySupportConversations,
  type SupportConversationDetail,
} from '../api/supportConversations.api'
import type { SupportTopicId } from '../guide/types'
import { openSupportContact } from '../openSupportContact'
import { openSupportChatById } from '../utils/openSupportChat'

/** 허브에 보여 줄 내 상담 수 (최근 메시지 순) */
const MY_CONVERSATIONS_LIMIT = 5

/**
 * useSupportHubScreen — 고객센터 허브. 가이드 주제는 SupportGuide로, 나머지는 상담으로.
 * 내 상담 목록도 보여 줘서 알림 없이도 진행 중인 상담에 다시 들어갈 수 있게 한다.
 */
export function useSupportHubScreen() {
  const { push } = useFlow()
  const { isActive } = useActivity()
  const isAuthenticated = useAuthStatus() === 'authenticated'
  const { promptAuth, authRequiredDialog } = useAuthRequiredPrompt({
    onNavigateToLogin: () => push('Login', {}),
  })
  const [conversations, setConversations] = useState<SupportConversationDetail[]>([])

  useEffect(() => {
    if (!isActive || !isAuthenticated) return
    let cancelled = false
    listMySupportConversations(MY_CONVERSATIONS_LIMIT)
      .then((items) => {
        if (!cancelled) setConversations(items)
      })
      .catch(() => undefined)
    return () => {
      cancelled = true
    }
  }, [isActive, isAuthenticated])

  const openGuide = useCallback(
    (topic: SupportTopicId) => {
      push('SupportGuide', { topic }, { animate: true })
    },
    [push],
  )

  const openChat = useCallback(
    (topic?: SupportTopicId) => {
      promptAuth(() => {
        void openSupportContact({ source: 'support-hub', topic })
      })
    },
    [promptAuth],
  )

  return {
    openGuide,
    openChat,
    openConversation: openSupportChatById,
    myConversations: isAuthenticated ? conversations : [],
    authRequiredDialog,
  }
}
