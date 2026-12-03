/**
 * mePermissions.store — `/auth/me` 거래 권한 (FE-B8 · MC-7).
 * 응답 전·실패 시에는 허용으로 둔다. 최종 차단은 서버 주문 가드(`assertP2pEligibleInTransaction`)가 한다.
 */
import { useSyncExternalStore } from 'react'

import type { AuthMeResult } from '../types/signup'
import { getAuthStatus, subscribeAuthStatus } from './authSession.store'

export type MePermissions = AuthMeResult['permissions']

const ALLOW_ALL: MePermissions = { canTrade: true, canUsePartnerExchange: true }

type Listener = () => void

const listeners = new Set<Listener>()

let permissions: MePermissions = ALLOW_ALL

function emit() {
  for (const listener of listeners) listener()
}

export function setMePermissions(next: MePermissions) {
  if (
    next.canTrade === permissions.canTrade &&
    next.canUsePartnerExchange === permissions.canUsePartnerExchange
  ) {
    return
  }
  permissions = { ...next }
  emit()
}

export function getMePermissions(): MePermissions {
  return permissions
}

export function subscribeMePermissions(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

subscribeAuthStatus(() => {
  if (getAuthStatus() !== 'authenticated') setMePermissions(ALLOW_ALL)
})

export function useMePermissions(): MePermissions {
  return useSyncExternalStore(subscribeMePermissions, getMePermissions, getMePermissions)
}
