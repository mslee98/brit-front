/**
 * 고객센터 허브 주제 — tree가 있으면 가이드, 없으면 상담 안내(MVP).
 */
import { ACCOUNT_LOGIN_TREE } from './trees/accountLogin'
import { ACCOUNT_PIN_TREE } from './trees/accountPin'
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
]

export const SUPPORT_CHAT_TOPICS: SupportTopic[] = [
  { id: 'account-bank', title: '계좌·가입 심사', detail: '상담원에게 물어봐요', icon: 'card' },
  { id: 'trade-progress', title: '진행 중 거래·입금', detail: '상담원에게 물어봐요', icon: 'trade' },
  { id: 'trade-history', title: '거래내역·잔액', detail: '상담원에게 물어봐요', icon: 'receipt' },
  { id: 'market-partner', title: '거래소·업체 연결', detail: '상담원에게 물어봐요', icon: 'partner' },
  { id: 'app-notify', title: '알림·앱 이용', detail: '상담원에게 물어봐요', icon: 'bell' },
]

const TREES: Partial<Record<SupportTopicId, GuideTree>> = Object.fromEntries(
  SUPPORT_GUIDE_TOPICS.flatMap((topic) => (topic.tree ? [[topic.id, topic.tree]] : [])),
)

export function getGuideTree(topic: string): GuideTree | null {
  return TREES[topic as SupportTopicId] ?? null
}
