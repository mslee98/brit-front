import type { MarketAmountFilterId } from '../types'

export type MarketAmountRange = {
  minAmount?: number
  maxAmount?: number
}

export const MARKET_PAGE_SIZE = 20

export function amountFilterToRange(id: MarketAmountFilterId): MarketAmountRange {
  switch (id) {
    case 'under100k':
      return { maxAmount: 100_000 }
    case 'from100k':
      return { minAmount: 100_000, maxAmount: 299_999 }
    case 'from300k':
      return { minAmount: 300_000, maxAmount: 499_999 }
    case 'from500k':
      return { minAmount: 500_000 }
    case 'all':
    default:
      return {}
  }
}
