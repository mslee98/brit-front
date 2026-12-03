/**
 * useAccountRecoveryScreen
 *
 * phone → verify(신원 API) → pin(PIN API) → password → done
 * Stackflow replace로 스텝이 바뀌며 액티비티가 리마운트되므로
 * 신원·PIN은 모듈 draft로 유지한다(아이디 찾기와 동일 패턴).
 */
import { useRef, useState, type MouseEvent } from 'react'
import { useActivityParams, useFlow } from '@stackflow/react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import {
  checkPhone,
  recoverAccount,
  verifyRecoveryIdentity,
  verifyRecoveryPin,
} from '../api/auth.api'
import { setSensitiveLockUntil } from '../utils/sensitiveActionLock'
import { isValidLoginPassword } from '../utils/signupAuthValidation'
import { extractPhoneDigits, formatPhoneInput } from '../utils/formatPhone'
import { parseBirthDate } from '../utils/formatBirthDate'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import { goBack } from '../../../stackflow/navigation'
import { openSupportContact } from '../../support/openSupportContact'

const PIN_LENGTH = 6

type AccountRecoveryDraft = {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
  pin: string
  lockedUntil: string | null
}

function emptyDraft(): AccountRecoveryDraft {
  return {
    phone: '',
    accountNumberLast4: '',
    name: '',
    birthDate: '',
    pin: '',
    lockedUntil: null,
  }
}

let accountRecoveryDraft = emptyDraft()

export function resetAccountRecoveryDraft() {
  accountRecoveryDraft = emptyDraft()
}

export function useAccountRecoveryScreen() {
  const { step = 'phone' } = useActivityParams<'AccountRecovery'>()
  const { replace } = useFlow()
  const snackbar = useSnackbarAdapter()

  const [phone, setPhoneState] = useState(accountRecoveryDraft.phone)
  const [accountNumberLast4, setLast4State] = useState(
    accountRecoveryDraft.accountNumberLast4,
  )
  const [name, setNameState] = useState(accountRecoveryDraft.name)
  const [birthDate, setBirthDateState] = useState(accountRecoveryDraft.birthDate)
  const [birthDateSheetOpen, setBirthDateSheetOpen] = useState(false)
  const [pin, setPinState] = useState(accountRecoveryDraft.pin)
  const [newPassword, setNewPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [lockedUntil, setLockedUntilState] = useState<string | null>(
    accountRecoveryDraft.lockedUntil,
  )
  const pinSubmitLockRef = useRef(false)

  const setLockedUntil = (value: string | null) => {
    accountRecoveryDraft = { ...accountRecoveryDraft, lockedUntil: value }
    setLockedUntilState(value)
  }

  const setPhone = (value: string) => {
    const next = extractPhoneDigits(value)
    accountRecoveryDraft = { ...accountRecoveryDraft, phone: next }
    setPhoneState(next)
  }

  const setAccountNumberLast4 = (value: string) => {
    const next = value.replace(/\D/g, '').slice(0, 4)
    accountRecoveryDraft = { ...accountRecoveryDraft, accountNumberLast4: next }
    setLast4State(next)
  }

  const setName = (value: string) => {
    accountRecoveryDraft = { ...accountRecoveryDraft, name: value }
    setNameState(value)
  }

  const setBirthDate = (value: string) => {
    accountRecoveryDraft = { ...accountRecoveryDraft, birthDate: value }
    setBirthDateState(value)
  }

  const setPin = (value: string) => {
    accountRecoveryDraft = { ...accountRecoveryDraft, pin: value }
    setPinState(value)
  }

  const identityPayload = () => ({
    phone: accountRecoveryDraft.phone,
    accountNumberLast4: accountRecoveryDraft.accountNumberLast4,
    name: accountRecoveryDraft.name.trim(),
    birthDate: accountRecoveryDraft.birthDate.trim(),
  })

  const handlePhoneNext = async () => {
    if (isSubmitting) return
    if (phone.length < 10) {
      showSnackbar(snackbar, '휴대폰 번호를 확인해 주세요.')
      return
    }
    setIsSubmitting(true)
    try {
      const { available } = await checkPhone(phone)
      if (available) {
        showSnackbar(snackbar, '가입된 휴대폰 번호가 아니에요.')
        return
      }
      replace('AccountRecovery', { step: 'verify' })
    } catch {
      showSnackbar(snackbar, '휴대폰 번호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleVerifyNext = async () => {
    if (isSubmitting) return
    if (accountNumberLast4.length !== 4 || !name.trim() || !birthDate.trim()) {
      showSnackbar(snackbar, '계좌 끝 4자리·이름·생년월일을 모두 입력해 주세요.')
      return
    }
    if (!parseBirthDate(birthDate)) {
      showSnackbar(snackbar, '생년월일을 선택해 주세요.')
      return
    }

    setIsSubmitting(true)
    try {
      await verifyRecoveryIdentity(identityPayload())
      setPin('')
      pinSubmitLockRef.current = false
      replace('AccountRecovery', { step: 'pin' })
    } catch {
      showSnackbar(snackbar, '일치하는 계정을 찾지 못했어요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const submitPin = async (nextPin: string) => {
    if (pinSubmitLockRef.current || isSubmitting) return
    pinSubmitLockRef.current = true
    setIsSubmitting(true)
    try {
      await verifyRecoveryPin({
        ...identityPayload(),
        pin: nextPin,
      })
      replace('AccountRecovery', { step: 'password' })
    } catch {
      showSnackbar(snackbar, '거래 PIN이 올바르지 않아요. 다시 입력해 주세요.')
      setPin('')
      pinSubmitLockRef.current = false
    } finally {
      setIsSubmitting(false)
    }
  }

  const handleDigit = (digit: string) => {
    if (isSubmitting || pinSubmitLockRef.current) return
    const prev = accountRecoveryDraft.pin
    if (prev.length >= PIN_LENGTH) return
    const next = prev + digit
    setPin(next)
    if (next.length === PIN_LENGTH) {
      void submitPin(next)
    }
  }

  const handleBackspace = () => {
    if (isSubmitting || pinSubmitLockRef.current) return
    setPin(accountRecoveryDraft.pin.slice(0, -1))
  }

  const handleSubmitPassword = async () => {
    if (!isValidLoginPassword(newPassword) || newPassword !== passwordConfirm) {
      showSnackbar(snackbar, '비밀번호를 확인해 주세요. 영문·숫자 포함 8자 이상이어야 해요.')
      return
    }
    const currentPin = accountRecoveryDraft.pin
    if (currentPin.length !== PIN_LENGTH) {
      showSnackbar(snackbar, '거래 PIN을 다시 입력해 주세요.')
      replace('AccountRecovery', { step: 'pin' })
      return
    }
    setIsSubmitting(true)
    try {
      const result = await recoverAccount({
        ...identityPayload(),
        pin: currentPin,
        newLoginPassword: newPassword,
      })
      setSensitiveLockUntil(result.sensitiveActionsLockedUntil)
      setLockedUntil(result.sensitiveActionsLockedUntil)
      replace('AccountRecovery', { step: 'done' })
    } catch {
      showSnackbar(snackbar, '계정을 복구하지 못했어요. 입력 정보를 다시 확인해 주세요.')
    } finally {
      setIsSubmitting(false)
    }
  }

  const goLogin = () => {
    resetAccountRecoveryDraft()
    replace('Login', {})
  }

  const handleContactSupport = () => {
    openSupportContact({ source: 'account-recovery' })
  }

  const handleStepBack = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if (isSubmitting) return
    if (step === 'password') {
      setPin('')
      pinSubmitLockRef.current = false
      replace('AccountRecovery', { step: 'pin' })
      return
    }
    if (step === 'pin') {
      replace('AccountRecovery', { step: 'verify' })
      return
    }
    if (step === 'verify') {
      replace('AccountRecovery', { step: 'phone' })
      return
    }
    goBack()
  }

  return {
    step,
    phone,
    phoneDisplay: formatPhoneInput(phone),
    accountNumberLast4,
    name,
    birthDate,
    birthDateSheetOpen,
    setBirthDateSheetOpen,
    pin,
    pinLength: PIN_LENGTH,
    newPassword,
    passwordConfirm,
    isSubmitting,
    lockedUntil,
    setPhone,
    setAccountNumberLast4,
    setName,
    setBirthDate,
    setNewPassword,
    setPasswordConfirm,
    handleDigit,
    handleBackspace,
    handlePhoneNext,
    handleVerifyNext,
    handleSubmitPassword,
    handleStepBack,
    handleContactSupport,
    goLogin,
  }
}
