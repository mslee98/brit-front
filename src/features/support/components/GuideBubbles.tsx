import type { ReactNode } from 'react'
import { Text } from '@seed-design/react'

import { ChatAvatar, ChatBubble } from '../../../shared/chat'
import { formatChatTimeLabel } from '../../../shared/chat/formatChatTime'
import { SUPPORT_COPY } from '../copy'

function GuideTime({ at }: { at?: string }) {
  if (!at) return null
  return (
    <Text as="span" className="support-guide__time" textStyle="t2Regular" color="fg.neutralSubtle">
      {formatChatTimeLabel(at)}
    </Text>
  )
}

/**
 * 도우미 한 턴 — 헤드셋 아바타 + 회색 말풍선, 그 아래 선택 메뉴·바로가기 버튼(children).
 * 시간은 묶음 마지막 요소의 오른쪽 아래에 붙인다.
 */
export function GuideBotTurn({
  text,
  showName,
  at,
  children,
}: {
  text: string
  showName?: boolean
  at?: string
  children?: ReactNode
}) {
  return (
    <div className="support-guide__bot">
      <div className="support-guide__avatar-slot">
        <ChatAvatar align="admin" />
      </div>
      <div
        className={
          children
            ? 'support-guide__bot-column support-guide__bot-column--wide'
            : 'support-guide__bot-column'
        }
      >
        {showName ? (
          <Text textStyle="t3Regular" color="fg.neutralMuted">
            {SUPPORT_COPY.botName}
          </Text>
        ) : null}
        <div className="support-guide__bubble">
          <ChatBubble tone="other">{text}</ChatBubble>
        </div>
        {children}
      </div>
      <GuideTime at={at} />
    </div>
  )
}

/** 사용자가 고른 답 — 채팅의 내 말풍선과 같다. 시간은 왼쪽 아래 */
export function GuideUserBubble({ text, at }: { text: string; at?: string }) {
  return (
    <div className="support-guide__user">
      <GuideTime at={at} />
      <div className="support-guide__user-bubble">
        <ChatBubble tone="mine">{text}</ChatBubble>
      </div>
    </div>
  )
}

/** 대화가 끝났음을 알리는 가운데 알약 */
export function GuideNotice({ children }: { children: ReactNode }) {
  return (
    <div className="support-guide__notice" role="status">
      <Text as="p" textStyle="t4Regular" color="fg.neutralInverted">
        {children}
      </Text>
    </div>
  )
}
