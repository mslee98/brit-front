/**
 * useChangeBankAccountScreen
 *
 * PIN → 은행 → 계좌번호 → 심사 요청. replace 후에도 은행·PIN은 모듈 draft에 둔다.
 */
import { useState, type MouseEvent } from 'react'
import { useActivityParams, useFlow } from '@stackflow/react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { ApiError, API_ERROR_CODES } from '../../../shared/api/errors'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import { goBack } from '../../../stackflow/navigation'
import { requestBankAccountChange } from '../api/auth.api'
import type { Institution } from '../data/institutions'

const PIN_LENGTH = 6

type BankAccountDraft = {
  bankCode: string
  bankName: string
  accountNumber: string
}

function emptyDraft(): BankAccountDraft {
  return { bankCode: '', bankName: '', accountNumber: '' }
}

let pinDraft = ''
let bankAccountDraft = emptyDraft()

export function resetChangeBankAccountDraft() {
  pinDraft = ''
  bankAccountDraft = emptyDraft()
}

export function useChangeBankAccountScreen() {
  const { step = 'pin' } = useActivityParams<'ChangeBankAccount'>()
  const { replace } = useFlow()
  const snackbar = useSnackbarAdapter()
  const [pin, setPin] = useState('')
  const [accountNumber, setAccountNumber] = useState(bankAccountDraft.accountNumber)
  const [busy, setBusy] = useState(false)

  const handleDigit = (digit: string) => {
    if (pin.length >= PIN_LENGTH) return
    const next = pin + digit
    setPin(next)
    if (next.length === PIN_LENGTH) {
      pinDraft = next
      setPin('')
      replace('ChangeBankAccount', { step: 'bank' })
    }
  }

  const handleBackspace = () => {
    setPin((prev) => prev.slice(0, -1))
  }

  const handleInstitutionSelect = (institution: Institution) => {
    bankAccountDraft = {
      bankCode: institution.code,
      bankName: institution.name,
      accountNumber: '',
    }
    setAccountNumber('')
    replace('ChangeBankAccount', { step: 'accountNumber' })
  }

  const handleAccountNumberChange = (value: string) => {
    const next = value.replace(/\D/g, '')
    bankAccountDraft = { ...bankAccountDraft, accountNumber: next }
    setAccountNumber(next)
  }

  const handleReselectBank = () => {
    replace('ChangeBankAccount', { step: 'bank' })
  }

  const canSubmit = Boolean(bankAccountDraft.bankCode && accountNumber.length >= 10)

  const handleSubmit = async () => {
    if (!canSubmit || busy) return
    if (!pinDraft || pinDraft.length !== PIN_LENGTH) {
      showSnackbar(snackbar, '거래 PIN을 다시 입력해 주세요.')
      replace('ChangeBankAccount', { step: 'pin' })
      return
    }

    setBusy(true)
    try {
      await requestBankAccountChange({
        pin: pinDraft,
        bankCode: bankAccountDraft.bankCode,
        accountNumber: bankAccountDraft.accountNumber,
      })
      resetChangeBankAccountDraft()
      setAccountNumber('')
      showSnackbar(snackbar, '계좌 변경을 신청했어요. 승인되면 반영돼요.')
      replace('ChangeBankAccount', { step: 'done' })
    } catch (error) {
      if (error instanceof ApiError && error.code === API_ERROR_CODES.PIN_INCORRECT) {
        showSnackbar(snackbar, '거래 PIN이 올바르지 않아요.')
        pinDraft = ''
        replace('ChangeBankAccount', { step: 'pin' })
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.PIN_LOCKED) {
        showSnackbar(snackbar, '거래 PIN 입력이 잠겼어요. 잠시 후 다시 시도해 주세요.')
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.BANK_ACCOUNT_CHANGE_PENDING) {
        showSnackbar(snackbar, '이미 심사 중인 계좌 변경 신청이 있어요.')
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.ACCOUNT_NUMBER_TAKEN) {
        showSnackbar(snackbar, '이미 등록된 계좌번호예요.')
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.INVALID_BANK_CODE) {
        showSnackbar(snackbar, '선택할 수 없는 은행이에요.')
        return
      }
      showSnackbar(snackbar, '계좌 변경을 신청하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    if (busy) return
    if (step === 'done') {
      goBack()
      return
    }
    if (step === 'accountNumber') {
      replace('ChangeBankAccount', { step: 'bank' })
      return
    }
    if (step === 'bank') {
      replace('ChangeBankAccount', { step: 'pin' })
      return
    }
    goBack()
  }

  const handleDoneConfirm = () => {
    goBack()
  }

  return {
    step,
    pin,
    pinLength: PIN_LENGTH,
    bankName: bankAccountDraft.bankName,
    accountNumber,
    canSubmit,
    busy,
    handleDigit,
    handleBackspace,
    handleInstitutionSelect,
    handleAccountNumberChange,
    handleReselectBank,
    handleSubmit,
    handleBack,
    handleDoneConfirm,
  }
}
