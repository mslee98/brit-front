/**
 * useFindLoginIdScreen
 *
 * 아이디 찾기. phone → verify → API → done(마스킹 loginId).
 * phone state는 숫자만 보관하고, 화면에는 formatPhoneInput으로 표시한다.
 */
import { useState, type MouseEvent } from 'react'
import { useActivityParams, useFlow } from '@stackflow/react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { showSnackbar } from '../../../shared/utils/showSnackbar'
import { goBack } from '../../../stackflow/navigation'
import { checkPhone, findLoginId } from '../api/auth.api'
import { extractPhoneDigits, formatPhoneInput } from '../utils/formatPhone'
import { parseBirthDate } from '../utils/formatBirthDate'
import { resetAccountRecoveryDraft } from './useAccountRecoveryScreen'

type FindLoginIdDraft = {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
  loginIdMasked: string
}

function emptyDraft(): FindLoginIdDraft {
  return {
    phone: '',
    accountNumberLast4: '',
    name: '',
    birthDate: '',
    loginIdMasked: '',
  }
}

let findLoginIdDraft = emptyDraft()

export function resetFindLoginIdDraft() {
  findLoginIdDraft = emptyDraft()
}

export function useFindLoginIdScreen() {
  const { step = 'phone' } = useActivityParams<'FindLoginId'>()
  const { replace } = useFlow()
  const snackbar = useSnackbarAdapter()
  const [phone, setPhoneState] = useState(findLoginIdDraft.phone)
  const [accountNumberLast4, setLast4State] = useState(findLoginIdDraft.accountNumberLast4)
  const [name, setNameState] = useState(findLoginIdDraft.name)
  const [birthDate, setBirthDateState] = useState(findLoginIdDraft.birthDate)
  const [loginIdMasked, setLoginIdMasked] = useState(findLoginIdDraft.loginIdMasked)
  const [busy, setBusy] = useState(false)
  const [birthDateSheetOpen, setBirthDateSheetOpen] = useState(false)

  const setPhone = (value: string) => {
    const next = extractPhoneDigits(value)
    findLoginIdDraft = { ...findLoginIdDraft, phone: next }
    setPhoneState(next)
  }

  const setAccountNumberLast4 = (value: string) => {
    const next = value.replace(/\D/g, '').slice(0, 4)
    findLoginIdDraft = { ...findLoginIdDraft, accountNumberLast4: next }
    setLast4State(next)
  }

  const setName = (value: string) => {
    findLoginIdDraft = { ...findLoginIdDraft, name: value }
    setNameState(value)
  }

  const setBirthDate = (value: string) => {
    findLoginIdDraft = { ...findLoginIdDraft, birthDate: value }
    setBirthDateState(value)
  }

  const handleBirthDateSelect = (isoDate: string) => {
    setBirthDate(isoDate)
  }

  const handlePhoneNext = async () => {
    if (busy) return
    if (phone.length < 10) {
      showSnackbar(snackbar, '휴대폰 번호를 확인해 주세요.')
      return
    }
    setBusy(true)
    try {
      const { available } = await checkPhone(phone)
      // available=true → 미가입. 찾기/복구는 가입된 번호만 진행
      if (available) {
        showSnackbar(snackbar, '가입된 휴대폰 번호가 아니에요.')
        return
      }
      replace('FindLoginId', { step: 'verify' })
    } catch {
      showSnackbar(snackbar, '휴대폰 번호를 확인하지 못했어요. 잠시 후 다시 시도해 주세요.')
    } finally {
      setBusy(false)
    }
  }

  const handleVerify = async () => {
    if (busy) return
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
      const result = await findLoginId({
        phone,
        accountNumberLast4,
        name: name.trim(),
        birthDate: birthDate.trim(),
      })
      findLoginIdDraft = { ...findLoginIdDraft, loginIdMasked: result.loginIdMasked }
      setLoginIdMasked(result.loginIdMasked)
      replace('FindLoginId', { step: 'done' })
    } catch {
      showSnackbar(snackbar, '일치하는 계정을 찾지 못했어요.')
    } finally {
      setBusy(false)
    }
  }

  const handleBack = (event: MouseEvent<HTMLButtonElement>) => {
    event.preventDefault()
    if (busy) return
    if (step === 'done') {
      replace('FindLoginId', { step: 'verify' })
      return
    }
    if (step === 'verify') {
      replace('FindLoginId', { step: 'phone' })
      return
    }
    goBack()
  }

  const goLogin = () => {
    resetFindLoginIdDraft()
    replace('Login', {})
  }

  const goResetPassword = () => {
    resetAccountRecoveryDraft()
    replace('AccountRecovery', { step: 'phone' })
  }

  return {
    step,
    phone,
    phoneDisplay: formatPhoneInput(phone),
    accountNumberLast4,
    name,
    birthDate,
    loginIdMasked,
    busy,
    birthDateSheetOpen,
    setBirthDateSheetOpen,
    setPhone,
    setAccountNumberLast4,
    setName,
    handleBirthDateSelect,
    handlePhoneNext,
    handleVerify,
    handleBack,
    goLogin,
    goResetPassword,
  }
}
