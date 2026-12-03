/**
 * resolveNotificationDestination 테이블 검증.
 * FE에 vitest 없음 — `npx tsx`로 이 파일을 직접 실행하거나 아래 케이스를 수동 대조.
 *
 *   npx tsx src/features/notifications/utils/resolveNotificationDestination.spec.ts
 */
import {
  destinationFromDeepLink,
  resolveFromPushDetail,
  resolveNotificationDestination,
  type NotificationDestination,
} from './resolveNotificationDestination'

function assertEqual(
  actual: NotificationDestination,
  expected: NotificationDestination,
  label: string,
) {
  const a = JSON.stringify(actual)
  const e = JSON.stringify(expected)
  if (a !== e) {
    throw new Error(`${label}\n  expected ${e}\n  actual   ${a}`)
  }
}

export function runResolveNotificationDestinationChecks(): void {
  assertEqual(
    resolveNotificationDestination({
      type: 'TRADE_COMPLETED',
      referenceId: 'abc-1',
      deepLink: '/trade?tradeId=abc-1',
    }),
    { kind: 'TransactionDetail', transactionId: 'trade-abc-1' },
    'COMPLETED + 구 deepLink → TransactionDetail',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'TRADE_REQUEST_CREATED',
      actionState: 'REQUIRED',
      referenceId: 'request-id-not-sell',
      deepLink: '/trade/sell/sell-99/',
    }),
    { kind: 'SellOrderDetail', sellOrderId: 'sell-99' },
    'REQUEST_CREATED + trailing slash sell URL',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'TRADE_REQUEST_CREATED',
      actionState: 'DONE',
      referenceId: 'request-id',
      deepLink: null,
    }),
    { kind: 'none', reason: 'missing-link' },
    'REQUEST_CREATED without sell deepLink → none',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'PARTNER_LINK_APPROVAL_REQUESTED',
      actionState: 'DONE',
      deepLink: '/partner-link/approve?sessionId=s1',
    }),
    { kind: 'PartnerLinks' },
    'PARTNER DONE → PartnerLinks',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'PARTNER_LINK_APPROVAL_REQUESTED',
      actionState: 'REQUIRED',
      deepLink: '/partner-link/approve?sessionId=s1',
    }),
    { kind: 'PartnerLinkApprove', sessionId: 's1' },
    'PARTNER REQUIRED → Approve',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'TRADE_REQUEST_ACCEPTED',
      actionState: 'DONE',
      referenceId: 't-42',
      deepLink: '/trade?tradeId=t-42',
    }),
    { kind: 'Trade', tradeId: 't-42' },
    'ACCEPTED DONE → Trade (not TransactionDetail)',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'TRADE_PAYMENT_REPORTED',
      actionState: 'REQUIRED',
      referenceId: 't-7',
      deepLink: null,
    }),
    { kind: 'Trade', tradeId: 't-7' },
    'PAYMENT_REPORTED + referenceId → Trade',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'DISPUTE_OPENED',
      deepLink: '/trade/dispute/d-1',
    }),
    { kind: 'DisputeChat', disputeId: 'd-1' },
    'DISPUTE_OPENED → DisputeChat',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'USER_REGISTRATION_REJECTED',
      deepLink: null,
    }),
    { kind: 'RegistrationStatus', mode: 'resubmit' },
    'REGISTRATION_REJECTED → RegistrationStatus',
  )

  assertEqual(
    resolveNotificationDestination({
      type: 'TRADE_REQUEST_REJECTED',
      deepLink: null,
    }),
    { kind: 'none', reason: 'missing-link' },
    'deepLink null + non-terminal → none',
  )

  assertEqual(
    destinationFromDeepLink('/transactions/detail/trade-x'),
    { kind: 'TransactionDetail', transactionId: 'trade-x' },
    'destinationFromDeepLink transaction detail',
  )

  assertEqual(
    resolveFromPushDetail({
      eventType: 'TRADE_EXPIRED',
      tradeId: 'tid',
      url: '/trade?tradeId=tid',
    }),
    { kind: 'TransactionDetail', transactionId: 'trade-tid' },
    'push terminal type → TransactionDetail',
  )

  assertEqual(
    resolveFromPushDetail({ sellOrderId: 's-1' }),
    { kind: 'SellOrderDetail', sellOrderId: 's-1' },
    'push sellOrderId → SellOrderDetail',
  )
}

/**
 * UX-N4b 수동 대조 (비동기 enrich는 HTTP 필요):
 * - DONE + OPEN sell → SellOrderDetail
 * - DONE + 404 → none + 「판매 정보를 찾을 수 없어요.」
 * - DONE + PARTIALLY_MATCHED/FULLY_RESERVED + tradeId → Trade
 * - DONE + CANCELLED/COMPLETED → SellOrderDetail (닫힌 허브)
 */

runResolveNotificationDestinationChecks()
console.log('resolveNotificationDestination: all checks passed')
