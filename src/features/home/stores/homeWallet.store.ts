import type { TradeSide } from '../../trade/types'

export interface HomeWallet {
  /** 전체 = availableCoin + escrowCoin */
  coinBalance: number
  estimatedKrwValue: number
  /** 사용 가능 = sellable + nonSellable (잠금 제외) */
  availableCoin: number
  /** 판매 가능 (P2P 판매 한도) */
  sellableCoin: number
  /** 거래 중(잠금) */
  escrowCoin: number
}

export interface PendingBalanceReplay {
  from: number
  to: number
}

const EMPTY_WALLET: HomeWallet = {
  coinBalance: 0,
  estimatedKrwValue: 0,
  availableCoin: 0,
  sellableCoin: 0,
  escrowCoin: 0,
}

type Listener = () => void

let wallet: HomeWallet = { ...EMPTY_WALLET }
let pendingBalanceReplay: PendingBalanceReplay | null = null
const listeners = new Set<Listener>()

function notify() {
  listeners.forEach((listener) => listener())
}

function syncTotals() {
  const coinBalance = wallet.availableCoin + wallet.escrowCoin
  wallet = {
    ...wallet,
    coinBalance,
    estimatedKrwValue: coinBalance,
  }
}

export function getHomeWallet(): HomeWallet {
  return wallet
}

export function subscribeHomeWallet(listener: Listener): () => void {
  listeners.add(listener)
  return () => listeners.delete(listener)
}

/** Home 재진입 시 breeze replay용. consume 후 null이 됩니다. */
export function consumePendingBalanceReplay(): PendingBalanceReplay | null {
  const pending = pendingBalanceReplay
  pendingBalanceReplay = null
  return pending
}

export function setPendingBalanceReplay(replay: PendingBalanceReplay | null) {
  pendingBalanceReplay = replay
}

/** mock 세션 전용 — HTTP API 없을 때만 사용 */
export function applyCompletedTrade(input: { side: TradeSide; coinAmount: number }) {
  const from = wallet.coinBalance
  const delta = input.side === 'BUY' ? input.coinAmount : -input.coinAmount
  const nextAvailable = Math.max(0, wallet.availableCoin + delta)
  const nextSellable =
    input.side === 'BUY'
      ? wallet.sellableCoin + input.coinAmount
      : Math.max(0, wallet.sellableCoin - input.coinAmount)
  wallet = {
    ...wallet,
    availableCoin: nextAvailable,
    sellableCoin: Math.min(nextSellable, nextAvailable),
  }
  syncTotals()
  const to = wallet.coinBalance
  if (from !== to) {
    pendingBalanceReplay = { from, to }
  }
  notify()
}

export function resetHomeWallet() {
  wallet = { ...EMPTY_WALLET }
  pendingBalanceReplay = null
  notify()
}

/** Nest GET /coins/wallet → 홈 지갑 스토어 동기화 */
export function setHomeWalletFromApi(input: {
  totalBalance: string
  availableBalance: string
  lockedBalance: string
  sellableBalance: string
}) {
  const total = Number(input.totalBalance)
  const available = Number(input.availableBalance)
  const locked = Number(input.lockedBalance)
  const sellable = Number(input.sellableBalance)
  if (
    !Number.isFinite(total) ||
    !Number.isFinite(available) ||
    !Number.isFinite(locked) ||
    !Number.isFinite(sellable)
  ) {
    return
  }
  wallet = {
    availableCoin: available,
    sellableCoin: sellable,
    escrowCoin: locked,
    coinBalance: total,
    estimatedKrwValue: total,
  }
  notify()
}
