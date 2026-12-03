/**
 * 계정 Push preference — 서버 SoT.
 * hydrate 전엔 기본값(true)을 보여 주고, PATCH는 낙관적 갱신 + 실패 시 롤백.
 */
import { useSyncExternalStore } from 'react'

import {
  getNotificationPreferences as fetchPreferences,
  patchNotificationPreferences,
} from '../api/notificationPreferences.api'
import {
  DEFAULT_NOTIFICATION_PREFERENCES,
  type NotificationPreferenceKey,
  type NotificationPreferences,
} from '../types/notificationPreferences'

type Listener = () => void

type PreferencesState = {
  preferences: NotificationPreferences
  hydrated: boolean
  hydrateError: boolean
  saving: boolean
}

let state: PreferencesState = {
  preferences: { ...DEFAULT_NOTIFICATION_PREFERENCES },
  hydrated: false,
  hydrateError: false,
  saving: false,
}

const listeners = new Set<Listener>()
let hydratePromise: Promise<void> | null = null

function notify() {
  listeners.forEach((listener) => listener())
}

function setState(patch: Partial<PreferencesState>) {
  state = { ...state, ...patch }
  notify()
}

export function getNotificationPreferences(): NotificationPreferences {
  return state.preferences
}

export function getNotificationPreferencesMeta(): Omit<
  PreferencesState,
  'preferences'
> {
  return {
    hydrated: state.hydrated,
    hydrateError: state.hydrateError,
    saving: state.saving,
  }
}

export async function hydrateNotificationPreferences(
  signal?: AbortSignal,
): Promise<void> {
  if (state.hydrated && !state.hydrateError) {
    return
  }
  if (hydratePromise) {
    return hydratePromise
  }

  hydratePromise = (async () => {
    try {
      const next = await fetchPreferences(signal)
      setState({
        preferences: next,
        hydrated: true,
        hydrateError: false,
      })
    } catch {
      if (signal?.aborted) {
        return
      }
      setState({
        hydrated: true,
        hydrateError: true,
      })
    } finally {
      hydratePromise = null
    }
  })()

  return hydratePromise
}

export async function setNotificationPreference(
  key: NotificationPreferenceKey,
  enabled: boolean,
): Promise<{ ok: true } | { ok: false }> {
  const previous = state.preferences
  const optimistic = { ...previous, [key]: enabled }
  setState({ preferences: optimistic, saving: true })

  try {
    const next = await patchNotificationPreferences({ [key]: enabled })
    setState({ preferences: next, saving: false, hydrateError: false })
    return { ok: true }
  } catch {
    setState({ preferences: previous, saving: false })
    return { ok: false }
  }
}

export function subscribeNotificationPreferences(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function useNotificationPreferences(): NotificationPreferences {
  return useSyncExternalStore(
    subscribeNotificationPreferences,
    getNotificationPreferences,
    () => DEFAULT_NOTIFICATION_PREFERENCES,
  )
}

export function useNotificationPreferencesMeta(): Omit<
  PreferencesState,
  'preferences'
> {
  return useSyncExternalStore(
    subscribeNotificationPreferences,
    getNotificationPreferencesMeta,
    () => ({
      hydrated: false,
      hydrateError: false,
      saving: false,
    }),
  )
}
