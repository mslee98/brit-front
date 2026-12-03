/**
 * 거래소·업체 연결 가이드 — support.md §4.6
 */
import type { GuideTree } from '../types'

const CHAT = { kind: 'chat', label: '상담원과 채팅하기' } as const

export const MARKET_PARTNER_TREE: GuideTree = {
  topic: 'market-partner',
  title: '거래소·업체 연결',
  rootId: 'market.root',
  nodes: {
    'market.root': {
      kind: 'question',
      id: 'market.root',
      prompt: '어떤 도움이 필요하세요?',
      choices: [
        { id: 'trade', label: 'Coin 사고·팔기 · 거래소', next: 'market.trade' },
        { id: 'link', label: '업체 연결 코드', next: 'market.link' },
        { id: 'link-fail', label: '연결이 안 돼요', next: 'market.link-fail' },
        { id: 'exchange', label: '충전·환전 오류 (제휴 화면)', next: 'market.exchange' },
        { id: 'unknown', label: '잘 모르겠어요', next: 'market.chat' },
      ],
    },
    'market.trade': {
      kind: 'leaf',
      id: 'market.trade',
      message:
        '거래소에서 판매글을 고르거나, 원하는 금액으로 구매·판매를 시작할 수 있어요.',
      actions: [
        {
          kind: 'deeplink',
          label: '거래소 보기',
          target: { activity: 'Market' },
          requiresAuth: true,
        },
        {
          kind: 'deeplink',
          label: '구매 금액 입력',
          target: { activity: 'TradeCompose', params: { side: 'BUY' } },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'market.link': {
      kind: 'leaf',
      id: 'market.link',
      message:
        '업체 팝업에 보이는 숫자 코드를 앱의 「업체 연결」에서 입력하면 BRIT 계정과 연결돼요.',
      actions: [
        {
          kind: 'deeplink',
          label: '업체 연결 열기',
          target: { activity: 'PartnerLinks' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'market.link-fail': {
      kind: 'leaf',
      id: 'market.link-fail',
      message:
        '코드가 만료됐거나 이미 쓰였을 수 있어요. 업체에서 연결을 다시 시작한 뒤 새 코드를 입력해 보세요.',
      actions: [
        {
          kind: 'deeplink',
          label: '업체 연결 열기',
          target: { activity: 'PartnerLinks' },
          requiresAuth: true,
        },
        CHAT,
      ],
    },
    'market.exchange': {
      kind: 'leaf',
      id: 'market.exchange',
      message:
        '제휴 사이트·앱 안의 충전·환전 화면(Embed) 오류는 BRIT 앱 메뉴와 다를 수 있어요. 업체명과 오류 내용을 상담원에게 알려 주세요.',
      actions: [CHAT],
    },
    'market.chat': {
      kind: 'leaf',
      id: 'market.chat',
      message: '상황을 상담원에게 알려 주시면 함께 확인해 드릴게요.',
      actions: [CHAT],
    },
  },
}
