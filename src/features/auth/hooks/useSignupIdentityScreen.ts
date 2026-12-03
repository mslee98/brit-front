/**
 * useSignupIdentityScreen
 *
 * 책임: 본인확인 step 머신·가입 이탈 dialog·Credentials 진입
 * 비책임: 폼 필드 UI (→ SignupProgressiveForm)
 */
import { useFlow, useStack } from '@stackflow/react'
import { useState, type MouseEvent } from 'react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { goBack } from '../../../stackflow/navigation'
import { actions } from '../../../stackflow/stackflow'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import type { CarrierCode, SignupIdentityStep } from '../constants'
import { NEXT_IDENTITY_STEP, PREV_IDENTITY_STEP } from '../constants'
import { checkPhone, checkResidentNumber } from '../api/auth.api'
import { resetSignupDraft } from '../stores/signupDraft.store'
import { resetSignupSecrets } from '../stores/signupSecrets.store'
import { formatResidentRegistrationNumber } from '../utils/formatRrn'
import { canProceedIdentityStep, useSignupForm } from './useSignupForm'
import { useSignupExitGuard } from './useSignupExitGuard'
import { resetFindLoginIdDraft } from './useFindLoginIdScreen'

export function useSignupIdentityScreen() {
  const { push } = useFlow()
  const { activities } = useStack()
  const snackbar = useSnackbarAdapter()
  const { draft, setName, setResidentRegistrationNumber, setCarrier, setPhone } = useSignupForm()
  const exit = useSignupExitGuard()
  const [activeStep, setActiveStep] = useState<SignupIdentityStep>('name')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [carrierSheetOpen, setCarrierSheetOpen] = useState(false)
  const [duplicateSheetOpen, setDuplicateSheetOpen] = useState(false)
  const [duplicateDescription, setDuplicateDescription] = useState(
    '이미 가입된 정보가 있어요. 아이디를 찾거나 비밀번호를 재설정해 주세요.',
  )

  const canGoNext = canProceedIdentityStep(activeStep, draft)

  const advanceStep = () => {
    const next = NEXT_IDENTITY_STEP[activeStep]
    if (next) {
      setActiveStep(next)
      if (next === 'carrier') {
        setCarrierSheetOpen(true)
      }
    }
  }

  const openDuplicateSheet = (description: string) => {
    setDuplicateDescription(description)
    setDuplicateSheetOpen(true)
  }

  const leaveSignupTo = (activity: 'FindLoginId' | 'AccountRecovery') => {
    setDuplicateSheetOpen(false)
    resetSignupDraft()
    resetSignupSecrets()
    if (activity === 'FindLoginId') {
      resetFindLoginIdDraft()
    }
    const popCount = Math.max(0, activities.length - 1)
    if (popCount > 0) {
      actions.pop(popCount, { animate: false })
    }
    actions.push(activity, { step: 'phone' }, { animate: true })
  }

  const handleBack = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    const prev = PREV_IDENTITY_STEP[activeStep]
    if (prev) {
      setCarrierSheetOpen(false)
      setActiveStep(prev)
      return
    }
    goBack()
  }

  const handleCarrierSelect = (carrier: CarrierCode) => {
    setCarrier(carrier)
    setCarrierSheetOpen(false)
    setActiveStep('phone')
  }

  const openCarrierSheet = () => setCarrierSheetOpen(true)

  const goNext = async () => {
    if (activeStep === 'carrier') {
      openCarrierSheet()
      return
    }

    if (!canGoNext || isSubmitting) return

    if (activeStep === 'rrn') {
      setIsSubmitting(true)
      try {
        const { available } = await checkResidentNumber(
          formatResidentRegistrationNumber(draft.residentRegistrationNumber),
        )
        if (!available) {
          openDuplicateSheet(
            '이미 가입된 본인 정보예요. 아이디를 찾거나 비밀번호를 재설정해 주세요.',
          )
          return
        }
        advanceStep()
      } catch {
        showSnackbar(snackbar, '본인 정보를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    if (activeStep === 'phone') {
      setIsSubmitting(true)
      try {
        const { available } = await checkPhone(draft.phone)
        if (!available) {
          openDuplicateSheet(
            '이미 가입된 휴대폰 번호예요. 아이디를 찾거나 비밀번호를 재설정해 주세요.',
          )
          return
        }
        push('SignupCredentials', { step: 'loginId' })
      } catch {
        showSnackbar(snackbar, '휴대폰 번호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
      } finally {
        setIsSubmitting(false)
      }
      return
    }

    advanceStep()
  }

  return {
    draft,
    activeStep,
    isSubmitting,
    canGoNext,
    carrierSheetOpen,
    setCarrierSheetOpen,
    duplicateSheetOpen,
    setDuplicateSheetOpen,
    duplicateDescription,
    goFindLoginId: () => leaveSignupTo('FindLoginId'),
    goResetPassword: () => leaveSignupTo('AccountRecovery'),
    setName,
    setResidentRegistrationNumber,
    setPhone,
    handleBack,
    handleCarrierSelect,
    goNext,
    ...exit,
  }
}
