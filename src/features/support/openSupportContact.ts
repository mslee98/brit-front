/**
 * 고객센터 문의 공통 진입 (FE-CS-3).
 * 실채팅 우선 → API/네트워크 실패 시에만 URL → 안내 시트.
 */
import { isAuthenticated } from '../auth/stores/authSession.store'
import { openOrResumeSupportConversation } from './api/supportConversations.api'
import {
  openSupportContactSheet,
  type SupportContactContext,
} from './supportContact.store'
import { openSupportChatById } from './utils/openSupportChat'

/** 채널 URL이 있으면 외부/mailto로 연다. 비우면 안내 시트. */
export const SUPPORT_CONTACT_URL: string | null =
  typeof import.meta.env.VITE_SUPPORT_CONTACT_URL === 'string' &&
  import.meta.env.VITE_SUPPORT_CONTACT_URL.trim().length > 0
    ? import.meta.env.VITE_SUPPORT_CONTACT_URL.trim()
    : null

function openFallback(context?: SupportContactContext): void {
  if (SUPPORT_CONTACT_URL) {
    window.open(SUPPORT_CONTACT_URL, '_blank', 'noopener,noreferrer')
    return
  }
  openSupportContactSheet(context)
}

export async function openSupportContact(
  context?: SupportContactContext,
): Promise<void> {
  if (!isAuthenticated()) {
    openFallback(context)
    return
  }

  try {
    const conversation = await openOrResumeSupportConversation({
      source: context?.source,
      topic: context?.topic,
      leafId: context?.leafId,
      tradeId: context?.tradeId,
    })
    openSupportChatById(conversation.id)
  } catch {
    openFallback(context)
  }
}
