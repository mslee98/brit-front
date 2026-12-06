/**
 * TradeSettingsActivity — 계좌·거래 PIN 설정.
 */
import type { ReactElement } from 'react'
import type { ActivityComponentType } from '@stackflow/react'
import {
  IconCardLine,
  IconChevronRightLine,
  IconLockLine,
  IconLockOpenedLine,
} from '@karrotmarket/react-monochrome-icon'
import { Icon, VStack } from '@seed-design/react'
import { List, ListButtonItem } from 'seed-design/ui/list'
import { ListHeader } from 'seed-design/ui/list-header'

import { ActivityScreenLayout } from '../../app/layouts/ActivityScreenLayout'
import { useTradeSettingsScreen } from '../../features/auth/hooks/useTradeSettingsScreen'

const rowIcon = (svg: ReactElement) => (
  <Icon svg={svg} size="x5" color="fg.neutralSubtle" />
)

function SettingsRow({
  title,
  detail,
  icon,
  onClick,
}: {
  title: string
  detail?: string
  icon: ReactElement
  onClick: () => void
}) {
  return (
    <ListButtonItem
      title={title}
      detail={detail}
      prefix={rowIcon(icon)}
      suffix={rowIcon(<IconChevronRightLine />)}
      onClick={onClick}
    />
  )
}

const TradeSettingsActivity: ActivityComponentType<'TradeSettings'> = () => {
  const screen = useTradeSettingsScreen()

  return (
    <ActivityScreenLayout title="거래 설정">
      <VStack
        px="spacingX.globalGutter"
        pt="x4"
        gap="x6"
        style={{ paddingBottom: 'var(--app-content-bottom-padding)' }}
      >
        <VStack gap="x2">
          <ListHeader as="h3" variant="mediumWeak">
            계좌
          </ListHeader>
          <List>
            <SettingsRow
              title="계좌 변경"
              detail="심사 후 반영돼요"
              icon={<IconCardLine />}
              onClick={screen.openChangeBankAccount}
            />
          </List>
        </VStack>

        <VStack gap="x2">
          <ListHeader as="h3" variant="mediumWeak">
            거래 PIN
          </ListHeader>
          <List>
            <SettingsRow
              title="거래 PIN 변경"
              detail="현재 PIN을 확인한 뒤 바꿔요"
              icon={<IconLockLine />}
              onClick={screen.openChangePin}
            />
            <SettingsRow
              title="거래 PIN을 잊었어요"
              detail="본인 확인 후 다시 만들어요"
              icon={<IconLockOpenedLine />}
              onClick={screen.openResetPin}
            />
          </List>
        </VStack>
      </VStack>
    </ActivityScreenLayout>
  )
}

export default TradeSettingsActivity
