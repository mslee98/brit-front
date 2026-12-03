/**
 * useNewTradeBlocked — 홈·Compose·거래소 공통 「새 거래 불가」신호 (FE-B3 · FE-B8).
 * 활성 구매/판매 주문 · 진행 중 Trade · Split 진행을 홈과 동일 규칙으로 본다.
 * `/auth/me` 거래 권한이 없으면 진행 거래보다 먼저 막는다.
 */
import { useMemo } from 'react'

import { useMePermissions } from '../../auth/stores/mePermissions.store'
import { useHomeActiveTrades } from '../../home/hooks/useHomeActiveTrades'
import { useHomeProgressOrders } from '../../home/hooks/useHomeProgressOrders'
import {
  blocksNewTradeCompose,
  isActionableInProgressTrade,
  isDisputeTrade,
  isPaymentTimeoutTrade,
  isSplitGroupInProgress,
  isTerminalStatus,
} from '../stores/tradeSession.store'
import type { TradeRecord } from '../types'
import { useActiveTrade } from './useActiveTrade'

export const NEW_TRADE_BLOCKED_MESSAGE =
  '진행 중인 거래가 끝나면 새 거래를 시작할 수 있어요.'

export const TRADE_PERMISSION_BLOCKED_MESSAGE =
  '지금은 거래를 이용할 수 없어요. 고객센터에서 확인해 주세요.'

export type NewTradeBlockReason = 'permission' | 'active-trade'

const BLOCK_MESSAGES: Record<NewTradeBlockReason, string> = {
  permission: TRADE_PERMISSION_BLOCKED_MESSAGE,
  'active-trade': NEW_TRADE_BLOCKED_MESSAGE,
}

export function useNewTradeBlocked(isActive: boolean) {
  const { canTrade } = useMePermissions()
  const progressOrders = useHomeProgressOrders(isActive)
  const activeTradesQuery = useHomeActiveTrades(isActive)
  const localActiveTrade = useActiveTrade()

  const activeTrades = useMemo(() => {
    const byId = new Map<string, TradeRecord>()

    for (const trade of activeTradesQuery.trades) {
      byId.set(trade.id, trade)
    }

    if (
      localActiveTrade &&
      !isTerminalStatus(localActiveTrade.status) &&
      !isDisputeTrade(localActiveTrade.status) &&
      (isActionableInProgressTrade(localActiveTrade.status) ||
        isPaymentTimeoutTrade(localActiveTrade.status)) &&
      !byId.has(localActiveTrade.id)
    ) {
      byId.set(localActiveTrade.id, localActiveTrade)
    }

    return [...byId.values()]
  }, [activeTradesQuery.trades, localActiveTrade])

  const hasBlockingTrade =
    progressOrders.hasActiveProgressOrders ||
    activeTrades.some((trade) => blocksNewTradeCompose(trade)) ||
    isSplitGroupInProgress()

  const blockReason: NewTradeBlockReason | null = !canTrade
    ? 'permission'
    : hasBlockingTrade
      ? 'active-trade'
      : null

  return {
    hasBlockingTrade,
    blockReason,
    isNewTradeBlocked: blockReason !== null,
    blockMessage: blockReason ? BLOCK_MESSAGES[blockReason] : null,
    progressOrders,
    activeTrades,
    activeTradesQuery,
    localActiveTrade,
  }
}
