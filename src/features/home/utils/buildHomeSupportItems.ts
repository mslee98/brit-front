import type { SupportConversationDetail } from '../../support/api/supportConversations.api'
import { SUPPORT_GUIDE_TOPICS } from '../../support/guide/topics'
import type { HomeTradeListItem } from './buildHomeTradeLists'

/** 홈 「확인할 소식」에 올리는 상담 상태. 종료·분쟁 이관(분쟁 카드로 보임)은 뺀다. */
const ACTION_REQUIRED_STATUS = 'WAITING_USER'
const IN_PROGRESS_STATUSES = new Set(['OPEN', 'ASSIGNED', 'WAITING_OPS'])

const MAX_ITEMS = 3

function topicLabel(topic: string | null): string {
  return SUPPORT_GUIDE_TOPICS.find((item) => item.id === topic)?.title ?? '1:1 상담'
}

/**
 * 내 상담 → 홈 카드. 알림 읽음과 상관없이 상담 상태로만 고른다
 * (알림을 읽어도 답장이 필요한 상담은 계속 보여야 한다).
 */
export function buildHomeSupportItems(
  conversations: readonly SupportConversationDetail[],
): HomeTradeListItem[] {
  const picked = conversations.filter(
    (row) => row.status === ACTION_REQUIRED_STATUS || IN_PROGRESS_STATUSES.has(row.status),
  )
  const sorted = [...picked].sort((a, b) => {
    const aAction = a.status === ACTION_REQUIRED_STATUS ? 0 : 1
    const bAction = b.status === ACTION_REQUIRED_STATUS ? 0 : 1
    if (aAction !== bAction) return aAction - bAction
    return new Date(b.lastMessageAt).getTime() - new Date(a.lastMessageAt).getTime()
  })

  return sorted.slice(0, MAX_ITEMS).map((row) => {
    const isActionRequired = row.status === ACTION_REQUIRED_STATUS
    const primary = topicLabel(row.topic)
    const secondary = isActionRequired ? '답장이 필요해요' : '답변을 기다리고 있어요'
    return {
      id: `support-${row.id}`,
      kind: 'attention',
      title: isActionRequired ? '상담원이 답변했어요' : '상담이 진행 중이에요',
      meta: `${primary} · ${secondary}`,
      metaPrimary: primary,
      metaSecondary: secondary,
      metaSecondaryTone: isActionRequired ? 'warning' : 'muted',
      supportConversationId: row.id,
    }
  })
}
