import { useActivity, useActivityParams, useFlow } from '@stackflow/react'
import { useCallback, useRef, useState, useSyncExternalStore } from 'react'
import { useBooleanState } from 'react-simplikit'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { ApiError } from '../../../shared/api/errors'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import { goBack } from '../../../stackflow/navigation'
import { useRequireAuth } from '../../auth/hooks/useRequireAuth'
import { syncHomeWalletFromApi } from '../../home/api/homeWalletSync'
import {
  getHomeWallet,
  subscribeHomeWallet,
} from '../../home/stores/homeWallet.store'
import {
  createBuyOrder,
  createIdempotencyKey,
  createSellOrder,
  shouldUseOrdersHttpApi,
} from '../../orders/api/orders.api'
import { createTradeOrder } from '../stores/tradeSession.store'
import { getSellFlowState } from '../stores/sellFlow.store'
import { refreshCurrentSellFlow } from './useCurrentSellFlow'
import { useNewTradeBlocked } from './useNewTradeBlocked'
import { useTradeInputState } from './useTradeInputState'

/**
 * TradeCompose Activity orchestration.
 * Nest API가 있으면 실주문·매칭, 없으면 mock 세션을 사용합니다.
 */
export function useTradeComposeScreen() {
  const { isActive } = useActivity()
  const { side: initialSide } = useActivityParams<'TradeCompose'>()
  const { replace } = useFlow()
  const { requireAuth, authRequiredDialog } = useRequireAuth('trade')
  const snackbar = useSnackbarAdapter()
  const { isNewTradeBlocked, blockMessage } = useNewTradeBlocked(isActive)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const idempotencyKeyRef = useRef<string | null>(null)

  const useHttp = shouldUseOrdersHttpApi()

  const wallet = useSyncExternalStore(subscribeHomeWallet, getHomeWallet, getHomeWallet)
  const availableCoin = wallet.availableCoin
  const sellableCoin = wallet.sellableCoin
  const escrowCoin = wallet.escrowCoin

  // 판매 한도는 sellable만 (FE-B9). 구매 화면의 「사용 가능」표시는 available.
  const tradeInput = useTradeInputState({
    coinBalance: sellableCoin,
    initialSide: initialSide === 'SELL' ? 'SELL' : 'BUY',
  })
  const displayBalanceCoin =
    tradeInput.side === 'SELL' ? sellableCoin : availableCoin

  const [confirmOpen, openConfirm, closeConfirm] = useBooleanState(false)

  const handleSubmit = () => {
    if (isSubmitting) return
    if (blockMessage) {
      showSnackbar(snackbar, blockMessage, 'default')
      return
    }
    if (tradeInput.isSubmitDisabled || !tradeInput.amountKrw) {
      return
    }

    requireAuth(() => {
      idempotencyKeyRef.current = createIdempotencyKey()
      openConfirm()
    })
  }

  const refreshWalletFromApi = useCallback(async () => {
    await syncHomeWalletFromApi()
  }, [])

  const handleConfirmTrade = useCallback(async () => {
    if (isSubmitting) return
    if (blockMessage) {
      showSnackbar(snackbar, blockMessage, 'default')
      closeConfirm()
      return
    }
    if (tradeInput.isSubmitDisabled || !tradeInput.amountKrw) return

    if (!useHttp) {
      const result = await createTradeOrder({
        side: tradeInput.side,
        amountKrw: tradeInput.amountKrw,
        splitMode: 'NONE',
      })

      if (result.splitGroupId) {
        replace('Trade', { splitGroupId: result.splitGroupId }, { animate: true })
        return
      }

      if (tradeInput.side === 'BUY') {
        replace(
          'MatchingWaiting',
          {
            buyOrderId: result.trade.id,
            requestedAmountKrw: result.trade.amountKrw,
            initialPhase: 'searching',
          },
          { animate: true },
        )
        return
      }

      replace('Trade', { tradeId: result.trade.id }, { animate: true })
      return
    }

    const coinAmount = String(tradeInput.amountKrw)
    const idempotencyKey = idempotencyKeyRef.current ?? createIdempotencyKey()
    idempotencyKeyRef.current = idempotencyKey

    setIsSubmitting(true)
    closeConfirm()

    try {
      if (tradeInput.side === 'SELL') {
        const sellOrder = await createSellOrder({
          coinAmount,
          idempotencyKey,
        })
        await refreshWalletFromApi()
        showSnackbar(snackbar, '판매 주문을 등록했어요.')
        replace(
          'SellOrderDetail',
          { sellOrderId: sellOrder.id, entryContext: 'created' },
          { animate: true },
        )
        return
      }

      const result = await createBuyOrder({
        coinAmount,
        idempotencyKey,
      })

      replace(
        'MatchingWaiting',
        {
          buyOrderId: result.id,
          requestedAmountKrw: Number(result.coinAmount),
          initialPhase: 'searching',
        },
        { animate: true },
      )
    } catch (error) {
      const isUnauthorized =
        error instanceof ApiError &&
        (error.code === 'UNAUTHORIZED' || error.status === 401)

      if (isUnauthorized) {
        showSnackbar(snackbar, '다시 로그인해 주세요.')
        replace('Login', {}, { animate: true })
        return
      }

      if (error instanceof ApiError && error.code === 'ACTIVE_SELL_ORDER_EXISTS') {
        idempotencyKeyRef.current = null
        await refreshCurrentSellFlow().catch(() => undefined)
        const { sellOrder } = getSellFlowState()
        showSnackbar(snackbar, error.message)
        if (sellOrder) {
          replace(
            'SellOrderDetail',
            { sellOrderId: sellOrder.id, entryContext: 'history' },
            { animate: true },
          )
        }
        return
      }

      const message =
        error instanceof ApiError
          ? error.message
          : '주문을 만들지 못했어요. 잠시 후 다시 시도해 주세요.'
      showSnackbar(snackbar, message)
      idempotencyKeyRef.current = null
    } finally {
      setIsSubmitting(false)
    }
  }, [
    blockMessage,
    closeConfirm,
    isSubmitting,
    refreshWalletFromApi,
    replace,
    snackbar,
    tradeInput.amountKrw,
    tradeInput.isSubmitDisabled,
    tradeInput.side,
    useHttp,
  ])

  const handleConfirmOpenChange = useCallback(
    (open: boolean) => {
      if (open) openConfirm()
      else closeConfirm()
    },
    [closeConfirm, openConfirm],
  )

  const handleClose = useCallback(() => {
    goBack()
  }, [])

  return {
    authRequiredDialog,
    tradeInput,
    availableCoin: displayBalanceCoin,
    escrowCoin,
    confirmOpen,
    isNewTradeBlocked,
    newTradeBlockMessage: blockMessage,
    isSubmitting,
    handleSubmit,
    handleConfirmTrade,
    handleConfirmOpenChange,
    handleClose,
  }
}
