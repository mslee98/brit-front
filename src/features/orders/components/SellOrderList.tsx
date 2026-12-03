/**
 * SellOrderList — 매칭 후보 판매글 리스트 (FE-B12).
 * 거래소 browse는 `MarketSellOrderList`를 쓴다.
 */
import { Text } from '@seed-design/react'
import { List } from 'seed-design/ui/list'

import { SellOrderRow, type SellOrderRowProps } from './SellOrderRow'

export interface SellOrderListItem
  extends Omit<SellOrderRowProps, 'onSelect' | 'animate' | 'disabled'> {
  id: string
}

interface SellOrderListProps {
  items: SellOrderListItem[]
  emptyMessage?: string
  animate?: boolean
  disabled?: boolean
  onSelect?: (id: string) => void
}

const DEFAULT_EMPTY = '아직 조건에 맞는 판매자가 없어요'

export function SellOrderList({
  items,
  emptyMessage = DEFAULT_EMPTY,
  animate = false,
  disabled,
  onSelect,
}: SellOrderListProps) {
  if (items.length === 0) {
    return (
      <Text textStyle="t4Regular" color="fg.neutralMuted" style={{ padding: '16px 0' }}>
        {emptyMessage}
      </Text>
    )
  }

  return (
    <List>
      {items.map((item) => (
        <SellOrderRow
          key={item.id}
          {...item}
          animate={animate}
          disabled={disabled}
          onSelect={onSelect ? () => onSelect(item.id) : undefined}
        />
      ))}
    </List>
  )
}
