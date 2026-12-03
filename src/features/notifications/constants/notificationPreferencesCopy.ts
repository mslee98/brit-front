import type { NotificationPreferenceKey } from '../types/notificationPreferences'

export const NOTIFICATION_PREFERENCES_SECTION_COPY = {
  title: 'Brit 알림',
  subtitle: '모든 기기 공통 · 잠금 화면·배너(Push)만 꺼져요. 앱 안 알림함은 그대로예요.',
  syncHint: '계정에 저장되며 다른 기기에도 같이 적용돼요.',
  loadError: '알림 설정을 불러오지 못했어요. 잠시 후 다시 시도해 주세요.',
  saveError: '알림 설정을 저장하지 못했어요. 잠시 후 다시 시도해 주세요.',
} as const

export const NOTIFICATION_PREFERENCE_ROWS: ReadonlyArray<{
  key: NotificationPreferenceKey
  title: string
  detail: string
}> = [
  {
    key: 'tradePush',
    title: '거래 알림',
    detail: '매칭·입금·완료·취소 등',
  },
  {
    key: 'disputePush',
    title: '분쟁 알림',
    detail: '분쟁 접수·판결',
  },
  {
    key: 'registrationPush',
    title: '가입·심사 알림',
    detail: '승인·반려 안내',
  },
]
