/**
 * CounterpartyIdentity — 상대 아바타·닉네임·신뢰 줄 공통 조각 (FE-B13).
 * UserSummary / MarketSellerIdentity가 레이아웃만 감싼다.
 */
import type { ReactNode } from 'react'
import { Box, HStack, Text, VStack } from '@seed-design/react'
import { Avatar } from 'seed-design/ui/avatar'
import { IdentityPlaceholder } from 'seed-design/ui/identity-placeholder'

export type CounterpartyAvatarSize = '36' | '42'

export interface CounterpartyIdentityProps {
  nickname: string
  /** 닉네임 옆 배지 등 */
  badges?: ReactNode
  /** 닉네임 줄 오른쪽 (상태 배지·chevron) */
  trailing?: ReactNode
  trustLine?: string | null
  avatarSize?: CounterpartyAvatarSize
  /** 금액 등 신뢰 줄 아래 추가 */
  children?: ReactNode
  /** card: 패딩·배경 있는 거래 화면용 */
  variant?: 'plain' | 'card'
}

export function CounterpartyIdentity({
  nickname,
  badges,
  trailing,
  trustLine,
  avatarSize = '36',
  children,
  variant = 'plain',
}: CounterpartyIdentityProps) {
  const body = (
    <HStack
      gap="x3"
      align={children ? 'flex-start' : 'center'}
      width="full"
      {...(variant === 'card'
        ? { p: 'x4' as const, borderRadius: 'r3' as const, bg: 'bg.neutralWeak' as const }
        : {})}
    >
      <Box flexShrink={0} pt={children ? 'x0_5' : undefined}>
        <Avatar size={avatarSize} fallback={<IdentityPlaceholder />} />
      </Box>
      <VStack gap={children ? 'x2' : 'x0_5'} align="flex-start" flexGrow minWidth="0">
        <VStack gap="x0_5" align="flex-start" width="full">
          <HStack justify="space-between" align="center" width="full" gap="x2">
            <HStack gap="x2" align="center" flexWrap="wrap" minWidth="0">
              <Text textStyle="t5Bold" color="fg.neutral">
                {nickname}
              </Text>
              {badges}
            </HStack>
            {trailing}
          </HStack>
          {trustLine ? (
            <Text textStyle="t3Regular" color="fg.neutralMuted">
              {trustLine}
            </Text>
          ) : null}
        </VStack>
        {children}
      </VStack>
    </HStack>
  )

  return body
}
