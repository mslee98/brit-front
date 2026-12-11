/**
 * 알림 type × actionState → Destination (순수, side effect 없음).
 * @see docs/domains/notifications.md §3-2
 */
import type { NotificationActionState, NotificationInboxItem } from '../api/notifications.api'
import type { NotificationEventType } from '../types'

const DISPUTE_CHAT_PATH = /^\/trade\/dispute\/([^/]+)\/?$/
const SELL_ORDER_PATH = /^\/trade\/sell\/([^/]+)\/?$/
const MATCHING_PATH = /^\/trade\/matching\/([^/]+)\/?$/
const TRANSACTION_DETAIL_PATH = /^\/transactions\/detail\/([^/]+)\/?$/

const TERMINAL_TRADE_TYPES = new Set<string>([
  'TRADE_COMPLETED',
  'TRADE_CANCELLED',
  'TRADE_EXPIRED',
  'DISPUTE_RESOLVED',
])

export type NotificationDestination =
  | { kind: 'Trade'; tradeId: string }
  | { kind: 'SellOrderDetail'; sellOrderId: string }
  | { kind: 'TransactionDetail'; transactionId: string }
  | { kind: 'PartnerLinkApprove'; sessionId?: string }
  | { kind: 'PartnerLinks' }
  | { kind: 'RegistrationStatus'; mode: 'wait' | 'resubmit' }
  | { kind: 'Login' }
  | { kind: 'DisputeChat'; disputeId: string }
  | { kind: 'MatchingWaiting'; buyOrderId: string }
  | { kind: 'Market' }
  | { kind: 'Home' }
  | { kind: 'none'; reason: 'missing-link' | 'unknown-type' }

export type DeepLinkParts = {
  path: string
  query: URLSearchParams
  disputeId: string | null
  sellOrderId: string | null
  buyOrderId: string | null
  tradeId: string | null
  transactionId: string | null
  sessionId: string | null
}

/** Inbox·푸시 path 정규화 (query 분리 · trailing slash 제거) */
export function splitDeepLink(deepLink: string): {
  path: string
  query: URLSearchParams
} {
  const raw = deepLink.trim()
  const qIndex = raw.indexOf('?')
  const pathPart = qIndex >= 0 ? raw.slice(0, qIndex) : raw
  const query =
    qIndex >= 0 ? new URLSearchParams(raw.slice(qIndex + 1)) : new URLSearchParams()
  const path = pathPart.replace(/\/+$/, '') || '/'
  return { path, query }
}

export function parseDeepLinkParts(deepLink: string): DeepLinkParts {
  const { path, query } = splitDeepLink(deepLink)
  return {
    path,
    query,
    disputeId: path.match(DISPUTE_CHAT_PATH)?.[1] ?? null,
    sellOrderId: path.match(SELL_ORDER_PATH)?.[1] ?? null,
    buyOrderId: path.match(MATCHING_PATH)?.[1] ?? null,
    tradeId: query.get('tradeId'),
    transactionId: path.match(TRANSACTION_DETAIL_PATH)?.[1] ?? null,
    sessionId: path === '/partner-link/approve' ? query.get('sessionId') : null,
  }
}

export function parseDisputeIdFromDeepLink(deepLink: string): string | null {
  return parseDeepLinkParts(deepLink).disputeId
}

export function tradeTransactionId(tradeId: string): string {
  return tradeId.startsWith('trade-') ? tradeId : `trade-${tradeId}`
}

/** URL만으로 Destination (배너·레거시 SW path) */
export function destinationFromDeepLink(deepLink: string): NotificationDestination {
  const parts = parseDeepLinkParts(deepLink)

  if (parts.disputeId) {
    return { kind: 'DisputeChat', disputeId: parts.disputeId }
  }
  if (parts.sellOrderId) {
    return { kind: 'SellOrderDetail', sellOrderId: parts.sellOrderId }
  }
  if (parts.path === '/market') {
    return { kind: 'Market' }
  }
  if (parts.buyOrderId) {
    return { kind: 'MatchingWaiting', buyOrderId: parts.buyOrderId }
  }
  if (parts.transactionId) {
    return { kind: 'TransactionDetail', transactionId: parts.transactionId }
  }
  if ((parts.path === '/trade' || parts.path.startsWith('/trade')) && parts.tradeId) {
    return { kind: 'Trade', tradeId: parts.tradeId }
  }
  if (parts.path === '/auth/login') {
    return { kind: 'Login' }
  }
  if (parts.path === '/auth/registration-status') {
    return { kind: 'RegistrationStatus', mode: 'resubmit' }
  }
  if (parts.path === '/partner-link/approve') {
    return {
      kind: 'PartnerLinkApprove',
      sessionId: parts.sessionId ?? undefined,
    }
  }
  if (parts.path === '/partner-links' || parts.path === '/my/partner-links') {
    return { kind: 'PartnerLinks' }
  }
  if (parts.path === '/home' || parts.path === '/') {
    return { kind: 'Home' }
  }
  return { kind: 'none', reason: 'unknown-type' }
}

type ResolveInput = {
  type: NotificationEventType | string
  actionState?: NotificationActionState
  referenceId?: string | null
  deepLink?: string | null
}

/**
 * Inbox 항목 → Destination.
 * DONE ≠ 완료: ACCEPTED/PAYMENT_REPORTED DONE은 Trade 유지.
 */
export function resolveNotificationDestination(
  item: ResolveInput,
): NotificationDestination {
  const type = item.type
  const deepLink = item.deepLink ?? null
  const parts = deepLink ? parseDeepLinkParts(deepLink) : null

  if (TERMINAL_TRADE_TYPES.has(type) && item.referenceId) {
    return {
      kind: 'TransactionDetail',
      transactionId: tradeTransactionId(item.referenceId),
    }
  }

  if (type === 'DISPUTE_OPENED') {
    const disputeId = parts?.disputeId
    if (disputeId) return { kind: 'DisputeChat', disputeId }
    return { kind: 'none', reason: 'missing-link' }
  }

  if (type === 'TRADE_REQUEST_CREATED') {
    const sellOrderId = parts?.sellOrderId
    if (sellOrderId) return { kind: 'SellOrderDetail', sellOrderId }
    return { kind: 'none', reason: 'missing-link' }
  }

  if (type === 'TRADE_REQUEST_ACCEPTED' || type === 'TRADE_PAYMENT_REPORTED') {
    const tradeId = parts?.tradeId ?? item.referenceId ?? null
    if (tradeId) return { kind: 'Trade', tradeId }
    return { kind: 'none', reason: 'missing-link' }
  }

  if (type === 'PARTNER_LINK_APPROVAL_REQUESTED') {
    if (item.actionState === 'DONE') {
      return { kind: 'PartnerLinks' }
    }
    return {
      kind: 'PartnerLinkApprove',
      sessionId: parts?.sessionId ?? undefined,
    }
  }

  if (type === 'USER_REGISTRATION_REJECTED') {
    return { kind: 'RegistrationStatus', mode: 'resubmit' }
  }

  // 승인 알림은 이미 로그인한 사용자가 받는다. 예전 데이터의 `/auth/login` 링크는 따르지 않는다.
  if (type === 'USER_REGISTRATION_APPROVED') {
    return { kind: 'Home' }
  }

  if (type === 'USER_REGISTRATION_REQUESTED') {
    if (deepLink) {
      const fromLink = destinationFromDeepLink(deepLink)
      if (fromLink.kind !== 'none') return fromLink
    }
    return { kind: 'Login' }
  }

  if (deepLink) {
    return destinationFromDeepLink(deepLink)
  }

  return { kind: 'none', reason: 'missing-link' }
}

export type PushResolveInput = {
  eventType?: string
  tradeId?: string
  url?: string
  sellOrderId?: string
  buyOrderId?: string
}

/** Web Push 클릭 payload → Destination */
export function resolveFromPushDetail(detail: PushResolveInput): NotificationDestination {
  const eventType = detail.eventType
  if (eventType && TERMINAL_TRADE_TYPES.has(eventType) && detail.tradeId) {
    return {
      kind: 'TransactionDetail',
      transactionId: tradeTransactionId(detail.tradeId),
    }
  }

  if (detail.url && detail.url !== '/') {
    if (eventType) {
      return resolveNotificationDestination({
        type: eventType,
        deepLink: detail.url,
        referenceId: detail.tradeId,
      })
    }
    return destinationFromDeepLink(detail.url)
  }

  if (detail.sellOrderId) {
    return { kind: 'SellOrderDetail', sellOrderId: detail.sellOrderId }
  }

  if (detail.buyOrderId) {
    return { kind: 'MatchingWaiting', buyOrderId: detail.buyOrderId }
  }

  if (detail.tradeId) {
    return { kind: 'Trade', tradeId: detail.tradeId }
  }

  return { kind: 'none', reason: 'missing-link' }
}

/** openFromNotification 반환: none이면 호출부가 스낵바 */
export function openFromNotificationResult(
  item: NotificationInboxItem,
): NotificationDestination {
  return resolveNotificationDestination({
    type: item.type,
    actionState: item.actionState,
    referenceId: item.referenceId,
    deepLink: item.deepLink,
  })
}
