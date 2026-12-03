import { HStack } from '@seed-design/react'
import { Chip } from 'seed-design/ui/chip'

import { MotionChipButton } from '../../../shared/motion'
import {
  MARKET_AMOUNT_FILTER_ALL,
  MARKET_AMOUNT_FILTER_FROM_100K,
  MARKET_AMOUNT_FILTER_FROM_300K,
  MARKET_AMOUNT_FILTER_FROM_500K,
  MARKET_AMOUNT_FILTER_UNDER_100K,
} from '../copy'
import type { MarketAmountFilterId } from '../types'

interface MarketAmountFilterChipsProps {
  value: MarketAmountFilterId
  onChange: (id: MarketAmountFilterId) => void
}

const CHIPS: { id: MarketAmountFilterId; label: string }[] = [
  { id: 'all', label: MARKET_AMOUNT_FILTER_ALL },
  { id: 'under100k', label: MARKET_AMOUNT_FILTER_UNDER_100K },
  { id: 'from100k', label: MARKET_AMOUNT_FILTER_FROM_100K },
  { id: 'from300k', label: MARKET_AMOUNT_FILTER_FROM_300K },
  { id: 'from500k', label: MARKET_AMOUNT_FILTER_FROM_500K },
]

export function MarketAmountFilterChips({
  value,
  onChange,
}: MarketAmountFilterChipsProps) {
  return (
    <HStack
      gap="x2"
      width="full"
      overflowX="auto"
      role="tablist"
      aria-label="금액 필터"
      style={{ WebkitOverflowScrolling: 'touch' }}
    >
      {CHIPS.map((chip) => {
        const selected = value === chip.id
        return (
          <MotionChipButton
            key={chip.id}
            size="small"
            variant={selected ? 'solid' : 'outlineWeak'}
            aria-pressed={selected}
            onClick={() => onChange(chip.id)}
            style={{ flexShrink: 0 }}
          >
            <Chip.Label>{chip.label}</Chip.Label>
          </MotionChipButton>
        )
      })}
    </HStack>
  )
}
