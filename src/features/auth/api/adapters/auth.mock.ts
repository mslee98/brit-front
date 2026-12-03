import { ApiError, API_ERROR_CODES } from '../../../../shared/api/errors'
import type {
  LoginResult,
  PasskeyListItem,
  RegisterPayload,
  RegisterResult,
  RecoverAccountPayload,
  RecoverAccountResult,
  RefreshTokensResult,
  SessionListItem,
} from '../../types/signup'

function delay(ms: number) {
  return new Promise((resolve) => window.setTimeout(resolve, ms))
}

function randomDelay(min = 300, max = 800) {
  return delay(min + Math.floor(Math.random() * (max - min)))
}

const takenNicknames = new Set(['Brit유저', 'admin', '브릿유저'])
const takenLoginIds = new Set(['admin', 'brit', 'test'])
const takenPhones = new Set(['01012345678'])
const takenResidentNumbers = new Set(['900101-1234567'])
const takenAccountNumbers = new Set(['123456789012'])

/** 아이디 찾기·비밀번호 재설정 mock 시드 (가입 중복 시드와 맞춤) */
const MOCK_IDENTITY_USER = {
  phone: '01012345678',
  accountNumberLast4: '9012',
  name: '김브릿',
  birthDate: '1990-01-01',
  pin: '123456',
  loginIdMasked: 'br***01',
}

function matchesMockIdentity(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): boolean {
  const phone = payload.phone.replace(/\D/g, '')
  return (
    phone === MOCK_IDENTITY_USER.phone &&
    payload.accountNumberLast4 === MOCK_IDENTITY_USER.accountNumberLast4 &&
    payload.name.trim() === MOCK_IDENTITY_USER.name &&
    payload.birthDate.trim() === MOCK_IDENTITY_USER.birthDate
  )
}

function mockTokens(loginId: string) {
  return {
    accessToken: `mock-access-${loginId}-${Date.now()}`,
    refreshToken: `mock-refresh-${loginId}-${Date.now()}`,
    expiresInSec: 3600,
  }
}

export async function checkLoginIdMock(loginId: string): Promise<{ available: boolean }> {
  await randomDelay(200, 450)
  if (takenLoginIds.has(loginId.trim().toLowerCase())) {
    return { available: false }
  }
  return { available: true }
}

export async function findLoginIdMock(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): Promise<{ loginIdMasked: string }> {
  await randomDelay(300, 500)
  if (!matchesMockIdentity(payload)) {
    throw new ApiError(
      API_ERROR_CODES.LOGIN_ID_LOOKUP_FAILED,
      'LOGIN_ID_LOOKUP_FAILED',
      404,
    )
  }
  return { loginIdMasked: MOCK_IDENTITY_USER.loginIdMasked }
}

export async function verifyRecoveryIdentityMock(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): Promise<{ verified: true }> {
  await randomDelay(300, 500)
  if (!matchesMockIdentity(payload)) {
    throw new ApiError(API_ERROR_CODES.RECOVERY_FAILED, 'RECOVERY_FAILED', 404)
  }
  return { verified: true }
}

export async function verifyRecoveryPinMock(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
  pin: string
}): Promise<{ verified: true }> {
  await randomDelay(300, 500)
  if (!matchesMockIdentity(payload) || payload.pin !== MOCK_IDENTITY_USER.pin) {
    throw new ApiError(API_ERROR_CODES.RECOVERY_FAILED, 'RECOVERY_FAILED', 404)
  }
  return { verified: true }
}

export async function checkNicknameMock(
  nickname: string,
): Promise<{ available: boolean }> {
  await randomDelay(200, 450)
  if (takenNicknames.has(nickname.trim())) {
    return { available: false }
  }
  return { available: true }
}

export async function checkPhoneMock(phone: string): Promise<{ available: boolean }> {
  await randomDelay(200, 450)
  const digits = phone.replace(/\D/g, '')
  if (takenPhones.has(digits)) {
    return { available: false }
  }
  return { available: true }
}

export async function checkResidentNumberMock(
  residentRegistrationNumber: string,
): Promise<{ available: boolean }> {
  await randomDelay(200, 450)
  const digits = residentRegistrationNumber.replace(/\D/g, '')
  const normalized =
    digits.length === 13 ? `${digits.slice(0, 6)}-${digits.slice(6)}` : residentRegistrationNumber
  if (takenResidentNumbers.has(normalized)) {
    return { available: false }
  }
  return { available: true }
}

export async function checkAccountNumberMock(
  bankAccountNumber: string,
): Promise<{ available: boolean }> {
  await randomDelay(200, 450)
  const digits = bankAccountNumber.replace(/\D/g, '')
  if (takenAccountNumbers.has(digits)) {
    return { available: false }
  }
  return { available: true }
}

export async function sendSmsCodeMock(phone: string): Promise<{ success: true }> {
  const mockCode = String(Math.floor(100000 + Math.random() * 900000))
  if (import.meta.env.DEV) {
    console.info(`[mock] SMS code for ${phone}: ${mockCode}`)
  }
  await randomDelay()
  return { success: true }
}

export async function verifySmsCodeMock(
  _phone: string,
  code: string,
): Promise<{ verified: true }> {
  await randomDelay(400, 700)
  if (!/^\d{6}$/.test(code)) {
    throw new Error('INVALID_CODE')
  }
  return { verified: true }
}

export async function registerPinMock(_pin: string): Promise<{ success: true }> {
  await randomDelay(300, 600)
  if (!/^\d{6}$/.test(_pin)) {
    throw new ApiError(API_ERROR_CODES.INVALID_PIN)
  }
  return { success: true }
}

export async function completeSignupMock(
  payload: RegisterPayload,
): Promise<RegisterResult> {
  await randomDelay(500, 900)
  const { loginId, nickname = '' } = payload
  if (takenLoginIds.has(loginId)) {
    throw new ApiError(API_ERROR_CODES.LOGIN_ID_ALREADY_EXISTS, 'LOGIN_ID_ALREADY_EXISTS', 409)
  }
  if (takenNicknames.has(nickname)) {
    throw new ApiError(API_ERROR_CODES.NICKNAME_ALREADY_EXISTS, 'NICKNAME_ALREADY_EXISTS', 409)
  }
  if (!/^\d{6}$/.test(payload.pin)) {
    throw new ApiError(API_ERROR_CODES.INVALID_PIN, 'INVALID_PIN', 400)
  }
  if (payload.bankAccountHolderName !== payload.name) {
    throw new ApiError(API_ERROR_CODES.NAME_MISMATCH, 'NAME_MISMATCH', 422)
  }
  const requiredTypes = ['SERVICE', 'PRIVACY', 'UNIQUE_IDENTIFIER', 'BANK_ACCOUNT'] as const
  const agreed = new Set(
    payload.consents.filter((item) => item.agreed).map((item) => item.type),
  )
  if (!requiredTypes.every((type) => agreed.has(type))) {
    throw new ApiError(API_ERROR_CODES.CONSENT_REQUIRED, 'CONSENT_REQUIRED', 400)
  }
  if (!/^\d{6}-\d{7}$/.test(payload.residentRegistrationNumber)) {
    throw new ApiError(API_ERROR_CODES.INVALID_RRN, 'INVALID_RRN', 400)
  }
  const phoneDigits = payload.phone.replace(/\D/g, '')
  if (takenPhones.has(phoneDigits)) {
    throw new ApiError(API_ERROR_CODES.PHONE_ALREADY_EXISTS, 'PHONE_ALREADY_EXISTS', 409)
  }
  if (takenResidentNumbers.has(payload.residentRegistrationNumber)) {
    throw new ApiError(
      API_ERROR_CODES.RESIDENT_NUMBER_ALREADY_EXISTS,
      'RESIDENT_NUMBER_ALREADY_EXISTS',
      409,
    )
  }
  const accountDigits = payload.bankAccountNumber.replace(/\D/g, '')
  if (takenAccountNumbers.has(accountDigits)) {
    throw new ApiError(API_ERROR_CODES.ACCOUNT_NUMBER_TAKEN, 'ACCOUNT_NUMBER_TAKEN', 409)
  }
  takenLoginIds.add(loginId)
  if (nickname) takenNicknames.add(nickname)
  takenPhones.add(phoneDigits)
  takenResidentNumbers.add(payload.residentRegistrationNumber)
  takenAccountNumbers.add(accountDigits)
  return {
    userId: `mock-${Date.now()}`,
    status: 'PENDING',
    nextAction: 'WAIT_FOR_APPROVAL',
  }
}

export async function loginWithPasswordMock(payload: {
  loginId: string
  password: string
}): Promise<LoginResult> {
  await randomDelay(300, 600)
  if (!payload.loginId || !payload.password) {
    throw new ApiError(
      API_ERROR_CODES.AUTH_INVALID_CREDENTIALS,
      'AUTH_INVALID_CREDENTIALS',
      401,
    )
  }
  return {
    user: {
      id: `mock-user-${payload.loginId}`,
      loginId: payload.loginId,
      nickname: payload.loginId,
      phoneE164: '+821012345678',
    },
    tokens: mockTokens(payload.loginId),
    nextAction: 'NONE',
  }
}

export async function refreshTokensMock(refreshToken: string): Promise<RefreshTokensResult> {
  await randomDelay(100, 200)
  if (!refreshToken) {
    throw new ApiError(API_ERROR_CODES.INVALID_REFRESH_TOKEN, 'INVALID_REFRESH_TOKEN', 401)
  }
  return {
    accessToken: `mock-access-refreshed-${Date.now()}`,
    refreshToken: `mock-refresh-rotated-${Date.now()}`,
    expiresInSec: 3600,
  }
}

export async function logoutMock(): Promise<void> {
  await randomDelay(100, 200)
}

export async function loginWithPasskeyMock(): Promise<LoginResult> {
  await randomDelay(400, 800)
  throw new ApiError(API_ERROR_CODES.PASSKEY_FAILED, '패스키는 곧 지원할 예정이에요.')
}

export async function registerPasskeyMock(): Promise<{ success: true }> {
  await randomDelay(400, 800)
  throw new ApiError(API_ERROR_CODES.PASSKEY_FAILED, '패스키는 곧 지원할 예정이에요.')
}

export async function markPasskeyRegisteredMock(): Promise<{ success: true }> {
  return { success: true }
}

export async function dismissPasskeyPromptMock(): Promise<{ success: true }> {
  return { success: true }
}

export async function listPasskeysMock(): Promise<PasskeyListItem[]> {
  await randomDelay(200, 400)
  return []
}

export async function deletePasskeyMock(id: string): Promise<{ success: true }> {
  void id
  await randomDelay(200, 400)
  return { success: true }
}

export async function renamePasskeyMock(
  id: string,
  friendlyName: string,
): Promise<{ success: true }> {
  void id
  void friendlyName
  await randomDelay(200, 400)
  return { success: true }
}

export async function listSessionsMock(): Promise<SessionListItem[]> {
  await randomDelay(200, 400)
  return [
    {
      id: 'sess-current',
      createdAt: new Date().toISOString(),
      userAgent: navigator.userAgent,
      isCurrent: true,
    },
  ]
}

export async function revokeSessionMock(id: string): Promise<{ success: true }> {
  void id
  await randomDelay(200, 400)
  return { success: true }
}

export async function revokeOtherSessionsMock(): Promise<{ success: true }> {
  await randomDelay(200, 400)
  return { success: true }
}

export async function recoverAccountMock(
  payload: RecoverAccountPayload,
): Promise<RecoverAccountResult> {
  await randomDelay(500, 900)
  if (
    !matchesMockIdentity(payload) ||
    payload.pin !== MOCK_IDENTITY_USER.pin ||
    payload.newLoginPassword.length < 8
  ) {
    throw new ApiError(API_ERROR_CODES.RECOVERY_FAILED, 'RECOVERY_FAILED', 404)
  }
  const lockedUntil = new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString()
  return { success: true, sensitiveActionsLockedUntil: lockedUntil }
}

export async function changePasswordMock(payload: {
  currentPassword: string
  newPassword: string
}): Promise<{ success: true }> {
  void payload
  await randomDelay(300, 500)
  return { success: true }
}

export async function requestBankAccountChangeMock(payload: {
  pin: string
  bankCode: string
  accountNumber: string
}): Promise<{
  id: string
  status: string
  bankCode: string
  accountNumberMasked: string
}> {
  await randomDelay(300, 500)
  const digits = payload.accountNumber.replace(/\D/g, '')
  return {
    id: 'mock-bank-change-1',
    status: 'PENDING_APPROVAL',
    bankCode: payload.bankCode,
    accountNumberMasked: `****${digits.slice(-4)}`,
  }
}

export async function changeTransactionPinMock(payload: {
  currentPin: string
  newPin: string
}): Promise<{ success: true }> {
  void payload
  await randomDelay(300, 500)
  return { success: true }
}

export async function verifyPinResetIdentityMock(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
}): Promise<{ verified: true }> {
  await randomDelay(300, 500)
  if (!matchesMockIdentity(payload)) {
    throw new ApiError(API_ERROR_CODES.PIN_RESET_FAILED, 'PIN_RESET_FAILED', 404)
  }
  return { verified: true }
}

export async function resetTransactionPinMock(payload: {
  phone: string
  accountNumberLast4: string
  name: string
  birthDate: string
  newPin: string
}): Promise<{ success: true }> {
  await randomDelay(300, 500)
  if (!/^\d{6}$/.test(payload.newPin)) {
    throw new ApiError(API_ERROR_CODES.INVALID_PIN, 'INVALID_PIN', 400)
  }
  if (!matchesMockIdentity(payload)) {
    throw new ApiError(API_ERROR_CODES.PIN_RESET_FAILED, 'PIN_RESET_FAILED', 404)
  }
  return { success: true }
}
