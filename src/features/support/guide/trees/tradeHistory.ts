/**
 * 거래내역·잔액 가이드 — support.md §4.5 (홈 전체·판매 가능 표시와 맞춤)
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const TRADE_HISTORY_TREE: GuideTree = {
  topic: 'trade-history',
  title: '거래내역·잔액',
  rootId: 'history.root',
  nodes: {
    'history.root': {
      kind: 'question',
      id: 'history.root',
      prompt: '무엇이 궁금한가요?',
      choices: [
        { id: 'receipt', label: '과거 거래·영수증을 보고 싶어요', next: 'history.receipt' },
        { id: 'balance', label: '잔액·판매 가능 금액이 이상해요', next: 'history.balance' },
        { id: 'ops', label: '특정 건을 운영에 확인하고 싶어요', next: 'history.ops' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'history.chat' },
      ],
    },
    'history.receipt': {
      kind: 'leaf',
      id: 'history.receipt',
      message: '거래내역에서 월별 목록과 상세·영수증을 볼 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: '거래내역 보기',
          target: { activity: 'Transactions' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'history.balance': {
      kind: 'leaf',
      id: 'history.balance',
      message:
        '홈의 「전체 보유」는 잠금 포함 합계예요. 「판매 가능」은 P2P로 팔 수 있는 금액이고, 충전·구매분 일부는 판매가 안 될 수 있어요. 「거래 중」은 잠긴 금액이에요.',
      actions: [
        {
          kind: 'deeplink',
          label: '홈에서 잔액 보기',
          target: { activity: 'Home' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'history.ops': {
      kind: 'leaf',
      id: 'history.ops',
      message:
        '거래내역에서 해당 건을 확인한 뒤, 상담원에게 거래번호를 알려 주시면 더 빨리 확인할 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: '거래내역 보기',
          target: { activity: 'Transactions' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'history.chat': {
      kind: 'leaf',
      id: 'history.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
