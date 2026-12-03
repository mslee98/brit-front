import { IconExclamationmarkCircleLine } from '@karrotmarket/react-monochrome-icon'
import { Callout } from 'seed-design/ui/callout'

import { TRADE_PERMISSION_BLOCKED_MESSAGE } from '../../trade/hooks/useNewTradeBlocked'

type HomeTradePermissionCalloutProps = {
  onOpenSupport: () => void
}

/** `/auth/me` 거래 권한이 없을 때 퀵액션 위 안내 (FE-B8) */
export function HomeTradePermissionCallout({ onOpenSupport }: HomeTradePermissionCalloutProps) {
  return (
    <Callout
      tone="warning"
      prefixIcon={<IconExclamationmarkCircleLine />}
      description={TRADE_PERMISSION_BLOCKED_MESSAGE}
      linkProps={{ children: '고객센터', onClick: onOpenSupport }}
    />
  )
}
