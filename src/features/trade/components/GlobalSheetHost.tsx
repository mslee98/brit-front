/**
 * GlobalSheetHost — App Root 강제 BottomSheet 레이어.
 * PURCHASE_REQUEST: Home 등에서 강제 개입. SellOrderDetail 위에서는 자동 open하지 않는다
 * (허브 본문에서 응답 — UX-N3).
 */
import { useEffect, useState } from 'react'

import {
  getLiveActivityNames,
  subscribeLiveActivities,
} from '../../../stackflow/plugins/stackSnapshotPlugin'
import { useCurrentSellFlow } from '../hooks/useCurrentSellFlow'
import { usePurchaseRequestActions } from '../hooks/usePurchaseRequestActions'
import { dismissPurchaseRequestSheet } from '../stores/sellFlow.store'
import { PurchaseRequestSheet } from './PurchaseRequestSheet'

export type GlobalSheetType = 'PURCHASE_REQUEST'

function useTopActivityName(): string | null {
  const [, bump] = useState(0)
  useEffect(() => subscribeLiveActivities(() => bump((n) => n + 1)), [])
  const names = getLiveActivityNames()
  return names[names.length - 1] ?? null
}

export function GlobalSheetHost() {
  const flow = useCurrentSellFlow({ poll: true })
  const { handleAccept, handleReject } = usePurchaseRequestActions()
  const topActivity = useTopActivityName()
  const suppressAutoSheet = topActivity === 'SellOrderDetail'

  const canShowRequest =
    flow.uiState === 'PURCHASE_REQUEST' &&
    flow.pendingRequest?.buyer != null &&
    flow.pendingRequest.id !== flow.dismissedRequestId

  const open =
    canShowRequest && (!suppressAutoSheet || flow.sheetExplicitOpen)

  return (
    <PurchaseRequestSheet
      key={flow.pendingRequest?.id ?? `reopen-${flow.sheetReopenNonce}`}
      open={open}
      request={flow.pendingRequest}
      onAccept={handleAccept}
      onReject={handleReject}
      onDismiss={dismissPurchaseRequestSheet}
    />
  )
}
