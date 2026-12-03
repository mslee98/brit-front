/**
 * 고객센터 가이드(챗봇형) 데이터 타입 — 질문 → 선택 → 리프.
 * 트리 SoT: docs/domains/support.md §4
 */

export type SupportTopicId =
  | 'account-login'
  | 'account-pin'
  | 'account-bank'
  | 'trade-progress'
  | 'trade-history'
  | 'market-partner'
  | 'app-notify'

export type GuideDeeplink =
  | { activity: 'FindLoginId' }
  | { activity: 'AccountRecovery' }
  | { activity: 'SecuritySettings' }
  | { activity: 'TradeSettings' }
  | { activity: 'TransactionPin'; params: { mode: 'change' | 'reset' } }
  | { activity: 'ChangeBankAccount' }
  | { activity: 'RegistrationStatus'; params: { mode: 'wait' | 'resubmit' } }
  | { activity: 'Home' }
  | { activity: 'Transactions' }
  | { activity: 'Market' }
  | { activity: 'TradeCompose'; params: { side: 'BUY' | 'SELL' } }
  | { activity: 'PartnerLinks' }
  | { activity: 'NotificationSettings' }

export type GuideAction =
  | { kind: 'deeplink'; label: string; target: GuideDeeplink; requiresAuth: boolean }
  | { kind: 'chat'; label: string }

export type GuideChoice = {
  id: string
  label: string
  next: string
}

export type GuideQuestionNode = {
  kind: 'question'
  id: string
  prompt: string
  choices: GuideChoice[]
}

export type GuideLeafNode = {
  kind: 'leaf'
  id: string
  message: string
  actions: GuideAction[]
}

export type GuideNode = GuideQuestionNode | GuideLeafNode

export interface GuideTree {
  topic: SupportTopicId
  title: string
  rootId: string
  nodes: Record<string, GuideNode>
}

/** 루트부터 고른 선택지 id 순서 */
export type GuidePath = readonly string[]

export type GuideTurn = {
  node: GuideNode
  /** 이 노드(질문)에서 사용자가 고른 답. 마지막 턴이면 없음 */
  chosen?: GuideChoice
}
