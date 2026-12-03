/**
 * useSignupAccountScreen
 *
 * 책임: 금융기관·계좌번호 수집 후 Pin 진입 (외부 계좌 verify 없음)
 */
import { useActivityParams, useFlow } from '@stackflow/react'
import { useState, type MouseEvent } from 'react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { goBack } from '../../../stackflow/navigation'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import type { Institution } from '../data/institutions'
import { checkAccountNumber } from '../api/auth.api'
import { useSignupForm } from './useSignupForm'
import { updateSignupDraft } from '../stores/signupDraft.store'
import { useSignupExitGuard } from './useSignupExitGuard'

export function useSignupAccountScreen() {
  const { step = 'bank' } = useActivityParams<'SignupAccount'>()
  const { push, replace } = useFlow()
  const snackbar = useSnackbarAdapter()
  const exit = useSignupExitGuard()
  const { draft } = useSignupForm()
  const [isSubmitting, setIsSubmitting] = useState(false)

  const handleInstitutionSelect = (institution: Institution) => {
    updateSignupDraft({
      bankCode: institution.code,
      bankName: institution.name,
      accountNumber: '',
    })
    replace('SignupAccount', { step: 'accountNumber' })
  }

  const handleAccountNumberChange = (value: string) => {
    updateSignupDraft({
      accountNumber: value.replace(/\D/g, ''),
    })
  }

  const canSubmit = Boolean(draft.bankCode && draft.accountNumber.length >= 10)

  const handleGoPin = async () => {
    if (!canSubmit || isSubmitting) return
    setIsSubmitting(true)
    try {
      const { available } = await checkAccountNumber(draft.accountNumber)
      if (!available) {
        showSnackbar(snackbar, '이미 등록된 계좌번호예요.')
        return
      }
      push('SignupPin', { step: 'create' })
    } catch {
      showSnackbar(snackbar, '계좌번호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleBack = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if (step === 'accountNumber') {
      replace('SignupAccount', { step: 'bank' })
      return
    }
    goBack()
  }

  const handleReselectBank = () => {
    replace('SignupAccount', { step: 'bank' })
  }

  return {
    step,
    draft,
    canSubmit,
    isSubmitting,
    handleInstitutionSelect,
    handleAccountNumberChange,
    handleGoPin,
    handleBack,
    handleReselectBank,
    ...exit,
  }
}
