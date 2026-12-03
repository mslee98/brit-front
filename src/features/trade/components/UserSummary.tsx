/**
 * UserSummary — 거래 상대 신뢰 요약 (카드형 CounterpartyIdentity).
 */
import { CounterpartyIdentity } from '../../../shared/ui/CounterpartyIdentity'
import {
  formatTradeTrustLine,
  TRADE_TRUST_EMPTY,
} from '../../../shared/utils/formatTradeTrust'

export interface UserSummaryProps {
  nicknameMasked: string
  /** detail이 없을 때만 사용 */
  completedTradeCount?: number
  completionRate?: number | null
  /** 지정 시 거래수·완료율 줄 대신 표시 */
  detail?: string
}

export function UserSummary({
  nicknameMasked,
  completedTradeCount,
  completionRate,
  detail,
}: UserSummaryProps) {
  const displayName = nicknameMasked.endsWith('님')
    ? nicknameMasked
    : `${nicknameMasked}님`

  const trustLine =
    detail ??
    (completedTradeCount != null
      ? (formatTradeTrustLine({ completedTradeCount, completionRatePct: completionRate }) ??
        TRADE_TRUST_EMPTY)
      : null)

  return (
    <CounterpartyIdentity
      nickname={displayName}
      trustLine={trustLine}
      avatarSize="42"
      variant="card"
    />
  )
}
