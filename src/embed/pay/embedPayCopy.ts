import type { EmbedPaymentIntent } from './embedPay.api'

export function isRedeemIntent(intent: EmbedPaymentIntent): boolean {
  return intent.exchangeType === 'REDEEM'
}

export function loadingLabel(intent: EmbedPaymentIntent | null): string {
  if (intent && isRedeemIntent(intent)) {
    return '환전 요청을 확인하고 있어요…'
  }
  return '충전 요청을 확인하고 있어요…'
}

export function completedTitle(intent: EmbedPaymentIntent): string {
  return isRedeemIntent(intent) ? '환전했어요' : '충전했어요'
}

export function completedMessage(intent: EmbedPaymentIntent): string {
  if (isRedeemIntent(intent)) {
    return `${intent.partnerName} 포인트를 Brit로 전환했어요.`
  }
  return `${intent.partnerName} 포인트로 전환했어요.`
}

export function failedFallback(intent: EmbedPaymentIntent): string {
  return isRedeemIntent(intent)
    ? '환전에 실패했어요.'
    : '충전에 실패했어요.'
}

export function pinSubtitleRedeem(): string {
  return '환전을 승인하려면 거래 PIN을 입력해 주세요.'
}

export function pendingReviewSubtitle(intent: EmbedPaymentIntent): string {
  if (isRedeemIntent(intent)) {
    return `창을 닫아도 환전 처리는 이어지고, 결과는 ${intent.partnerName}·BRIT에서 확인할 수 있어요. Brit MS는 최종 완료 후 지급돼요.`
  }
  return `잔액은 잠긴 상태예요. 창을 닫아도 처리는 이어지고, 결과는 ${intent.partnerName}·BRIT에서 확인할 수 있어요.`
}
