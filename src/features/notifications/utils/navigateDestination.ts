import { actions } from '../../../stackflow/stackflow'
import { navigateToRootHome } from '../../../stackflow/navigateToRootHome'
import { isAuthenticated } from '../../auth/stores/authSession.store'
import { openDisputeChatById } from '../../trade/utils/openDisputeChat'
import type { NotificationDestination } from './resolveNotificationDestination'

/**
 * Destination → Stackflow 이동. resolve 결과만 받는다.
 */
export function navigateDestination(dest: NotificationDestination): void {
  switch (dest.kind) {
    case 'Trade':
      actions.push('Trade', { tradeId: dest.tradeId }, { animate: true })
      return
    case 'SellOrderDetail':
      actions.push('SellOrderDetail', { sellOrderId: dest.sellOrderId }, { animate: true })
      return
    case 'TransactionDetail':
      actions.push(
        'TransactionDetail',
        { transactionId: dest.transactionId },
        { animate: true },
      )
      return
    case 'PartnerLinkApprove':
      actions.push(
        'PartnerLinkApprove',
        dest.sessionId ? { sessionId: dest.sessionId } : {},
        { animate: true },
      )
      return
    case 'PartnerLinks':
      actions.push('PartnerLinks', {}, { animate: true })
      return
    case 'RegistrationStatus':
      actions.push('RegistrationStatus', { mode: dest.mode }, { animate: true })
      return
    case 'Login':
      // 로그인한 상태에서 알림으로 로그인 화면에 가지 않는다.
      if (isAuthenticated()) {
        navigateToRootHome()
        return
      }
      actions.push('Login', {}, { animate: true })
      return
    case 'DisputeChat':
      openDisputeChatById(dest.disputeId)
      return
    case 'MatchingWaiting':
      actions.push('MatchingWaiting', { buyOrderId: dest.buyOrderId }, { animate: true })
      return
    case 'Market':
      actions.push('Market', {}, { animate: true })
      return
    case 'Home':
      actions.replace('Home', {}, { animate: false })
      return
    case 'none':
      return
  }
}
