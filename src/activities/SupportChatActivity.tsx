/**
 * SupportChatActivity — Brit 고객센터 실채팅 (FE-CS-3).
 * 첨부 없음 · 5초 폴링은 useSupportChatScreen.
 */
import type { ActivityComponentType } from '@stackflow/react'
import { Text, VStack } from '@seed-design/react'

import { ChatScreen } from '../shared/chat'
import { useSupportChatScreen } from '../features/support/hooks/useSupportChatScreen'

const SupportChatActivity: ActivityComponentType<'SupportChat'> = () => {
  const screen = useSupportChatScreen()
  const canChat = screen.room?.canChat === true

  return (
    <ChatScreen
      identity={{
        title: 'Brit 고객센터',
      }}
      messages={screen.messages}
      loading={screen.loading}
      emptyText="메시지를 보내면 상담원이 확인해요."
      canWrite={canChat}
      composer={{
        draft: screen.draft,
        onDraftChange: screen.setDraft,
        onSend: () => void screen.handleSend(),
        onAttach: () => undefined,
        sending: screen.sending,
      }}
      closedFooter={
        screen.room ? (
          <VStack gap="x3" width="full">
            <Text textStyle="t3Regular" color="fg.neutralSubtle">
              상담이 종료되어 메시지를 보낼 수 없어요.
            </Text>
          </VStack>
        ) : null
      }
      dropEnabled={false}
    />
  )
}

export default SupportChatActivity
