/**
 * 거래 PIN 가이드 — support.md §4.2
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const ACCOUNT_PIN_TREE: GuideTree = {
  topic: 'account-pin',
  title: '거래 PIN',
  rootId: 'pin.root',
  nodes: {
    'pin.root': {
      kind: 'question',
      id: 'pin.root',
      prompt: '무엇을 하고 싶으세요?',
      choices: [
        { id: 'change', label: 'PIN을 바꾸고 싶어요', next: 'pin.change' },
        { id: 'forgot', label: 'PIN을 잊었어요', next: 'pin.reset' },
        { id: 'recovery', label: '비밀번호 재설정 중인데 PIN을 몰라요', next: 'pin.recovery' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'pin.chat' },
      ],
    },
    'pin.change': {
      kind: 'leaf',
      id: 'pin.change',
      message: '현재 PIN을 확인한 뒤 새 PIN으로 바꿀 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: 'PIN 변경하기',
          target: { activity: 'TransactionPin', params: { mode: 'change' } },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'pin.reset': {
      kind: 'leaf',
      id: 'pin.reset',
      message:
        '로그인한 상태라면 본인 확인 후 PIN을 다시 만들 수 있어요. 여러 번 실패하면 상담원에게 알려 주세요.',
      actions: [
        {
          kind: 'deeplink',
          label: 'PIN 다시 만들기',
          target: { activity: 'TransactionPin', params: { mode: 'reset' } },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'pin.recovery': {
      kind: 'leaf',
      id: 'pin.recovery',
      message:
        '지금은 비밀번호를 다시 만들 때 거래 PIN이 필요해요. 상담원에게 상황을 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
    'pin.chat': {
      kind: 'leaf',
      id: 'pin.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
