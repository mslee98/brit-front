import type { ChatMessage } from '../../../shared/chat'
import type { SupportPartyMessage } from '../api/supportConversations.api'

export function toSupportChatMessage(message: SupportPartyMessage): ChatMessage {
  const align =
    message.authorType === 'SYSTEM'
      ? 'system'
      : message.isMine
        ? 'mine'
        : message.authorType === 'ADMIN'
          ? 'admin'
          : 'other'

  return {
    id: message.id,
    align,
    authorName: message.isMine ? undefined : message.displayName,
    body: message.body,
    imageUrl: message.imageUrl ?? null,
    createdAt:
      typeof message.createdAt === 'string'
        ? message.createdAt
        : new Date(message.createdAt).toISOString(),
  }
}
