import type { ChatMessage } from './types'

/** 말풍선 한 줄을 그릴 때 필요한 묶음 정보 */
export type ChatMessageView = {
  message: ChatMessage
  /** 날짜가 바뀌는 첫 메시지 — 날짜 구분선 */
  showDate: boolean
  /** 같은 사람이 이어 보낸 첫 메시지 — 아바타·이름 */
  isGroupStart: boolean
  /** 묶음 마지막 또는 다음 메시지와 분이 다름 — 시간 */
  isGroupEnd: boolean
  /** 스레드 끝의 내 메시지 — 「전송됨」 */
  isLastMine: boolean
}

function localDateKey(iso: string): string {
  const date = new Date(iso)
  return `${date.getFullYear()}-${date.getMonth()}-${date.getDate()}`
}

function minuteKey(iso: string): string {
  const date = new Date(iso)
  return `${localDateKey(iso)} ${date.getHours()}:${date.getMinutes()}`
}

function authorKey(message: ChatMessage): string {
  return `${message.align}:${message.authorName ?? ''}`
}

/** 같은 사람·같은 날짜·안내문이 아닌 메시지끼리만 한 묶음이다 */
function isSameGroup(previous: ChatMessage | undefined, current: ChatMessage): boolean {
  if (!previous) return false
  if (previous.align === 'system' || current.align === 'system') return false
  if (localDateKey(previous.createdAt) !== localDateKey(current.createdAt)) return false
  return authorKey(previous) === authorKey(current)
}

/**
 * 메신저형 말풍선 묶기. 아바타는 묶음 처음에, 시간은 같은 분의 마지막에만 붙인다.
 */
export function groupChatMessages(messages: readonly ChatMessage[]): ChatMessageView[] {
  const last = messages[messages.length - 1]
  return messages.map((message, index) => {
    const previous = messages[index - 1]
    const next = messages[index + 1]
    const continuesToNext =
      next != null &&
      isSameGroup(message, next) &&
      minuteKey(message.createdAt) === minuteKey(next.createdAt)
    return {
      message,
      showDate: !previous || localDateKey(previous.createdAt) !== localDateKey(message.createdAt),
      isGroupStart: !isSameGroup(previous, message),
      isGroupEnd: !continuesToNext,
      isLastMine: message.align === 'mine' && message === last,
    }
  })
}
