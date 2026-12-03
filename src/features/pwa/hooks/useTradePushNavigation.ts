import { useEffect } from 'react'

import { navigateDestination } from '../../notifications/utils/navigateDestination'
import { resolveFromPushDetail } from '../../notifications/utils/resolveNotificationDestination'
import {
  getActiveSplitGroup,
  getTradeDetail,
} from '../../trade/stores/tradeSession.store'
import {
  BRIT_PUSH_CLICK_MESSAGE,
  TRADE_PUSH_OPEN_EVENT,
  type TradePushNavigationDetail,
} from '../services/pushNotificationService'
import { actions } from '../../../stackflow/stackflow'

function navigateFromPush(detail: TradePushNavigationDetail) {
  const dest = resolveFromPushDetail({
    eventType: detail.eventType,
    tradeId: detail.tradeId,
    url: detail.url,
    sellOrderId: detail.sellOrderId,
    buyOrderId: detail.buyOrderId,
  })

  if (dest.kind === 'Trade') {
    const trade = getTradeDetail(dest.tradeId)
    const splitGroupId = trade?.splitGroupId ?? getActiveSplitGroup()?.id
    if (splitGroupId) {
      actions.push(
        'Trade',
        {
          splitGroupId,
          ...(trade?.splitLegIndex ? { focusLeg: String(trade.splitLegIndex) } : {}),
        },
        { animate: true },
      )
      return
    }
  }

  navigateDestination(dest)
}

/**
 * Web Push / 브라우저 Notification 클릭 → Destination 라우팅.
 * 클릭 후 payload 상태는 믿지 않고, 화면이 GET으로 최신을 그립니다.
 */
export function useTradePushNavigation() {
  useEffect(() => {
    const handleOpenTrade = (event: Event) => {
      const detail = (event as CustomEvent<TradePushNavigationDetail>).detail
      if (!detail) return
      navigateFromPush(detail)
    }

    const handleServiceWorkerMessage = (event: MessageEvent) => {
      const data = event.data as TradePushNavigationDetail & { type?: string }
      if (data?.type !== BRIT_PUSH_CLICK_MESSAGE) return
      navigateFromPush(data)
    }

    window.addEventListener(TRADE_PUSH_OPEN_EVENT, handleOpenTrade)
    navigator.serviceWorker?.addEventListener('message', handleServiceWorkerMessage)
    return () => {
      window.removeEventListener(TRADE_PUSH_OPEN_EVENT, handleOpenTrade)
      navigator.serviceWorker?.removeEventListener('message', handleServiceWorkerMessage)
    }
  }, [])
}
