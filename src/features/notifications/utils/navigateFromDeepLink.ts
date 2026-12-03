import type { NotificationInboxItem } from '../api/notifications.api'
import { navigateDestination } from './navigateDestination'
import {
  destinationFromDeepLink,
  openFromNotificationResult,
  parseDisputeIdFromDeepLink,
  splitDeepLink,
  tradeTransactionId,
  type NotificationDestination,
} from './resolveNotificationDestination'

export {
  parseDisputeIdFromDeepLink,
  splitDeepLink,
  tradeTransactionId,
  type NotificationDestination,
}

/**
 * 서버 deepLink → Stackflow 화면 이동 (URL only).
 * Inbox는 `openFromNotification`을 쓴다.
 */
export function navigateFromDeepLink(deepLink: string): void {
  navigateDestination(destinationFromDeepLink(deepLink))
}

/**
 * Inbox 탭 — type·actionState 우선.
 * @returns Destination (`none`이면 호출부가 스낵바)
 * @see docs/domains/notifications.md §3-2
 */
export function openFromNotification(item: NotificationInboxItem): NotificationDestination {
  const dest = openFromNotificationResult(item)
  navigateDestination(dest)
  return dest
}
