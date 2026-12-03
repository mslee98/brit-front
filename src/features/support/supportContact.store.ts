/**
 * supportContact.store — 고객센터 안내 BottomSheet 열림 상태 (FE-B6).
 */
import { useSyncExternalStore } from 'react'

import type { SupportTopicId } from './guide/types'

export type SupportContactSource =
  | 'home'
  | 'account-recovery'
  | 'pin-reset'
  | 'transaction-detail'
  | 'support-hub'
  | 'support-guide'

/** 상담 채팅이 생기면 그대로 세션 메타(topic·leafId·tradeId)로 넘긴다 */
export type SupportContactContext = {
  source: SupportContactSource
  tradeId?: string
  topic?: SupportTopicId
  leafId?: string
}

type SupportContactState = {
  open: boolean
  context: SupportContactContext | null
}

type Listener = () => void

const listeners = new Set<Listener>()

let state: SupportContactState = {
  open: false,
  context: null,
}

function emit() {
  for (const listener of listeners) listener()
}

function setState(patch: Partial<SupportContactState>) {
  state = { ...state, ...patch }
  emit()
}

export function getSupportContactState(): SupportContactState {
  return state
}

export function subscribeSupportContact(listener: Listener): () => void {
  listeners.add(listener)
  return () => {
    listeners.delete(listener)
  }
}

export function openSupportContactSheet(context?: SupportContactContext) {
  setState({
    open: true,
    context: context ?? { source: 'home' },
  })
}

export function closeSupportContactSheet() {
  setState({ open: false, context: null })
}

export function useSupportContactState(): SupportContactState {
  return useSyncExternalStore(
    subscribeSupportContact,
    getSupportContactState,
    getSupportContactState,
  )
}
