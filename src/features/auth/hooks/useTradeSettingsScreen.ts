/**
 * useTradeSettingsScreen — 계좌·거래 PIN 변경/재설정 진입.
 * 헤더 뒤는 ActivityScreenLayout 기본 goBack.
 */
import { useCallback } from 'react'
import { useFlow } from '@stackflow/react'

import { resetChangeBankAccountDraft } from './useChangeBankAccountScreen'
import { resetTransactionPinDraft } from './useTransactionPinScreen'

export function useTradeSettingsScreen() {
  const { push } = useFlow()

  const openChangeBankAccount = useCallback(() => {
    resetChangeBankAccountDraft()
    push('ChangeBankAccount', { step: 'pin' }, { animate: true })
  }, [push])

  const openChangePin = useCallback(() => {
    resetTransactionPinDraft()
    push('TransactionPin', { mode: 'change', step: 'current' }, { animate: true })
  }, [push])

  const openResetPin = useCallback(() => {
    resetTransactionPinDraft()
    push('TransactionPin', { mode: 'reset', step: 'verify' }, { animate: true })
  }, [push])

  return {
    openChangeBankAccount,
    openChangePin,
    openResetPin,
  }
}
