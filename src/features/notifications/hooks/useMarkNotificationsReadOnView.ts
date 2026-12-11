import { useEffect } from 'react'

import {
  fetchUnreadNotificationCount,
  markNotificationsReadByReference,
  shouldUseNotificationsHttpApi,
  type NotificationReferenceType,
} from '../api/notifications.api'
import { markInboxItemsReadByReference, setUnreadNotificationCount } from '../notification.store'

/** 서버가 알림을 읽음으로 바꾼 뒤(행동·화면 진입) 배지 숫자를 서버 값으로 맞춘다. */
export async function refreshUnreadNotificationCount(): Promise<void> {
  if (!shouldUseNotificationsHttpApi()) return
  try {
    const { count } = await fetchUnreadNotificationCount()
    setUnreadNotificationCount(count)
  } catch {
    // 다음 포커스 동기화 때 맞춘다
  }
}

/**
 * 알림이 가리키는 대상 화면을 보고 있으면 그 대상의 내 알림을 읽음으로 바꾼다.
 * 알림 읽음만 바꾸며, 화면의 업무 상태(진행 중 거래·분쟁)는 그대로다.
 */
export function useMarkNotificationsReadOnView(
  referenceType: NotificationReferenceType,
  referenceId: string | null | undefined,
  isVisible: boolean,
): void {
  useEffect(() => {
    if (!isVisible || !referenceId || !shouldUseNotificationsHttpApi()) return
    markInboxItemsReadByReference(referenceType, referenceId)
    void markNotificationsReadByReference({ referenceType, referenceId })
      .then(refreshUnreadNotificationCount)
      .catch(() => undefined)
  }, [referenceType, referenceId, isVisible])
}
