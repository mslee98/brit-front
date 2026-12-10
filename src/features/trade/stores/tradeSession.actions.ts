/**
 * Trade session mutations — create / payment / cancel / focus.
 */
import { isRequestTimeoutError } from '../../../shared/api/errors'
import { krwToCoin } from '../../../shared/utils/formatAmount'
import { PAYMENT_DEADLINE_MINUTES, SELLER_CONFIRM_DEADLINE_MINUTES } from '../constants'
import {
  clearMatchingSession,
  getMatchingSession,
  startMatchingSession,
} from '../matching/matchingSession.store'
import type { CreateTradeOrderInput, CreateTradeOrderResult, TradeRecord } from '../types'
import { serverResponseToTradeRecord } from '../types'
import {
  agreeCancellationHttp,
  cancelTradeHttp,
  confirmPaymentHttp,
  confirmRefundHttp,
  markUnpaidHttp,
  denyPaymentHttp,
  getMyTrade,
  openDisputeHttp,
  reportPaymentHttp,
  reportRefundHttp,
  requestCancellationHttp,
  shouldUseTradesHttpApi,
  withdrawPaymentReportHttp,
} from '../api/trades.api'
import type { ServerTradeResponse } from '../types'
import { buildSplitPlan, buildSplitPlanWithUnit } from '../utils/splitPlan'
import {
  activeSplitGroup,
  activeTrade,
  addMinutes,
  assertTrade,
  blocksNewTradeCompose,
  createTradeRecord,
  delay,
  devHooks,
  emitTradeCompleted,
  generateTradeId,
  notify,
  onMatchedCallback,
  setActiveTrade,
  setTradeRecord,
  tradesById,
} from './tradeSession.state'
import {
  advanceSplitAfterLegComplete,
  clearSplitGroup,
  createSplitTradeOrder,
  isSplitGroupInProgress,
} from './tradeSession.split'

/**
 * 거래 변경 POST가 타임아웃되면 서버에서는 처리됐을 수 있다.
 * 실패로 단정하지 않고 거래를 다시 조회해 상태가 바뀌었으면 성공으로 이어 가고,
 * 그대로면 최신 상태를 반영한 뒤 REQUEST_TIMEOUT을 그대로 던져 화면이 「확인 중」 안내를 하게 한다.
 */
async function callTradeMutation(
  tradeId: string,
  call: () => Promise<ServerTradeResponse>,
): Promise<ServerTradeResponse> {
  const statusBefore = tradesById.get(tradeId)?.status
  try {
    return await call()
  } catch (error) {
    if (!isRequestTimeoutError(error)) throw error
    let latest: ServerTradeResponse
    try {
      latest = await getMyTrade(tradeId)
    } catch {
      throw error
    }
    if (statusBefore !== undefined && latest.status !== statusBefore) {
      return latest
    }
    setTradeRecord(serverResponseToTradeRecord(latest))
    notify()
    throw error
  }
}

function startMatchingForTrade(trade: TradeRecord) {
  setActiveTrade(trade)
  startMatchingSession({
    tradeId: trade.id,
    amountKrw: trade.amountKrw,
  })
}

export function completeMatching(tradeId: string, amountKrw?: number) {
  const trade = tradesById.get(tradeId)
  if (!trade || trade.status !== 'MATCHING') {
    return
  }

  const now = new Date().toISOString()
  const resolvedAmountKrw = amountKrw ?? trade.amountKrw
  const updated: TradeRecord = {
    ...trade,
    status: 'PAYMENT_PENDING',
    amountKrw: resolvedAmountKrw,
    coinAmount: krwToCoin(resolvedAmountKrw),
    version: trade.version + 1,
    updatedAt: now,
    paymentDeadline: addMinutes(now, PAYMENT_DEADLINE_MINUTES),
  }
  setTradeRecord(updated)
  clearMatchingSession()
  notify()
  onMatchedCallback?.(tradeId)
}

export async function createTradeOrder(
  input: CreateTradeOrderInput,
): Promise<CreateTradeOrderResult> {
  await delay(400)

  if (isSplitGroupInProgress() || (activeTrade && blocksNewTradeCompose(activeTrade))) {
    throw new Error('ACTIVE_TRADE_LIMIT')
  }

  const shouldSplit = input.splitMode === 'AUTO' || input.splitMode === 'CUSTOM'
  const splitPlan =
    input.splitMode === 'CUSTOM' && input.unitAmountKrw != null
      ? buildSplitPlanWithUnit(input.amountKrw, input.unitAmountKrw)
      : input.splitMode === 'AUTO'
        ? buildSplitPlan(input.amountKrw)
        : null
  if (shouldSplit && splitPlan && splitPlan.legCount > 1) {
    return createSplitTradeOrder(input, splitPlan)
  }

  const now = new Date().toISOString()
  const trade = createTradeRecord({
    id: generateTradeId(),
    side: input.side,
    amountKrw: input.amountKrw,
    now,
  })

  tradesById.set(trade.id, trade)
  setActiveTrade(trade)
  notify()
  startMatchingForTrade(trade)
  return { trade }
}

export async function reportPayment(tradeId: string, version: number): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => reportPaymentHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }

  await delay(300)
  assertTrade(tradeId, version, 'PAYMENT_PENDING')

  const now = new Date().toISOString()
  const updated: TradeRecord = {
    ...activeTrade!,
    status: 'PAYMENT_REPORTED',
    version: activeTrade!.version + 1,
    updatedAt: now,
    reportedAt: now,
    sellerConfirmDeadline: addMinutes(now, SELLER_CONFIRM_DEADLINE_MINUTES),
  }
  setTradeRecord(updated)
  notify()
  devHooks.onPaymentReported?.(updated.id, updated.version, confirmPayment)
  return updated
}

export async function withdrawPaymentReport(
  tradeId: string,
  version: number,
): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => withdrawPaymentReportHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }

  await delay(300)
  assertTrade(tradeId, version, 'PAYMENT_REPORTED')
  const now = new Date().toISOString()
  const updated: TradeRecord = {
    ...activeTrade!,
    status: 'PAYMENT_PENDING',
    version: activeTrade!.version + 1,
    updatedAt: now,
    reportedAt: undefined,
    sellerConfirmDeadline: undefined,
    paymentDeadline: addMinutes(now, PAYMENT_DEADLINE_MINUTES),
  }
  setTradeRecord(updated)
  notify()
  return updated
}

export async function denyPayment(tradeId: string, version: number): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => denyPaymentHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }

  devHooks.clearSimulation?.(tradeId)
  await delay(300)
  assertTrade(tradeId, version, 'PAYMENT_REPORTED')

  const now = new Date().toISOString()
  const updated: TradeRecord = {
    ...activeTrade!,
    status: 'DISPUTED',
    dispute: {
      id: `mock-${tradeId}`,
      status: 'OPEN_UNASSIGNED',
      canChat: true,
    },
    version: activeTrade!.version + 1,
    updatedAt: now,
  }
  setTradeRecord(updated)
  notify()
  return updated
}

export async function openDispute(tradeId: string, reason?: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => openDisputeHttp(tradeId, reason))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }

  await delay(300)
  const current = tradesById.get(tradeId) ?? activeTrade
  if (!current) throw new Error('TRADE_NOT_FOUND')
  assertTrade(tradeId, current.version, 'PAYMENT_REPORTED')
  const now = new Date().toISOString()
  const updated: TradeRecord = {
    ...current,
    status: 'DISPUTED',
    dispute: {
      id: `mock-${tradeId}`,
      status: 'OPEN_UNASSIGNED',
      canChat: true,
    },
    version: current.version + 1,
    updatedAt: now,
  }
  setTradeRecord(updated)
  notify()
  return updated
}

export async function confirmPayment(tradeId: string, version: number): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => confirmPaymentHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    // COIN_TRANSFERRING 상태면 완료가 아직 아님 — 폴링에서 COMPLETED로 전환
    if (updated.status === 'COMPLETED') {
      if (activeSplitGroup) {
        advanceSplitAfterLegComplete(tradeId)
      }
      emitTradeCompleted({ side: updated.side, coinAmount: updated.coinAmount })
    }
    return updated
  }

  devHooks.clearSimulation?.(tradeId)
  await delay(400)
  assertTrade(tradeId, version, 'PAYMENT_REPORTED')

  const now = new Date().toISOString()
  const completedTradeId = activeTrade!.id
  const updated: TradeRecord = {
    ...activeTrade!,
    status: 'COMPLETED',
    version: activeTrade!.version + 1,
    updatedAt: now,
    completedAt: now,
  }
  setTradeRecord(updated)
  notify()

  if (activeSplitGroup) {
    advanceSplitAfterLegComplete(completedTradeId)
  }

  emitTradeCompleted({ side: updated.side, coinAmount: updated.coinAmount })

  return updated
}

export async function cancelTrade(tradeId: string, version: number, reason?: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => cancelTradeHttp(tradeId, reason))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    setActiveTrade(updated)
    clearSplitGroup()
    notify()
    return updated
  }

  // MVP mock: 취소 결과 화면을 위해 해당 trade는 유지한다.
  await delay(300)
  if (!activeTrade || activeTrade.id !== tradeId) {
    throw new Error('TRADE_NOT_FOUND')
  }
  if (activeTrade.version !== version) {
    throw new Error('TRADE_STATE_CONFLICT')
  }
  if (!['MATCHING', 'PAYMENT_PENDING'].includes(activeTrade.status)) {
    throw new Error('TRADE_STATE_CONFLICT')
  }

  devHooks.clearSimulation?.()
  clearMatchingSession()
  clearSplitGroup()

  const now = new Date().toISOString()
  const updated: TradeRecord = {
    ...activeTrade,
    status: 'CANCELLED',
    cancellationReason: reason?.trim() || '입금 전 취소',
    cancelledAt: now,
    version: activeTrade.version + 1,
    updatedAt: now,
  }
  setTradeRecord(updated)
  setActiveTrade(updated)
  notify()
  return updated
}

export async function requestCancellation(tradeId: string, reason?: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => requestCancellationHttp(tradeId, reason))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }
  throw new Error('NOT_IMPLEMENTED_IN_MOCK')
}

export async function agreeCancellation(tradeId: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => agreeCancellationHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }
  throw new Error('NOT_IMPLEMENTED_IN_MOCK')
}

export async function reportRefund(tradeId: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => reportRefundHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }
  throw new Error('NOT_IMPLEMENTED_IN_MOCK')
}

export async function confirmRefund(tradeId: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => confirmRefundHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }
  throw new Error('NOT_IMPLEMENTED_IN_MOCK')
}

export async function markUnpaid(tradeId: string): Promise<TradeRecord> {
  if (shouldUseTradesHttpApi()) {
    const dto = await callTradeMutation(tradeId, () => markUnpaidHttp(tradeId))
    const updated = serverResponseToTradeRecord(dto)
    setTradeRecord(updated)
    notify()
    return updated
  }
  throw new Error('NOT_IMPLEMENTED_IN_MOCK')
}

export function focusSplitLegTrade(tradeId: string) {
  const trade = tradesById.get(tradeId)
  if (!trade) return

  const wasFocused = activeTrade?.id === tradeId
  setActiveTrade(trade)

  if (trade.status === 'MATCHING') {
    const session = getMatchingSession()
    if (session?.tradeId !== tradeId) {
      startMatchingForTrade(trade)
      notify()
    } else if (!wasFocused) {
      notify()
    }
    return
  }

  if (!wasFocused) {
    notify()
  }
}
