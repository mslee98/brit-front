import { useCallback } from 'react'
import { useFlow } from '@stackflow/react'

import { useAuthRequiredPrompt } from '../../auth/hooks/useAuthRequiredPrompt'
import type { SupportTopicId } from '../guide/types'
import { openSupportContact } from '../openSupportContact'

/**
 * useSupportHubScreen — 고객센터 허브. 가이드 주제는 SupportGuide로, 나머지는 상담으로.
 */
export function useSupportHubScreen() {
  const { push } = useFlow()
  const { promptAuth, authRequiredDialog } = useAuthRequiredPrompt({
    onNavigateToLogin: () => push('Login', {}),
  })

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

  return { openGuide, openChat, authRequiredDialog }
}
