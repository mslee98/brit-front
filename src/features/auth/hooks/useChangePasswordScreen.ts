/**
 * useChangePasswordScreen
 *
 * 로그인된 상태에서 비밀번호를 바꾼다. 성공 시 다른 기기 세션은 서버가 종료한다.
 */
import { useState } from 'react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { ApiError, API_ERROR_CODES } from '../../../shared/api/errors'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import { goBack } from '../../../stackflow/navigation'
import { changePassword } from '../api/auth.api'
import { isValidLoginPassword } from '../utils/signupAuthValidation'

export function useChangePasswordScreen() {
  const snackbar = useSnackbarAdapter()
  const [currentPassword, setCurrentPassword] = useState('')
  const [newPassword, setNewPassword] = useState('')
  const [passwordConfirm, setPasswordConfirm] = useState('')
  const [busy, setBusy] = useState(false)

  const handleSubmit = async () => {
    if (busy) return
    if (!currentPassword) {
      showSnackbar(snackbar, '현재 비밀번호를 입력해 주세요.')
      return
    }
    if (!isValidLoginPassword(newPassword) || newPassword !== passwordConfirm) {
      showSnackbar(snackbar, '비밀번호를 확인해 주세요. 영문·숫자 포함 8자 이상이어야 해요.')
      return
    }
    if (currentPassword === newPassword) {
      showSnackbar(snackbar, '새 비밀번호는 현재 비밀번호와 달라야 해요.')
      return
    }

    setBusy(true)
    try {
      await changePassword({ currentPassword, newPassword })
      showSnackbar(snackbar, '비밀번호를 바꿨어요.')
      goBack()
    } catch (error) {
      if (error instanceof ApiError && error.code === API_ERROR_CODES.PASSWORD_INCORRECT) {
        showSnackbar(snackbar, '현재 비밀번호가 올바르지 않아요.')
      } else if (error instanceof ApiError && error.code === API_ERROR_CODES.SAME_PASSWORD) {
        showSnackbar(snackbar, '새 비밀번호는 현재 비밀번호와 달라야 해요.')
      } else {
        showSnackbar(snackbar, '비밀번호를 바꾸지 못했어요. 잠시 후 다시 시도해 주세요.')
      }
    } finally {
      setBusy(false)
    }
  }

  return {
    currentPassword,
    newPassword,
    passwordConfirm,
    busy,
    setCurrentPassword,
    setNewPassword,
    setPasswordConfirm,
    handleSubmit,
  }
}
