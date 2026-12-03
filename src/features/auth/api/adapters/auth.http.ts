import { httpDelete, httpGet, httpPatch, httpPost } from '../../../../shared/api/httpClient'
import type {
  AuthMeResult,
  LoginResult,
  RegisterPayload,
  RegisterResult,
  RecoverAccountPayload,
  RecoverAccountResult,
  RegistrationStatusResult,
  RefreshTokensResult,
  ResubmitRegistrationPayload,
  ResubmitRegistrationResult,
  SessionListItem,
} from '../../types/signup'
import { guessDeviceName } from '../../utils/deviceLabel'

export async function checkLoginIdHttp(loginId: string): Promise<{ available: boolean }> {
  return httpPost<{ available: boolean }>(
    '/v1/auth/login-id/check',
    { loginId },
    undefined,
    { skipAuth: true },
  )
}

export async function findLoginIdHttp(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): Promise<{ loginIdMasked: string }> {
  return httpPost<{ loginIdMasked: string }>(
    '/v1/auth/find-login-id',
    payload,
    undefined,
    { skipAuth: true },
  )
}

export async function verifyRecoveryIdentityHttp(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): Promise<{ verified: true }> {
  return httpPost<{ verified: true }>(
    '/v1/auth/recovery/verify-identity',
    payload,
    undefined,
    { skipAuth: true },
  )
}

export async function verifyRecoveryPinHttp(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
  pin: string
}): Promise<{ verified: true }> {
  return httpPost<{ verified: true }>(
    '/v1/auth/recovery/verify-pin',
    payload,
    undefined,
    { skipAuth: true },
  )
}

export async function checkNicknameHttp(nickname: string): Promise<{ available: boolean }> {
  return httpPost<{ available: boolean }>(
    '/v1/auth/nickname/check',
    { nickname },
    undefined,
    { skipAuth: true },
  )
}

export async function checkPhoneHttp(phone: string): Promise<{ available: boolean }> {
  return httpPost<{ available: boolean }>(
    '/v1/auth/phone/check',
    { phone },
    undefined,
    { skipAuth: true },
  )
}

export async function checkResidentNumberHttp(
  residentRegistrationNumber: string,
): Promise<{ available: boolean }> {
  return httpPost<{ available: boolean }>(
    '/v1/auth/resident-number/check',
    { residentRegistrationNumber },
    undefined,
    { skipAuth: true },
  )
}

export async function checkAccountNumberHttp(
  bankAccountNumber: string,
): Promise<{ available: boolean }> {
  return httpPost<{ available: boolean }>(
    '/v1/auth/account-number/check',
    { bankAccountNumber },
    undefined,
    { skipAuth: true },
  )
}

export async function sendSmsCodeHttp(phone: string): Promise<{ success: true }> {
  return httpPost<{ success: true }>('/v1/auth/sms/send', { phone }, undefined, {
    skipAuth: true,
  })
}

export async function verifySmsCodeHttp(
  phone: string,
  code: string,
): Promise<{ verified: true }> {
  return httpPost<{ verified: true }>(
    '/v1/auth/sms/verify',
    { phone, code },
    undefined,
    { skipAuth: true },
  )
}

export async function registerPinHttp(pin: string): Promise<{ success: true }> {
  return httpPost<{ success: true }>('/v1/auth/pin', { pin })
}

export async function registerHttp(payload: RegisterPayload): Promise<RegisterResult> {
  return httpPost<RegisterResult>('/v1/auth/register', payload, undefined, {
    skipAuth: true,
  })
}

export async function loginWithPasswordHttp(payload: {
  loginId: string
  password: string
  deviceName?: string
}): Promise<LoginResult> {
  return httpPost<LoginResult>(
    '/v1/auth/login',
    {
      loginId: payload.loginId,
      password: payload.password,
      deviceName: payload.deviceName ?? guessDeviceName(),
    },
    undefined,
    { skipAuth: true },
  )
}

type NestSessionRow = {
  id: string
  deviceName: string | null
  userAgent: string | null
  ipAddress: string | null
  createdAt: string
  lastUsedAt: string | null
  current: boolean
}

export async function listSessionsHttp(): Promise<SessionListItem[]> {
  const rows = await httpGet<NestSessionRow[]>('/v1/me/sessions')
  return rows.map((row) => ({
    id: row.id,
    createdAt: row.createdAt,
    deviceName: row.deviceName,
    userAgent: row.userAgent,
    ipAddress: row.ipAddress,
    lastUsedAt: row.lastUsedAt,
    isCurrent: row.current,
  }))
}

export async function revokeSessionHttp(id: string): Promise<{ success: true }> {
  await httpDelete<void>(`/v1/me/sessions/${encodeURIComponent(id)}`)
  return { success: true }
}

export async function revokeOtherSessionsHttp(): Promise<{ success: true }> {
  await httpPost<void>('/v1/me/sessions/revoke-others')
  return { success: true }
}

export async function refreshTokensHttp(refreshToken: string): Promise<RefreshTokensResult> {
  return httpPost<RefreshTokensResult>(
    '/v1/auth/refresh',
    { refreshToken },
    undefined,
    { skipAuth: true },
  )
}

export async function logoutHttp(): Promise<void> {
  await httpPost<void>('/v1/auth/logout')
}

export async function logoutAllHttp(): Promise<void> {
  await httpPost<void>('/v1/auth/logout-all')
}

export async function getMeHttp(): Promise<AuthMeResult> {
  return httpGet<AuthMeResult>('/v1/auth/me')
}

export async function getRegistrationStatusHttp(): Promise<RegistrationStatusResult> {
  return httpGet<RegistrationStatusResult>('/v1/auth/registration-status')
}

export async function resubmitRegistrationHttp(
  payload: ResubmitRegistrationPayload,
): Promise<ResubmitRegistrationResult> {
  return httpPatch<ResubmitRegistrationResult>('/v1/auth/registration', payload)
}

export async function changePasswordHttp(payload: {
  currentPassword: string
  newPassword: string
}): Promise<{ success: true }> {
  return httpPost<{ success: true }>('/v1/auth/password', payload)
}

export async function requestBankAccountChangeHttp(payload: {
  pin: string
  bankCode: string
  accountNumber: string
}): Promise<{
  id: string
  status: string
  bankCode: string
  accountNumberMasked: string
}> {
  return httpPost('/v1/me/bank-accounts', payload)
}

export async function changeTransactionPinHttp(payload: {
  currentPin: string
  newPin: string
}): Promise<{ success: true }> {
  return httpPost<{ success: true }>('/v1/auth/pin', payload)
}

export async function verifyPinResetIdentityHttp(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): Promise<{ verified: true }> {
  return httpPost<{ verified: true }>('/v1/auth/pin/reset/verify-identity', payload)
}

export async function resetTransactionPinHttp(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
  newPin: string
}): Promise<{ success: true }> {
  return httpPost<{ success: true }>('/v1/auth/pin/reset', payload)
}

export async function recoverAccountHttp(
  payload: RecoverAccountPayload,
): Promise<RecoverAccountResult> {
  return httpPost<RecoverAccountResult>('/v1/auth/recovery', payload)
}
