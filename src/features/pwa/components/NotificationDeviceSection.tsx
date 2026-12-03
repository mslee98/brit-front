import { Text, VStack } from '@seed-design/react'
import { Callout } from 'seed-design/ui/callout'
import { List, ListItem } from 'seed-design/ui/list'
import { ListHeader } from 'seed-design/ui/list-header'

import {
  NOTIFICATION_SETTINGS_COPY,
  PUSH_IOS_INSTALL_COPY,
} from '../constants/pushNotificationCopy'
import type { PushEligibility } from '../constants/pushNotificationCopy'
import { BottomActionButton } from '../../../shared/ui/BottomActionButton'

function eligibilityLabel(eligibility: PushEligibility): string {
  switch (eligibility) {
    case 'ready':
      return '구독됨'
    case 'denied':
      return '권한 거절'
    case 'ios_install_required':
      return '홈 화면 추가 필요'
    case 'unsupported':
      return '지원 안 함'
    default:
      return '미구독'
  }
}

type NotificationDeviceSectionProps = {
  eligibility: PushEligibility
  busy: boolean
  onEnable: () => void
  onDisable: () => void
  onTest: () => void
}

/**
 * 이 기기 Web Push 권한·구독 — 계정 preference와 분리.
 */
export function NotificationDeviceSection({
  eligibility,
  busy,
  onEnable,
  onDisable,
  onTest,
}: NotificationDeviceSectionProps) {
  return (
    <VStack gap="x3" width="full">
      <VStack gap="x1">
        <ListHeader as="h3" variant="mediumWeak">
          {NOTIFICATION_SETTINGS_COPY.deviceSectionTitle}
        </ListHeader>
        <Text textStyle="t3Regular" color="fg.neutralMuted">
          {NOTIFICATION_SETTINGS_COPY.deviceSectionSubtitle}
        </Text>
      </VStack>

      <List>
        <ListItem title="알림 지원" detail={eligibilityLabel(eligibility)} />
        <ListItem
          title="브라우저 권한"
          detail={
            typeof Notification !== 'undefined' ? Notification.permission : '-'
          }
        />
      </List>

      {eligibility === 'ios_install_required' && (
        <Callout
          tone="informative"
          title={PUSH_IOS_INSTALL_COPY.title}
          description={PUSH_IOS_INSTALL_COPY.steps
            .map((step, index) => `${index + 1}. ${step}`)
            .join('\n')}
        />
      )}

      {eligibility === 'denied' && (
        <Callout
          tone="warning"
          description={NOTIFICATION_SETTINGS_COPY.permissionDenied}
        />
      )}

      {eligibility === 'unsupported' && (
        <Callout
          tone="warning"
          description={NOTIFICATION_SETTINGS_COPY.unsupported}
        />
      )}

      {eligibility === 'ready' && (
        <Text textStyle="t3Regular" color="fg.neutralMuted">
          {NOTIFICATION_SETTINGS_COPY.subscribed}
        </Text>
      )}

      <VStack gap="x3">
        {(eligibility === 'default' || eligibility === 'denied') && (
          <BottomActionButton
            size="medium"
            onClick={onEnable}
            disabled={busy || eligibility === 'denied'}
          >
            {NOTIFICATION_SETTINGS_COPY.enableCta}
          </BottomActionButton>
        )}
        {eligibility === 'ready' && (
          <>
            {import.meta.env.DEV && (
              <BottomActionButton
                size="medium"
                variant="neutralWeak"
                onClick={onTest}
                disabled={busy}
              >
                {NOTIFICATION_SETTINGS_COPY.testCta}
              </BottomActionButton>
            )}
            <BottomActionButton
              size="medium"
              variant="neutralWeak"
              onClick={onDisable}
              disabled={busy}
            >
              {NOTIFICATION_SETTINGS_COPY.disableCta}
            </BottomActionButton>
          </>
        )}
      </VStack>
    </VStack>
  )
}
