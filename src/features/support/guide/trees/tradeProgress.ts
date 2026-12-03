/**
 * 진행 중 거래·입금 가이드 — support.md §4.4
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const TRADE_PROGRESS_TREE: GuideTree = {
  topic: 'trade-progress',
  title: '진행 중 거래·입금',
  rootId: 'progress.root',
  nodes: {
    'progress.root': {
      kind: 'question',
      id: 'progress.root',
      prompt: '지금 어떤 상태인가요?',
      choices: [
        { id: 'find', label: '진행 중인 거래를 찾고 싶어요', next: 'progress.find' },
        { id: 'deposit', label: '입금했는데 반영이 안 돼요', next: 'progress.deposit' },
        { id: 'no-reply', label: '상대가 응답이 없어요', next: 'progress.no-reply' },
        { id: 'risk', label: '사기·위험해 보여요', next: 'progress.risk' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'progress.chat' },
      ],
    },
    'progress.find': {
      kind: 'leaf',
      id: 'progress.find',
      message: '홈의 「지금 필요한 활동」「진행 중인 거래」에서 이어갈 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: '홈으로 가기',
          target: { activity: 'Home' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'progress.deposit': {
      kind: 'question',
      id: 'progress.deposit',
      prompt: '입금자명·금액을 거래 안내와 같게 보냈나요?',
      choices: [
        { id: 'same', label: '같게 보냈어요 · 시간이 지났어요', next: 'progress.deposit-same' },
        { id: 'diff', label: '다르게 보냈어요', next: 'progress.deposit-diff' },
        { id: 'unsure', label: '잘 모르겠어요', next: 'progress.deposit-check' },
        { id: 'unknown', label: '상담원이 필요해요', next: 'progress.chat' },
      ],
    },
    'progress.deposit-check': {
      kind: 'leaf',
      id: 'progress.deposit-check',
      message:
        '홈에서 해당 거래를 연 뒤 입금 안내의 예금주·금액과 실제 송금 내역을 비교해 보세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '홈에서 거래 확인',
          target: { activity: 'Home' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'progress.deposit-same': {
      kind: 'leaf',
      id: 'progress.deposit-same',
      message:
        '안내와 같게 보냈는데도 반영이 늦다면 상담원이 입금 내역을 함께 확인할 수 있어요.',
      actions: [CHAT],
    },
    'progress.deposit-diff': {
      kind: 'leaf',
      id: 'progress.deposit-diff',
      message:
        '입금자명이나 금액이 다르면 자동으로 맞춰지지 않을 수 있어요. 상담원에게 송금 내역을 알려 주세요.',
      actions: [CHAT],
    },
    'progress.no-reply': {
      kind: 'leaf',
      id: 'progress.no-reply',
      message:
        '응답 기한이 지나면 요청이 만료되거나 취소될 수 있어요. 홈에서 거래 상태를 먼저 확인해 주세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '홈에서 거래 확인',
          target: { activity: 'Home' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'progress.risk': {
      kind: 'leaf',
      id: 'progress.risk',
      message:
        '위험해 보이면 바로 상담원에게 알려 주세요. 상대와 다툼·이의는 거래 안의 분쟁으로 이어가요.',
      actions: [CHAT],
    },
    'progress.chat': {
      kind: 'leaf',
      id: 'progress.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
