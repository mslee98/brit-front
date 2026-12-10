import { isRequestTimeoutError } from '../../../shared/api/errors'

/** 응답이 늦을 때 — 실패가 아니라 확인 중. 화면은 서버 동기화로 곧 최신 상태가 된다. */
export const TRADE_ACTION_TIMEOUT_MESSAGE =
  '응답이 늦어 확인 중이에요. 잠시 후 거래 상태가 자동으로 바뀌지 않으면 다시 확인해 주세요.'

export function releaseOverlayFocus() {
  if (typeof document === 'undefined') return
  const active = document.activeElement
  if (active instanceof HTMLElement) {
    active.blur()
  }
}

export function getReportPaymentErrorMessage(error: unknown): string {
  if (isRequestTimeoutError(error)) {
    return TRADE_ACTION_TIMEOUT_MESSAGE
  }
  if (error instanceof Error) {
    if (error.message === 'TRADE_STATE_CONFLICT') {
      return '거래 상태가 바뀌었어요. 다시 시도해 주세요.'
    }
    if (error.message === 'TRADE_NOT_FOUND') {
      return '거래를 찾을 수 없어요.'
    }
  }
  return '요청을 처리하지 못했어요.'
}

/** 타임아웃은 실패가 아니므로 빨간 스낵바 대신 기본 톤으로 보여 준다. */
export function getTradeActionErrorVariant(error: unknown): 'critical' | 'default' {
  return isRequestTimeoutError(error) ? 'default' : 'critical'
}

export function logReportPaymentDev(
  phase: 'start' | 'success' | 'error',
  tradeId: string,
  extra?: Record<string, unknown>,
) {
  if (!import.meta.env.DEV) return

  const label = `[reportPayment:${phase}]`
  if (phase === 'error') {
    console.error(label, { tradeId, ...extra })
    return
  }
  console.info(label, { tradeId, ...extra })
}

/** 다이얼로그 unmount 후 시트·스낵바 순서 맞추기 */
export function waitOverlayTick(): Promise<void> {
  return new Promise((resolve) => {
    requestAnimationFrame(() => {
      requestAnimationFrame(() => resolve())
    })
  })
}
