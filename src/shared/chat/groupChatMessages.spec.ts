/**
 * 채팅 말풍선 묶기 검증.
 * FE에 vitest 없음 — `npx tsx`로 직접 실행한다.
 *
 *   npx tsx src/shared/chat/groupChatMessages.spec.ts
 */
import { groupChatMessages } from './groupChatMessages'
import type { ChatMessage } from './types'

let failed = 0

function check(name: string, ok: boolean, detail?: unknown) {
  if (ok) {
    console.log(`ok   ${name}`)
  } else {
    failed += 1
    console.error(`FAIL ${name}`, detail ?? '')
  }
}

function msg(id: string, align: ChatMessage['align'], createdAt: string, authorName?: string): ChatMessage {
  return { id, align, body: id, createdAt, authorName }
}

const at = (day: number, hour: number, minute: number) =>
  new Date(2026, 11, day, hour, minute, 10).toISOString()

{
  const views = groupChatMessages([
    msg('a1', 'admin', at(10, 9, 0), '상담원'),
    msg('a2', 'admin', at(10, 9, 0), '상담원'),
    msg('a3', 'admin', at(10, 9, 5), '상담원'),
    msg('m1', 'mine', at(10, 9, 6)),
    msg('s1', 'system', at(10, 9, 7)),
    msg('m2', 'mine', at(11, 10, 0)),
  ])
  const byId = Object.fromEntries(views.map((view) => [view.message.id, view]))

  check('첫 메시지와 날짜가 바뀐 메시지에 날짜 구분선', byId.a1.showDate && byId.m2.showDate && !byId.a2.showDate)
  check('같은 사람의 이어진 메시지는 처음에만 아바타', byId.a1.isGroupStart && !byId.a2.isGroupStart && !byId.a3.isGroupStart)
  check('같은 분이면 마지막에만 시간', !byId.a1.isGroupEnd && byId.a2.isGroupEnd && byId.a3.isGroupEnd)
  check('사람이 바뀌면 새 묶음', byId.m1.isGroupStart && byId.m1.isGroupEnd)
  check('안내문은 묶음을 끊음', byId.s1.isGroupStart && byId.m2.isGroupStart)
  check('스레드 끝의 내 메시지만 전송됨', byId.m2.isLastMine && !byId.m1.isLastMine)
}

{
  const views = groupChatMessages([msg('m1', 'mine', at(10, 9, 0)), msg('o1', 'other', at(10, 9, 1), '상대')])
  check('내 메시지 뒤에 상대가 답하면 전송됨 없음', views.every((view) => !view.isLastMine))
  check('빈 목록', groupChatMessages([]).length === 0)
}

if (failed > 0) {
  console.error(`\n${failed} failed`)
  process.exit(1)
}
console.log('\nall passed')
