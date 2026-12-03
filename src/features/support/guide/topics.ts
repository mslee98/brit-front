/**
 * 고객센터 허브 주제 — tree가 있으면 가이드 (FE-CS-2: 전 주제 가이드).
 */
import { ACCOUNT_BANK_TREE } from './trees/accountBank'
import { ACCOUNT_LOGIN_TREE } from './trees/accountLogin'
import { ACCOUNT_PIN_TREE } from './trees/accountPin'
import { APP_NOTIFY_TREE } from './trees/appNotify'
import { MARKET_PARTNER_TREE } from './trees/marketPartner'
import { TRADE_HISTORY_TREE } from './trees/tradeHistory'
import { TRADE_PROGRESS_TREE } from './trees/tradeProgress'
import type { GuideTree, SupportTopicId } from './types'

export type SupportTopicIcon = 'person' | 'lock' | 'card' | 'trade' | 'receipt' | 'partner' | 'bell'

export type SupportTopic = {
  id: SupportTopicId
  title: string
  detail: string
  icon: SupportTopicIcon
  tree?: GuideTree
}

export const SUPPORT_GUIDE_TOPICS: SupportTopic[] = [
  {
    id: 'account-login',
    title: '로그인·아이디·비밀번호',
    detail: '아이디 찾기 · 비밀번호 재설정 · 승인 대기',
    icon: 'person',
    tree: ACCOUNT_LOGIN_TREE,
  },
  {
    id: 'account-pin',
    title: '거래 PIN',
    detail: 'PIN 변경 · 잊어버린 PIN 다시 만들기',
    icon: 'lock',
    tree: ACCOUNT_PIN_TREE,
  },
  {
    id: 'account-bank',
    title: '계좌·가입 심사',
    detail: '계좌 변경 · 심사 · 가입 반려',
    icon: 'card',
    tree: ACCOUNT_BANK_TREE,
  },
  {
    id: 'trade-progress',
    title: '진행 중 거래·입금',
    detail: '입금 반영 · 상대 응답 · 거래 찾기',
    icon: 'trade',
    tree: TRADE_PROGRESS_TREE,
  },
  {
    id: 'trade-history',
    title: '거래내역·잔액',
    detail: '영수증 · 전체 보유 · 판매 가능',
    icon: 'receipt',
    tree: TRADE_HISTORY_TREE,
  },
  {
    id: 'market-partner',
    title: '거래소·업체 연결',
    detail: '거래소 · 연결 코드 · 충전·환전',
    icon: 'partner',
    tree: MARKET_PARTNER_TREE,
  },
  {
    id: 'app-notify',
    title: '알림·앱 이용',
    detail: '알림 설정 · 설치 · 약관',
    icon: 'bell',
    tree: APP_NOTIFY_TREE,
  },
]

/** FE-CS-2 이후 비움 — 허브는 가이드만. 하위 호환용 export 유지 */
export const SUPPORT_CHAT_TOPICS: SupportTopic[] = []

const TREES: Partial<Record<SupportTopicId, GuideTree>> = Object.fromEntries(
  SUPPORT_GUIDE_TOPICS.flatMap((topic) => (topic.tree ? [[topic.id, topic.tree]] : [])),
)

export function getGuideTree(topic: string): GuideTree | null {
  return TREES[topic as SupportTopicId] ?? null
}
