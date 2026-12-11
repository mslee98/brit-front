/**
 * 홈 「확인할 소식」 상담 카드 선택·정렬 검증.
 * FE에 vitest 없음 — `npx tsx`로 직접 실행한다.
 *
 *   npx tsx src/features/home/utils/buildHomeSupportItems.spec.ts
 */
import type { SupportConversationDetail } from '../../support/api/supportConversations.api'
import { buildHomeSupportItems } from './buildHomeSupportItems'

let failed = 0

function check(name: string, ok: boolean, detail?: unknown) {
  if (ok) {
    console.log(`ok   ${name}`)
  } else {
    failed += 1
    console.error(`FAIL ${name}`, detail ?? '')
  }
}

function conversation(
  id: string,
  status: string,
  lastMessageAt: string,
  topic: string | null = null,
): SupportConversationDetail {
  return {
    id,
    status,
    canChat: status !== 'CLOSED',
    topic,
    leafId: null,
    tradeId: null,
    source: null,
    lastMessageAt,
    createdAt: lastMessageAt,
    closedAt: null,
  }
}

{
  const items = buildHomeSupportItems([
    conversation('open-new', 'ASSIGNED', '2026-12-11T10:00:00Z'),
    conversation('closed', 'CLOSED', '2026-12-11T11:00:00Z'),
    conversation('escalated', 'ESCALATED', '2026-12-11T11:00:00Z'),
    conversation('reply-old', 'WAITING_USER', '2026-12-10T09:00:00Z', 'account-bank'),
    conversation('open-old', 'OPEN', '2026-12-09T10:00:00Z'),
  ])
  const ids = items.map((item) => item.supportConversationId)
  check('종료·분쟁 이관 상담은 빼요', !ids.includes('closed') && !ids.includes('escalated'), ids)
  check('답장이 필요한 상담이 먼저, 나머지는 최근 순이에요', ids.join() === 'reply-old,open-new,open-old', ids)
  check('주제를 한국어 라벨로 보여요', items[0]?.metaPrimary === '계좌·가입 심사', items[0])
  check('주제가 없으면 1:1 상담으로 보여요', items[1]?.metaPrimary === '1:1 상담', items[1])
  check('답장 필요는 경고 톤이에요', items[0]?.metaSecondaryTone === 'warning', items[0])
}

{
  const many = ['a', 'b', 'c', 'd'].map((id) => conversation(id, 'OPEN', '2026-12-11T10:00:00Z'))
  check('최대 3건만 보여요', buildHomeSupportItems(many).length === 3)
  check('없으면 빈 목록이에요', buildHomeSupportItems([]).length === 0)
}

if (failed > 0) {
  console.error(`\n${failed} failed`)
  process.exit(1)
}
console.log('\nall passed')
