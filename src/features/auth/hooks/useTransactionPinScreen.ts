/**
 * useTransactionPinScreen
 *
 * 변경: current → create → confirm → changeTransactionPin API.
 * 분실 재설정: verify(신원) → create → confirm → resetTransactionPin API.
 * Stackflow replace 리마운트 대비 신원·새 PIN은 모듈 draft로 유지.
 */
import { useState, type MouseEvent } from 'react'
import { useActivityParams, useFlow } from '@stackflow/react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { ApiError, API_ERROR_CODES } from '../../../shared/api/errors'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import { goBack } from '../../../stackflow/navigation'
import { openSupportContact } from '../../support/openSupportContact'
import {
  changeTransactionPin,
  resetTransactionPin,
  verifyPinResetIdentity,
} from '../api/auth.api'
import { type TransactionPinMode, type TransactionPinStep } from '../constants'
import { parseBirthDate } from '../utils/formatBirthDate'
import { extractPhoneDigits, formatPhoneInput } from '../utils/formatPhone'

const PIN_LENGTH = 6

type TransactionPinDraft = {
  currentPin: string
  newPin: string
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}

function emptyDraft(): TransactionPinDraft {
  return {
    currentPin: '',
    newPin: '',
    phone: '',
    accountNumberLast4: '',
    name: '',
    birthDate: '',
  }
}

let pinDraft = emptyDraft()

export function resetTransactionPinDraft() {
  pinDraft = emptyDraft()
}

function defaultStep(mode: TransactionPinMode): TransactionPinStep {
  return mode === 'reset' ? 'verify' : 'current'
}

export function useTransactionPinScreen() {
  const params = useActivityParams<'TransactionPin'>()
  const mode: TransactionPinMode = params.mode ?? 'change'
  const step = params.step ?? defaultStep(mode)
  const { replace } = useFlow()
  const snackbar = useSnackbarAdapter()
  const [entry, setEntry] = useState('')
  const [busy, setBusy] = useState(false)
  const [phone, setPhoneState] = useState(pinDraft.phone)
  const [accountNumberLast4, setLast4State] = useState(pinDraft.accountNumberLast4)
  const [name, setNameState] = useState(pinDraft.name)
  const [birthDate, setBirthDateState] = useState(pinDraft.birthDate)
  const [birthDateSheetOpen, setBirthDateSheetOpen] = useState(false)

  const go = (nextStep: TransactionPinStep) => {
    replace('TransactionPin', { mode, step: nextStep })
  }

  const setPhone = (value: string) => {
    const next = extractPhoneDigits(value)
    pinDraft = { ...pinDraft, phone: next }
    setPhoneState(next)
  }

  const setAccountNumberLast4 = (value: string) => {
    const next = value.replace(/\D/g, '').slice(0, 4)
    pinDraft = { ...pinDraft, accountNumberLast4: next }
    setLast4State(next)
  }

  const setName = (value: string) => {
    pinDraft = { ...pinDraft, name: value }
    setNameState(value)
  }

  const setBirthDate = (value: string) => {
    pinDraft = { ...pinDraft, birthDate: value }
    setBirthDateState(value)
  }

  const identityPayload = () => ({
    phone: pinDraft.phone,
    accountNumberLast4: pinDraft.accountNumberLast4,
    name: pinDraft.name.trim(),
    birthDate: pinDraft.birthDate.trim(),
  })

  const submitChangePin = async () => {
    if (busy) return
    setBusy(true)
    try {
      await changeTransactionPin({
        currentPin: pinDraft.currentPin,
        newPin: pinDraft.newPin,
      })
      resetTransactionPinDraft()
      showSnackbar(snackbar, '거래 PIN을 바꿨어요.')
      goBack()
    } catch (error) {
      if (error instanceof ApiError && error.code === API_ERROR_CODES.PIN_INCORRECT) {
        showSnackbar(snackbar, '현재 거래 PIN이 올바르지 않아요.')
        pinDraft = { ...pinDraft, currentPin: '', newPin: '' }
        setEntry('')
        go('current')
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.PIN_LOCKED) {
        showSnackbar(snackbar, '거래 PIN 입력이 잠겼어요. 잠시 후 다시 시도해 주세요.')
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.SENSITIVE_LOCKED) {
        showSnackbar(snackbar, '계정 복구 후 잠시 동안 거래 PIN을 바꿀 수 없어요.')
        return
      }
      showSnackbar(snackbar, '거래 PIN을 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  const submitResetPin = async () => {
    if (busy) return
    setBusy(true)
    try {
      await resetTransactionPin({
        ...identityPayload(),
        newPin: pinDraft.newPin,
      })
      resetTransactionPinDraft()
      showSnackbar(snackbar, '거래 PIN을 다시 만들었어요.')
      goBack()
    } catch (error) {
      if (error instanceof ApiError && error.code === API_ERROR_CODES.PIN_RESET_FAILED) {
        showSnackbar(snackbar, '일치하는 계정을 찾지 못했어요.')
        pinDraft = { ...pinDraft, newPin: '' }
        setEntry('')
        go('verify')
        return
      }
      if (error instanceof ApiError && error.code === API_ERROR_CODES.INVALID_PIN) {
        showSnackbar(snackbar, 'PIN 형식이 올바르지 않아요. 다시 입력해 주세요.')
        pinDraft = { ...pinDraft, newPin: '' }
        setEntry('')
        go('create')
        return
      }
      showSnackbar(snackbar, '거래 PIN을 다시 만들지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  const handleVerifyNext = async () => {
    if (busy) return
    if (phone.length < 10) {
      showSnackbar(snackbar, '휴대폰 번호를 확인해 주세요.')
      return
    }
    if (accountNumberLast4.length !== 4 || !name.trim() || !birthDate.trim()) {
      showSnackbar(snackbar, '계좌 끝 4자리·이름·생년월일을 모두 입력해 주세요.')
      return
    }
    if (!parseBirthDate(birthDate)) {
      showSnackbar(snackbar, '생년월일을 선택해 주세요.')
      return
    }

    setBusy(true)
    try {
      await verifyPinResetIdentity(identityPayload())
      pinDraft = { ...pinDraft, newPin: '' }
      setEntry('')
      go('create')
    } catch {
      showSnackbar(snackbar, '일치하는 계정을 찾지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  const handleDigit = (digit: string) => {
    if (busy) return
    if (mode === 'reset' && step === 'verify') return
    if (entry.length >= PIN_LENGTH) return
    const next = entry + digit
    setEntry(next)
    if (next.length < PIN_LENGTH) return

    if (mode === 'change' && step === 'current') {
      pinDraft = { ...pinDraft, currentPin: next }
      setEntry('')
      go('create')
      return
    }
    if (step === 'create') {
      pinDraft = { ...pinDraft, newPin: next }
      setEntry('')
      go('confirm')
      return
    }
    if (step === 'confirm') {
      if (next !== pinDraft.newPin) {
        setEntry('')
        showSnackbar(snackbar, 'PIN이 일치하지 않아요. 다시 입력해 주세요.')
        return
      }
      setEntry('')
      if (mode === 'reset') {
        void submitResetPin()
        return
      }
      void submitChangePin()
    }
  }

  const handleBackspace = () => {
    if (busy) return
    if (mode === 'reset' && step === 'verify') return
    setEntry((prev) => prev.slice(0, -1))
  }

  const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    if (busy) return
    if (mode === 'reset') {
      if (step === 'confirm') {
        go('create')
        return
      }
      if (step === 'create') {
        go('verify')
        return
      }
      resetTransactionPinDraft()
      goBack()
      return
    }
    if (step === 'confirm') {
      go('create')
      return
    }
    if (step === 'create') {
      go('current')
      return
    }
    goBack()
  }

  const handleContactSupport = () => {
    openSupportContact({ source: 'pin-reset' })
  }

  const copy =
    mode === 'reset' && step === 'verify'
      ? {
          title: '가입 정보를 확인해 주세요',
          description: '본인 확인 후 새 거래 PIN을 만들 수 있어요.',
        }
      : step === 'current'
        ? {
            title: '현재 거래 PIN을 입력해 주세요',
            description: '확인 후 새 PIN을 만들 수 있어요.',
          }
        : step === 'create'
          ? {
              title: '새 거래 PIN을 만들어 주세요',
              description: '거래를 승인할 때 사용할 숫자 6자리를 입력해 주세요.',
            }
          : {
              title: '한 번 더 입력해 주세요',
              description: '방금 입력한 거래 PIN과 같은지 확인할게요.',
            }

  return {
    mode,
    step,
    entry,
    pinLength: PIN_LENGTH,
    busy,
    copy,
    phone,
    phoneDisplay: formatPhoneInput(phone),
    accountNumberLast4,
    name,
    birthDate,
    birthDateSheetOpen,
    setPhone,
    setAccountNumberLast4,
    setName,
    setBirthDate,
    setBirthDateSheetOpen,
    handleDigit,
    handleBackspace,
    handleBack,
    handleVerifyNext,
    handleContactSupport,
  }
}
