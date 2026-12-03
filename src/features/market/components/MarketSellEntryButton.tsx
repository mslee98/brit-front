/**
 * MarketSellEntryButton — 거래소 browse와 분리된 「판매하기」진입.
 * (구 Buy/Sell 모드 칩: Sell이 목록 토글처럼 보이던 UX를 CTA로 교체 · FE-B2)
 */
import { IconMinusLine } from '@karrotmarket/react-monochrome-icon'
import { PrefixIcon } from '@seed-design/react'

import { BottomActionButton } from '../../../shared/ui/BottomActionButton'
import { MARKET_SELL_ENTRY_CTA } from '../copy'

interface MarketSellEntryButtonProps {
  onClick: () => void
}

export function MarketSellEntryButton({ onClick }: MarketSellEntryButtonProps) {
  return (
    <BottomActionButton
      size="large"
      variant="neutralOutline"
      onClick={onClick}
      aria-label={MARKET_SELL_ENTRY_CTA}
    >
      <PrefixIcon svg={<IconMinusLine />} />
      {MARKET_SELL_ENTRY_CTA}
    </BottomActionButton>
  )
}
