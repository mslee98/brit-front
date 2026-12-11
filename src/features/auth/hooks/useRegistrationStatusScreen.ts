import { useEffect, useState } from 'react'
import { useActivityParams, useFlow, useStack } from '@stackflow/react'

import { getMe, getRegistrationStatus, logoutAll, resubmitRegistration } from '../api/auth.api'
import type { Institution } from '../data/institutions'
import type { RegistrationStatus } from '../types/signup'
import { clearSession, useAuthNextAction } from '../stores/authSession.store'
import { syncAccountStateFromServer } from '../utils/syncAccountStateFromServer'
import { navigateToRootHome } from '../../../stackflow/navigateToRootHome'
import { goBack } from '../../../stackflow/navigation'
import { navigateToRootLogin } from '../../../stackflow/navigateToRootLogin'

const WAIT_SCREEN_SYNC_INTERVAL_MS = 30_000

export function useRegistrationStatusScreen() {
  const { mode = 'wait' } = useActivityParams<'RegistrationStatus'>()
  const { replace } = useFlow()
  const { activities } = useStack()
  const [status, setStatus] = useState<RegistrationStatus>('UNDER_REVIEW')
  const [name, setName] = useState('')
  const [bankCode, setBankCode] = useState('')
  const [bankName, setBankName] = useState('')
  const [accountNumber, setAccountNumber] = useState('')
  const [isLoading, setIsLoading] = useState(true)
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [step, setStep] = useState<'bank' | 'account'>('bank')
  const nextAction = useAuthNextAction()

  // 승인되면 대기 화면에 남지 않고 홈으로 간다(세션은 syncAccountStateFromServer가 맞춘다).
  useEffect(() => {
    if (mode === 'wait' && nextAction === 'NONE') {
      navigateToRootHome(activities.length, { animate: false })
    }
  }, [mode, nextAction, activities.length])

  // 알림 스트림을 놓쳐도 대기 화면에서는 주기적으로 심사 결과를 확인한다.
  useEffect(() => {
    if (mode !== 'wait') return
    const timer = window.setInterval(() => {
      void syncAccountStateFromServer()
    }, WAIT_SCREEN_SYNC_INTERVAL_MS)
    return () => window.clearInterval(timer)
  }, [mode])

  useEffect(() => {
    void (async () => {
      try {
        const [me, registration] = await Promise.all([getMe(), getRegistrationStatus()])
        setName(me.name)
        setStatus(registration.registrationStatus)
        void syncAccountStateFromServer()
      } finally {
        setIsLoading(false)
      }
    })()
  }, [])

  const handleSelectInstitution = (institution: Institution) => {
    setBankCode(institution.code)
    setBankName(institution.name)
    setAccountNumber('')
    setStep('account')
  }

  const handleSubmitResubmission = async () => {
    if (!bankCode || accountNumber.replace(/\D/g, '').length < 10 || !name || isSubmitting) {
      return
    }
    setIsSubmitting(true)
    try {
      const result = await resubmitRegistration({
        bankAccount: {
          bankCode,
          accountNumber: accountNumber.replace(/\D/g, ''),
          holderName: name,
        },
      })
      setStatus(result.registrationStatus)
      replace('RegistrationStatus', { mode: 'wait' })
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleResubmitBankBack = () => {
    if (bankCode) {
      setStep('account')
      return
    }
    goBack()
  }

  const handleLogout = async () => {
    try {
      await logoutAll()
    } finally {
      clearSession()
      navigateToRootLogin(activities.length)
    }
  }

  return {
    mode,
    status,
    isLoading,
    isSubmitting,
    step,
    bankCode,
    bankName,
    accountNumber,
    setStep,
    setAccountNumber,
    handleSelectInstitution,
    handleSubmitResubmission,
    handleResubmitBankBack,
    handleLogout,
  }
}
