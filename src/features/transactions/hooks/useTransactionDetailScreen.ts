import { useCallback, useEffect, useState } from 'react'
import { useActivity, useActivityParams, useFlow } from '@stackflow/react'

import { useMarkNotificationsReadOnView } from '../../notifications/hooks/useMarkNotificationsReadOnView'
import { fetchTransactionDetail } from '../api/transactions.api'
import type { TransactionDetail } from '../types'
import { isOpenStatus } from '../utils/coinFlow'

type DetailState =
  | { status: 'loading' }
  | { status: 'error' }
  | { status: 'ready'; item: TransactionDetail }

/**
 * useTransactionDetailScreen — 거래 한 건 상세.
 * 진행 중 P2P는 Trade로, 문의하기는 진행 거래 가이드(FE-CS-2)로 보낸다.
 */
export function useTransactionDetailScreen() {
  const { transactionId } = useActivityParams<'TransactionDetail'>()
  const { push } = useFlow()
  const [loaded, setLoaded] = useState<{ id: string; state: DetailState } | null>(null)
  const [attempt, setAttempt] = useState(0)

  useEffect(() => {
    const controller = new AbortController()
    fetchTransactionDetail(transactionId, controller.signal)
      .then((item) => setLoaded({ id: transactionId, state: { status: 'ready', item } }))
      .catch(() => {
        if (!controller.signal.aborted) setLoaded({ id: transactionId, state: { status: 'error' } })
      })
    return () => controller.abort()
  }, [attempt, transactionId])

  const state: DetailState = loaded?.id === transactionId ? loaded.state : { status: 'loading' }
  const item = state.status === 'ready' ? state.item : null
  const canOpenTrade = item != null && item.tradeId != null && isOpenStatus(item.status)
  const { isActive } = useActivity()
  useMarkNotificationsReadOnView('TRADE', item?.tradeId, isActive)

  const handleInquiry = useCallback(() => {
    push(
      'SupportGuide',
      {
        topic: 'trade-progress',
        tradeId: item?.tradeId ?? undefined,
      },
      { animate: true },
    )
  }, [item?.tradeId, push])

  const openTrade = useCallback(() => {
    if (!item?.tradeId) return
    push('Trade', { tradeId: item.tradeId }, { animate: true })
  }, [item, push])

  return {
    state,
    canOpenTrade,
    handleInquiry,
    openTrade,
    retry: () => setAttempt((value) => value + 1),
  }
}
