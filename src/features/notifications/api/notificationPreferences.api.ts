import { httpGet, httpPatch } from '../../../shared/api/httpClient'
import type { NotificationPreferences } from '../types/notificationPreferences'

export async function getNotificationPreferences(
  signal?: AbortSignal,
): Promise<NotificationPreferences> {
  return httpGet<NotificationPreferences>(
    '/v1/me/notification-preferences',
    signal,
  )
}

export async function patchNotificationPreferences(
  patch: Partial<NotificationPreferences>,
): Promise<NotificationPreferences> {
  return httpPatch<NotificationPreferences>(
    '/v1/me/notification-preferences',
    patch,
  )
}
