/**
 * market.api — 거래소 조회 (summary · 공개 매도 목록).
 * Matching candidates와 합치지 않는다.
 */
import { httpGet } from '../../../shared/api/httpClient'
import { shouldUseHttpApi } from '../../../shared/api/apiMode'
import type {
  MarketSellerDto,
  MarketSellOrderItemDto,
  MarketSellOrderListDto,
  MarketSummaryDto,
} from '../types'

export function shouldUseMarketHttpApi(): boolean {
  return shouldUseHttpApi()
}

const MOCK_SEED_AMOUNTS = [
  270_000, 520_000, 180_000, 350_000, 130_000, 80_000, 95_000, 420_000, 610_000,
  55_000, 220_000, 310_000, 480_000, 75_000, 150_000, 200_000, 250_000, 300_000,
  400_000, 450_000, 500_000, 550_000, 90_000, 110_000, 160_000, 190_000, 240_000,
  280_000, 330_000, 370_000, 410_000, 470_000, 530_000, 580_000, 60_000,
] as const

const MOCK_NICKS = ['테**', '김**', '이**', '박**', '최**', '정**', '한**'] as const

const MOCK_ITEMS: MarketSellOrderItemDto[] = MOCK_SEED_AMOUNTS.map((amount, index) => {
  const completed = 3 + ((index * 17) % 210)
  return {
    sellOrderId: `mock-sell-${index + 1}`,
    seller: {
      nickname: MOCK_NICKS[index % MOCK_NICKS.length],
      completedTradeCount: completed,
      completionRatePct: 90 + (index % 10),
      disputeCount: index % 5 === 0 ? 1 : 0,
      isNewSeller: completed < 20,
      hasTradedBefore: index % 3 === 0,
    },
    remainingCoinAmount: String(amount),
    minimumTradeAmount: String(Math.min(50_000, amount)),
    createdAt: new Date(Date.UTC(2026, 10, 1 + (index % 28), 8 + (index % 12))).toISOString(),
  }
})

const MOCK_SUMMARY: MarketSummaryDto = {
  availableSellOrderCount: MOCK_ITEMS.length,
  availableCoinAmount: String(
    MOCK_ITEMS.reduce((sum, item) => sum + Number(item.remainingCoinAmount), 0),
  ),
}

function listMockSellOrders(input: {
  page?: number
  size?: number
  minAmount?: number
  maxAmount?: number
}): MarketSellOrderListDto {
  const page = input.page ?? 1
  const size = input.size ?? 20
  const filtered = MOCK_ITEMS.filter((item) => {
    const amount = Number(item.remainingCoinAmount)
    if (input.minAmount != null && amount < input.minAmount) return false
    if (input.maxAmount != null && amount > input.maxAmount) return false
    return true
  })
  const totalItems = filtered.length
  const totalPages = Math.max(1, Math.ceil(totalItems / size))
  const start = (page - 1) * size
  return {
    items: filtered.slice(start, start + size),
    pagination: { page, size, totalItems, totalPages },
  }
}

function normalizeItem(raw: MarketSellOrderItemDto): MarketSellOrderItemDto {
  return {
    ...raw,
    createdAt:
      typeof raw.createdAt === 'string'
        ? raw.createdAt
        : new Date(raw.createdAt).toISOString(),
    seller: {
      nickname: raw.seller.nickname,
      completedTradeCount: raw.seller.completedTradeCount,
      completionRatePct: raw.seller.completionRatePct,
      disputeCount: raw.seller.disputeCount,
      isNewSeller: raw.seller.isNewSeller,
      hasTradedBefore: raw.seller.hasTradedBefore,
    },
  }
}

export async function getMarketSummary(
  signal?: AbortSignal,
): Promise<MarketSummaryDto> {
  if (!shouldUseMarketHttpApi()) return MOCK_SUMMARY
  return httpGet<MarketSummaryDto>('/v1/market/summary', signal)
}

/** 거래소 카드에 보이는 내 판매자 정보 (인증 필요). 데모 모드는 null */
export async function getMySellerProfile(
  signal?: AbortSignal,
): Promise<MarketSellerDto | null> {
  if (!shouldUseMarketHttpApi()) return null
  return httpGet<MarketSellerDto>('/v1/market/sellers/me', signal)
}

export async function listMarketSellOrders(
  input: {
    page?: number
    size?: number
    minAmount?: number
    maxAmount?: number
    signal?: AbortSignal
  } = {},
): Promise<MarketSellOrderListDto> {
  if (!shouldUseMarketHttpApi()) {
    return listMockSellOrders(input)
  }

  const params = new URLSearchParams()
  if (input.page != null) params.set('page', String(input.page))
  if (input.size != null) params.set('size', String(input.size))
  if (input.minAmount != null) params.set('minAmount', String(input.minAmount))
  if (input.maxAmount != null) params.set('maxAmount', String(input.maxAmount))
  const query = params.toString()
  const data = await httpGet<MarketSellOrderListDto>(
    `/v1/market/sell-orders${query ? `?${query}` : ''}`,
    input.signal,
  )
  return {
    ...data,
    items: data.items.map(normalizeItem),
  }
}
