/**
 * 가이드 엔진·트리 무결성 검증.
 * FE에 vitest 없음 — `npx tsx`로 직접 실행한다.
 *
 *   npx tsx src/features/support/guide/engine.spec.ts
 */
import { choose, currentNode, resolveTurns, startTranscript, undo, validateTree } from './engine'
import { SUPPORT_GUIDE_TOPICS, getGuideTree } from './topics'
import { ACCOUNT_LOGIN_TREE } from './trees/accountLogin'
import { TRADE_HISTORY_TREE } from './trees/tradeHistory'
import { TRADE_PROGRESS_TREE } from './trees/tradeProgress'

let failed = 0

function check(name: string, ok: boolean, detail?: unknown) {
  if (ok) {
    console.log(`ok   ${name}`)
  } else {
    failed += 1
    console.error(`FAIL ${name}`, detail ?? '')
  }
}

for (const topic of SUPPORT_GUIDE_TOPICS) {
  if (!topic.tree) continue
  const errors = validateTree(topic.tree)
  check(`validateTree ${topic.id}`, errors.length === 0, errors)
}

{
  let path = startTranscript()
  path = choose(ACCOUNT_LOGIN_TREE, path, 'forgot-password')
  path = choose(ACCOUNT_LOGIN_TREE, path, 'no')
  const node = currentNode(ACCOUNT_LOGIN_TREE, path)
  check(
    '비밀번호 분실 → PIN 모름 → chat 리프',
    node.kind === 'leaf' &&
      node.id === 'login.recovery-no-pin' &&
      node.actions.some((a) => a.kind === 'chat'),
    node,
  )

  const turns = resolveTurns(ACCOUNT_LOGIN_TREE, path)
  check('턴 3개 (질문·질문·리프)', turns.length === 3, turns.length)
  check('첫 턴의 선택 기록', turns[0].chosen?.id === 'forgot-password', turns[0].chosen)

  const back = undo(path)
  check('undo → 두 번째 질문', currentNode(ACCOUNT_LOGIN_TREE, back).id === 'login.password')

  const noop = choose(ACCOUNT_LOGIN_TREE, path, 'whatever')
  check('리프에서 choose는 무시', noop === path)

  const wrong = choose(ACCOUNT_LOGIN_TREE, startTranscript(), 'nope')
  check('없는 선택지는 무시', wrong.length === 0)
}

check('알 수 없는 topic → null', getGuideTree('nope') === null)
check('account-pin 트리 조회', getGuideTree('account-pin')?.rootId === 'pin.root')
check('가이드 주제 7개', SUPPORT_GUIDE_TOPICS.length === 7, SUPPORT_GUIDE_TOPICS.length)

{
  let path = startTranscript()
  path = choose(TRADE_PROGRESS_TREE, path, 'deposit')
  path = choose(TRADE_PROGRESS_TREE, path, 'same')
  const node = currentNode(TRADE_PROGRESS_TREE, path)
  check(
    '입금 미반영 → 같게 보냄 → chat 리프',
    node.kind === 'leaf' &&
      node.id === 'progress.deposit-same' &&
      node.actions.every((a) => a.kind === 'chat'),
    node,
  )
}

{
  let path = startTranscript()
  path = choose(TRADE_HISTORY_TREE, path, 'balance')
  const node = currentNode(TRADE_HISTORY_TREE, path)
  check(
    '잔액 안내 → Home 딥링크',
    node.kind === 'leaf' &&
      node.id === 'history.balance' &&
      node.actions.some(
        (a) => a.kind === 'deeplink' && a.target.activity === 'Home',
      ),
    node,
  )
}

if (failed > 0) {
  console.error(`\n${failed} failed`)
  process.exit(1)
}
console.log('\nall passed')
