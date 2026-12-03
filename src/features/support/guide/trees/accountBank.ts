/**
 * 계좌·가입 심사 가이드 — support.md §4.3
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const ACCOUNT_BANK_TREE: GuideTree = {
  topic: 'account-bank',
  title: '계좌·가입 심사',
  rootId: 'bank.root',
  nodes: {
    'bank.root': {
      kind: 'question',
      id: 'bank.root',
      prompt: '어떤 상황인가요?',
      choices: [
        { id: 'change', label: '계좌를 바꾸고 싶어요', next: 'bank.change' },
        { id: 'slow', label: '심사가 너무 길어요 / 결과가 이상해요', next: 'bank.slow' },
        { id: 'rejected', label: '가입이 반려됐어요', next: 'bank.rejected' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'bank.chat' },
      ],
    },
    'bank.change': {
      kind: 'leaf',
      id: 'bank.change',
      message:
        '로그인 후 거래 PIN을 확인하면 계좌 변경을 신청할 수 있어요. 심사 후 반영돼요.',
      actions: [
        {
          kind: 'deeplink',
          label: '계좌 변경하기',
          target: { activity: 'ChangeBankAccount' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'bank.slow': {
      kind: 'leaf',
      id: 'bank.slow',
      message:
        '심사는 보통 영업일 기준으로 진행돼요. 오래 걸리거나 결과가 이상하면 상담원에게 알려 주세요.',
      actions: [CHAT],
    },
    'bank.rejected': {
      kind: 'leaf',
      id: 'bank.rejected',
      message:
        '반려 사유를 확인한 뒤 정보를 다시 제출할 수 있어요. 안내가 잘 안 보이면 상담원에게 물어봐 주세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '다시 제출하기',
          target: { activity: 'RegistrationStatus', params: { mode: 'resubmit' } },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'bank.chat': {
      kind: 'leaf',
      id: 'bank.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
