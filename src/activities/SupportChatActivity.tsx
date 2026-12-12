/**
 * SupportChatActivity — Brit 고객센터 실채팅 (FE-CS-3).
 * 사진 첨부(+ 버튼·붙여넣기·끌어 놓기) · 5초 폴링은 useSupportChatScreen.
 */
import { useRef } from 'react'
import { useActivity, type ActivityComponentType } from '@stackflow/react'
import { Text, VStack } from '@seed-design/react'

import { ChatScreen, pickChatImageFiles } from '../shared/chat'
import { useSupportChatScreen } from '../features/support/hooks/useSupportChatScreen'

const SupportChatActivity: ActivityComponentType<'SupportChat'> = () => {
  const { isActive } = useActivity()
  const screen = useSupportChatScreen()
  const fileInputRef = useRef<HTMLInputElement>(null)
  const canChat = screen.room?.canChat === true

  function sendFiles(files: FileList | File[] | null) {
    const picked = pickChatImageFiles(files)
    if (picked.length > 0) void screen.handleAttachImages(picked)
  }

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
        onAttach: () => fileInputRef.current?.click(),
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
      onFiles={sendFiles}
      dropEnabled={isActive && canChat && !screen.sending}
      extras={
        <input
          ref={fileInputRef}
          type="file"
          accept="image/jpeg,image/png,image/webp"
          multiple
          hidden
          onChange={(event) => {
            const files = event.target.files
            sendFiles(files ? [...files] : null)
            event.target.value = ''
          }}
        />
      }
    />
  )
}

export default SupportChatActivity
