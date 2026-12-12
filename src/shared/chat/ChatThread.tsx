import { useState } from 'react'
import { IconHeadsetLine } from '@karrotmarket/react-monochrome-icon'
import { Icon, Text } from '@seed-design/react'
import { Avatar } from 'seed-design/ui/avatar'
import { IdentityPlaceholder } from 'seed-design/ui/identity-placeholder'

import { ChatBubble } from './ChatBubble'
import { formatChatDateLabel, formatChatTimeLabel } from './formatChatTime'
import { groupChatMessages, type ChatMessageView } from './groupChatMessages'
import type { ChatMessage } from './types'
import './chat-thread.css'

type Props = {
  messages: ChatMessage[]
  emptyText?: string
}

/**
 * 메신저형 대화 목록 — 같은 사람이 이어 보낸 말풍선을 묶고,
 * 아바타는 묶음 처음에, 시간은 같은 분의 마지막에만 붙인다.
 */
export function ChatThread({ messages, emptyText }: Props) {
  const [previewSrc, setPreviewSrc] = useState<string | null>(null)

  if (messages.length === 0) {
    return (
      <Text textStyle="t4Regular" color="fg.neutralSubtle">
        {emptyText ?? '메시지를 보내 주세요.'}
      </Text>
    )
  }

  return (
    <>
      <div className="chat-thread">
        {groupChatMessages(messages).map((view) => (
          <ChatItem key={view.message.id} view={view} onPreviewImage={setPreviewSrc} />
        ))}
      </div>
      {previewSrc ? (
        <button
          type="button"
          aria-label="이미지 닫기"
          onClick={() => setPreviewSrc(null)}
          style={{
            position: 'fixed',
            zIndex: 80,
            inset: 0,
            margin: 0,
            border: 'none',
            padding: 'var(--seed-dimension-x4)',
            display: 'flex',
            alignItems: 'center',
            justifyContent: 'center',
            background:
              'color-mix(in srgb, var(--seed-color-fg-neutral-inverted) 8%, #000 78%)',
          }}
        >
          <img
            src={previewSrc}
            alt=""
            style={{ maxWidth: '100%', maxHeight: '100%', objectFit: 'contain' }}
          />
        </button>
      ) : null}
    </>
  )
}

/** 상담원·도우미는 헤드셋, 거래 상대는 기본 프로필 */
export function ChatAvatar({ align }: { align: ChatMessage['align'] }) {
  if (align === 'admin') {
    return (
      <div className="chat-thread__bot-avatar" aria-hidden>
        <Icon svg={<IconHeadsetLine />} size="x5" color="fg.brand" />
      </div>
    )
  }
  return <Avatar size="36" fallback={<IdentityPlaceholder />} />
}

function ChatItem({
  view,
  onPreviewImage,
}: {
  view: ChatMessageView
  onPreviewImage: (src: string) => void
}) {
  const { message, showDate, isGroupStart, isGroupEnd, isLastMine } = view
  const dateDivider = showDate ? (
    <Text as="p" className="chat-thread__date" textStyle="t3Regular" color="fg.neutralSubtle">
      {formatChatDateLabel(message.createdAt)}
    </Text>
  ) : null

  if (message.align === 'system') {
    return (
      <>
        {dateDivider}
        <Text as="p" className="chat-thread__notice" textStyle="t3Regular" color="fg.neutralSubtle">
          {message.body}
        </Text>
      </>
    )
  }

  const mine = message.align === 'mine'
  const time = isGroupEnd ? (
    <Text className="chat-thread__meta" textStyle="t2Regular" color="fg.neutralSubtle">
      {formatChatTimeLabel(message.createdAt)}
    </Text>
  ) : null
  const content = message.imageUrl ? (
    <button
      type="button"
      className="chat-thread__image-button"
      onClick={() => onPreviewImage(message.imageUrl as string)}
    >
      <img className="chat-thread__image" src={message.imageUrl} alt={message.body || '첨부 이미지'} />
    </button>
  ) : (
    <ChatBubble tone={mine ? 'mine' : 'other'}>{message.body}</ChatBubble>
  )

  const rowClass = [
    'chat-thread__row',
    mine ? 'chat-thread__row--mine' : null,
    isGroupStart || showDate ? 'chat-thread__row--start' : null,
  ]
    .filter(Boolean)
    .join(' ')

  return (
    <>
      {dateDivider}
      <div className={rowClass}>
        {mine ? null : (
          <div className="chat-thread__avatar-slot">
            {isGroupStart ? <ChatAvatar align={message.align} /> : null}
          </div>
        )}
        <div className="chat-thread__column">
          {!mine && isGroupStart && message.authorName ? (
            <Text textStyle="t3Regular" color="fg.neutralMuted">
              {message.authorName}
            </Text>
          ) : null}
          <div className="chat-thread__line">
            {mine ? time : null}
            {content}
            {mine ? null : time}
          </div>
          {isLastMine ? (
            <Text className="chat-thread__status" textStyle="t2Regular" color="fg.neutralSubtle">
              전송됨
            </Text>
          ) : null}
        </div>
      </div>
    </>
  )
}
