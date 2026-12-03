/**
 * 계정 단위 Push preference (모든 기기 공통).
 * OS/브라우저 권한·구독은 기기별 — 이 타입과 분리한다.
 *
 * SoT: GET/PATCH /v1/me/notification-preferences
 * 적용 범위: Web Push only (인앱 알림함은 유지).
 */
export type NotificationPreferenceKey =
  | 'tradePush'
  | 'disputePush'
  | 'registrationPush'

export type NotificationPreferences = Record<NotificationPreferenceKey, boolean>

export const DEFAULT_NOTIFICATION_PREFERENCES: NotificationPreferences = {
  tradePush: true,
  disputePush: true,
  registrationPush: true,
}
