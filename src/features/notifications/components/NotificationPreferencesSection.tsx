import { useEffect } from 'react'
import { HStack, Text, VStack } from '@seed-design/react'
import { ListHeader } from 'seed-design/ui/list-header'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'
import { Switch } from 'seed-design/ui/switch'

import { showSnackbar } from '../../../shared/utils/showSnackbar'
import {
  NOTIFICATION_PREFERENCE_ROWS,
  NOTIFICATION_PREFERENCES_SECTION_COPY,
} from '../constants/notificationPreferencesCopy'
import {
  hydrateNotificationPreferences,
  setNotificationPreference,
  useNotificationPreferences,
  useNotificationPreferencesMeta,
} from '../stores/notificationPreferences.store'
import type { NotificationPreferenceKey } from '../types/notificationPreferences'

export function NotificationPreferencesSection() {
  const preferences = useNotificationPreferences()
  const meta = useNotificationPreferencesMeta()
  const snackbar = useSnackbarAdapter()

  useEffect(() => {
    const controller = new AbortController()
    void hydrateNotificationPreferences(controller.signal)
    return () => controller.abort()
  }, [])

  const handleChange = async (
    key: NotificationPreferenceKey,
    checked: boolean,
  ) => {
    const result = await setNotificationPreference(key, checked)
    if (!result.ok) {
      showSnackbar(snackbar, NOTIFICATION_PREFERENCES_SECTION_COPY.saveError)
    }
  }

  return (
    <VStack gap="x3" width="full">
      <VStack gap="x1">
        <ListHeader as="h3" variant="mediumWeak">
          {NOTIFICATION_PREFERENCES_SECTION_COPY.title}
        </ListHeader>
        <Text textStyle="t3Regular" color="fg.neutralMuted">
          {NOTIFICATION_PREFERENCES_SECTION_COPY.subtitle}
        </Text>
      </VStack>

      {meta.hydrateError ? (
        <Text textStyle="t3Regular" color="fg.critical">
          {NOTIFICATION_PREFERENCES_SECTION_COPY.loadError}
        </Text>
      ) : null}

      <VStack gap="x5" width="full">
        {NOTIFICATION_PREFERENCE_ROWS.map((row) => (
          <HStack
            key={row.key}
            width="full"
            align="center"
            justify="space-between"
            gap="x3"
          >
            <VStack gap="x1" style={{ flex: 1, minWidth: 0 }}>
              <Text textStyle="t5Regular" color="fg.neutral">
                {row.title}
              </Text>
              <Text textStyle="t3Regular" color="fg.neutralSubtle">
                {row.detail}
              </Text>
            </VStack>
            <Switch
              size="32"
              tone="brand"
              checked={preferences[row.key]}
              disabled={!meta.hydrated || meta.hydrateError || meta.saving}
              onCheckedChange={(checked) => {
                void handleChange(row.key, Boolean(checked))
              }}
              inputProps={{ 'aria-label': row.title }}
            />
          </HStack>
        ))}
      </VStack>

      <Text textStyle="t3Regular" color="fg.neutralSubtle">
        {NOTIFICATION_PREFERENCES_SECTION_COPY.syncHint}
      </Text>
    </VStack>
  )
}
