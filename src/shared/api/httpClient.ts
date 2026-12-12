import { ApiError, API_ERROR_CODES, toApiErrorCode } from './errors'
import {
  clearSession,
  getAccessToken,
  getRefreshToken,
  updateTokens,
} from '../../features/auth/stores/authSession.store'

type HttpMethod = 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'

interface HttpRequestOptions {
  method?: HttpMethod
  body?: unknown
  headers?: Record<string, string>
  signal?: AbortSignal
  /** true면 Authorization 헤더를 붙이지 않음 (login/signup/refresh) */
  skipAuth?: boolean
  /** 갱신 후 재시도한 요청. 401이 다시 나오면 세션을 버린다. */
  retried?: boolean
  /** 응답 대기 상한(ms). 기본 DEFAULT_REQUEST_TIMEOUT_MS. */
  timeoutMs?: number
}

/** 응답이 이 시간 안에 오지 않으면 REQUEST_TIMEOUT으로 끊는다. 무한 로딩을 막기 위한 상한이다. */
export const DEFAULT_REQUEST_TIMEOUT_MS = 15_000

export const REQUEST_TIMEOUT_MESSAGE =
  '응답이 늦어요. 요청이 처리됐을 수 있으니 잠시 후 상태를 확인해 주세요.'

interface RefreshedTokens {
  accessToken: string
  refreshToken: string
  expiresInSec: number
}

let refreshInFlight: Promise<boolean> | null = null

/** 동시 호출은 한 번의 refresh로 합친다. 소켓 handshake 인증 실패 복구에도 쓴다. */
export async function tryRefreshAccessToken(): Promise<boolean> {
  if (refreshInFlight) return refreshInFlight
  const run = (async () => {
    const refreshToken = getRefreshToken()
    if (!refreshToken) return false
    try {
      const tokens = await httpRequest<RefreshedTokens>('/v1/auth/refresh', {
        method: 'POST',
        body: { refreshToken },
        skipAuth: true,
        retried: true,
      })
      if (!tokens.accessToken || !tokens.refreshToken) return false
      updateTokens(tokens)
      return true
    } catch {
      return false
    }
  })()
  refreshInFlight = run
  try {
    return await run
  } finally {
    if (refreshInFlight === run) refreshInFlight = null
  }
}

function getBaseUrl(): string {
  return import.meta.env.VITE_API_BASE_URL?.replace(/\/$/, '') ?? ''
}

interface NestErrorBody {
  code?: string
  error?: string
  message?: string | string[]
  statusCode?: number
}

function parseErrorBody(payload: NestErrorBody, status: number): ApiError {
  const details = Array.isArray(payload.message)
    ? payload.message
    : undefined
  const messageFromArray = details?.join(', ')
  const rawCode = payload.code ?? payload.error
  const message =
    (typeof payload.message === 'string' ? payload.message : undefined) ??
    messageFromArray ??
    rawCode ??
    `HTTP ${status}`
  const code = toApiErrorCode(rawCode)
  return new ApiError(code, message, status, details)
}

/** 거래 PIN 오류 — 세션은 유효. 401이어도 refresh/clearSession 하지 않는다. */
function isPinCredentialError(error: ApiError): boolean {
  return (
    error.code === API_ERROR_CODES.PIN_INCORRECT ||
    error.code === API_ERROR_CODES.PIN_LOCKED ||
    error.code === API_ERROR_CODES.INVALID_PIN
  )
}

export async function httpRequest<T>(path: string, options: HttpRequestOptions = {}): Promise<T> {
  const {
    method = 'GET',
    body,
    headers,
    signal,
    skipAuth = false,
    retried = false,
    timeoutMs = DEFAULT_REQUEST_TIMEOUT_MS,
  } = options
  const url = `${getBaseUrl()}${path.startsWith('/') ? path : `/${path}`}`

  const authHeaders: Record<string, string> = {}
  if (!skipAuth) {
    const token = getAccessToken()
    if (token) {
      authHeaders.Authorization = `Bearer ${token}`
    }
  }

  // 호출자 signal과 자체 타임아웃을 합친다. 어느 쪽이 끊었는지는 timedOut으로 구분한다.
  const controller = new AbortController()
  let timedOut = false
  const timer = setTimeout(() => {
    timedOut = true
    controller.abort()
  }, timeoutMs)
  const onCallerAbort = () => controller.abort()
  if (signal?.aborted) controller.abort()
  else signal?.addEventListener('abort', onCallerAbort, { once: true })

  // 파일 업로드(FormData)는 브라우저가 multipart 경계를 담은 Content-Type을 직접 붙인다.
  const isForm = typeof FormData !== 'undefined' && body instanceof FormData
  let response: Response
  try {
    response = await fetch(url, {
      method,
      signal: controller.signal,
      headers: {
        Accept: 'application/json',
        ...(body !== undefined && !isForm ? { 'Content-Type': 'application/json' } : {}),
        ...authHeaders,
        ...headers,
      },
      body: body === undefined ? undefined : isForm ? body : JSON.stringify(body),
    })
  } catch {
    if (timedOut) {
      throw new ApiError(API_ERROR_CODES.REQUEST_TIMEOUT, REQUEST_TIMEOUT_MESSAGE)
    }
    throw new ApiError(API_ERROR_CODES.NETWORK_ERROR, '네트워크 요청에 실패했어요')
  } finally {
    clearTimeout(timer)
    signal?.removeEventListener('abort', onCallerAbort)
  }

  if (!response.ok) {
    try {
      const payload = (await response.json()) as NestErrorBody
      const error = parseErrorBody(payload, response.status)
      // PIN 오류는 로그인 세션과 무관 — 로그아웃/토큰 갱신으로 몰지 않는다.
      if (isPinCredentialError(error)) {
        throw error
      }
      if (response.status === 401 && !skipAuth && !retried) {
        const refreshed = await tryRefreshAccessToken()
        if (refreshed) {
          return httpRequest<T>(path, { ...options, retried: true })
        }
        clearSession()
      } else if (
        error.code === API_ERROR_CODES.INVALID_REFRESH_TOKEN ||
        response.status === 401
      ) {
        clearSession()
      }
      throw error
    } catch (error) {
      if (error instanceof ApiError) throw error
      if (response.status === 401 && !skipAuth && !retried) {
        const refreshed = await tryRefreshAccessToken()
        if (refreshed) {
          return httpRequest<T>(path, { ...options, retried: true })
        }
      }
      if (response.status === 401) {
        clearSession()
      }
      throw new ApiError(API_ERROR_CODES.HTTP_ERROR, `HTTP ${response.status}`, response.status)
    }
  }

  if (response.status === 204) {
    return undefined as T
  }

  const text = await response.text()
  if (!text) {
    return undefined as T
  }

  return JSON.parse(text) as T
}

export function httpGet<T>(path: string, signal?: AbortSignal): Promise<T> {
  return httpRequest<T>(path, { method: 'GET', signal })
}

export function httpPost<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
  options?: { skipAuth?: boolean; headers?: Record<string, string> },
): Promise<T> {
  return httpRequest<T>(path, {
    method: 'POST',
    body,
    signal,
    skipAuth: options?.skipAuth,
    headers: options?.headers,
  })
}

/** multipart 업로드 — 필드 이름 `file` (Nest FileInterceptor('file')) */
export function httpPostFile<T>(path: string, file: File): Promise<T> {
  const form = new FormData()
  form.append('file', file)
  return httpRequest<T>(path, { method: 'POST', body: form, timeoutMs: 60_000 })
}

export function httpPatch<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
  options?: { skipAuth?: boolean },
): Promise<T> {
  return httpRequest<T>(path, {
    method: 'PATCH',
    body,
    signal,
    skipAuth: options?.skipAuth,
  })
}

export function httpDelete<T>(
  path: string,
  body?: unknown,
  signal?: AbortSignal,
): Promise<T> {
  return httpRequest<T>(path, { method: 'DELETE', body, signal })
}
