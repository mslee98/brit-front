/**
 * NotificationSettingsActivity — 계정 Push preference + 이 기기 구독.
 */
import type { ActivityComponentType } from '@stackflow/react'
import { VStack } from '@seed-design/react'

import { ActivityScreenLayout } from '../../app/layouts/ActivityScreenLayout'
import { NotificationPreferencesSection } from '../../features/notifications/components/NotificationPreferencesSection'
import { NotificationDeviceSection } from '../../features/pwa/components/NotificationDeviceSection'
import { NOTIFICATION_SETTINGS_COPY } from '../../features/pwa/constants/pushNotificationCopy'
import { useNotificationSettingsScreen } from '../../features/pwa/hooks/usePushNotification'

const NotificationSettingsActivity: ActivityComponentType<'NotificationSettings'> = () => {
  const screen = useNotificationSettingsScreen()

  return (
    <ActivityScreenLayout title={NOTIFICATION_SETTINGS_COPY.title}>
      <VStack
        px="spacingX.globalGutter"
        pt="x4"
        gap="x8"
        style={{ paddingBottom: 'var(--app-content-bottom-padding)' }}
      >
        <NotificationPreferencesSection />
        <NotificationDeviceSection
          eligibility={screen.eligibility}
          busy={screen.busy}
          onEnable={() => void screen.handleEnable()}
          onDisable={() => void screen.handleDisable()}
          onTest={() => void screen.handleTest()}
        />
      </VStack>
    </ActivityScreenLayout>
  )
}

export default NotificationSettingsActivity
