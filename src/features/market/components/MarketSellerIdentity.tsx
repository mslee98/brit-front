import type { ReactNode } from 'react'
import { Badge } from '@seed-design/react'

import { CounterpartyIdentity } from '../../../shared/ui/CounterpartyIdentity'
import { formatTradeTrustLine } from '../../../shared/utils/formatTradeTrust'
import { MARKET_BADGE_NEW, MARKET_BADGE_PREVIOUS } from '../copy'
import type { MarketSellerDto } from '../types'

interface MarketSellerIdentityProps {
  seller: MarketSellerDto
  /** 닉네임 줄 오른쪽 (상태 배지·chevron 등) */
  trailing?: ReactNode
  /** 신뢰 요약이 없을 때 대신 보여 줄 문구. 생략하면 줄을 비운다 */
  emptyStatsText?: string
  /** 신뢰 요약 아래 추가 내용 (금액 등) */
  children?: ReactNode
}

/** 거래소 판매자 정보 — 카드·요청 시트 공용 */
export function MarketSellerIdentity({
  seller,
  trailing,
  emptyStatsText,
  children,
}: MarketSellerIdentityProps) {
  const statsLine = formatTradeTrustLine(seller) ?? emptyStatsText

  const badges = (
    <>
      {seller.hasTradedBefore ? (
        <Badge tone="informative" variant="weak" size="medium">
          {MARKET_BADGE_PREVIOUS}
        </Badge>
      ) : null}
      {seller.isNewSeller ? (
        <Badge tone="brand" variant="weak" size="medium">
          {MARKET_BADGE_NEW}
        </Badge>
      ) : null}
    </>
  )

  return (
    <CounterpartyIdentity
      nickname={seller.nickname}
      badges={badges}
      trailing={trailing}
      trustLine={statsLine}
      avatarSize="36"
      variant="plain"
    >
      {children}
    </CounterpartyIdentity>
  )
}
