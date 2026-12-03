/**
 * DONE TRADE_REQUEST_CREATED — sell order 조회로 Destination 보강 (UX-N4b).
 * 동기 resolve와 분리. referenceId는 tradeRequest id라 쓰지 않는다.
 */
import { ApiError } from '../../../shared/api/errors'
import { getSellOrder, getSellOrderPendingRequest } from '../../orders/api/orders.api'
import type { SellOrderStatus } from '../../orders/types'
import { getActiveTrade } from '../../trade/stores/tradeSession.store'
import type { NotificationDestination } from './resolveNotificationDestination'

function isInProgressStatus(status: SellOrderStatus): boolean {
  return status === 'PARTIALLY_MATCHED' || status === 'FULLY_RESERVED'
}

/**
 * @returns SellOrderDetail | Trade | none(404·실패)
 */
export async function enrichSellRequestDestination(
  sellOrderId: string,
  signal?: AbortSignal,
): Promise<NotificationDestination> {
  try {
    const order = await getSellOrder(sellOrderId, signal)

    if (order.status === 'OPEN') {
      return { kind: 'SellOrderDetail', sellOrderId }
    }

    if (isInProgressStatus(order.status)) {
      try {
        const pending = await getSellOrderPendingRequest(sellOrderId, signal)
        if (pending?.tradeId) {
          return { kind: 'Trade', tradeId: pending.tradeId }
        }
      } catch {
        // pending 조회 실패 시 활성 Trade·허브로 폴백
      }
      const active = getActiveTrade()
      if (active?.role === 'SELLER') {
        return { kind: 'Trade', tradeId: active.id }
      }
      return { kind: 'SellOrderDetail', sellOrderId }
    }

    // CANCELLED / COMPLETED — Dto에 tradeId 없음, 닫힌 허브 유지
    return { kind: 'SellOrderDetail', sellOrderId }
  } catch (err) {
    if (err instanceof ApiError && (err.status === 404 || err.status === 403)) {
      return { kind: 'none', reason: 'missing-link' }
    }
    return { kind: 'none', reason: 'missing-link' }
  }
}
