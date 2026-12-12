import type { ReactNode } from 'react'
import { Text } from '@seed-design/react'

import './chat-thread.css'

export type ChatBubbleTone = 'mine' | 'other'

/** 메신저 말풍선 — 내 것은 브랜드 바탕·흰 글씨, 상대는 회색 바탕 */
export function ChatBubble({ tone, children }: { tone: ChatBubbleTone; children: ReactNode }) {
  return (
    <div className={`chat-bubble chat-bubble--${tone}`}>
      <Text
        as="p"
        textStyle="t5Regular"
        color={tone === 'mine' ? 'fg.neutralInverted' : 'fg.neutral'}
      >
        {children}
      </Text>
    </div>
  )
}
