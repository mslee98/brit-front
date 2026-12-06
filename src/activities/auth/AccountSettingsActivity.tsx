/**
 * AccountSettingsActivity — 설정 허브 (주제 진입 + 로그아웃).
 */
import type { ReactElement, ReactNode } from 'react'
import type { ActivityComponentType } from '@stackflow/react'
import {
  IconBellLine,
  IconCardLine,
  IconChevronRightLine,
  IconKeyholeShieldLine,
  IconMobileLine,
  IconPerson2Line,
} from '@karrotmarket/react-monochrome-icon'
import { Icon, VStack } from '@seed-design/react'
import { Avatar } from 'seed-design/ui/avatar'
import { IdentityPlaceholder } from 'seed-design/ui/identity-placeholder'
import { List, ListButtonItem, ListItem } from 'seed-design/ui/list'
import { ListHeader } from 'seed-design/ui/list-header'

import { ActivityScreenLayout } from '../../app/layouts/ActivityScreenLayout'
import { useAccountSettingsScreen } from '../../features/auth/hooks/useAccountSettingsScreen'
import { PARTNER_LINKS_SETTINGS_DETAIL } from '../../features/partners/copy'

const rowIcon = (svg: ReactElement) => (
  <Icon svg={svg} size="x5" color="fg.neutralSubtle" />
)

function rowChevron() {
  return rowIcon(<IconChevronRightLine />)
}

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
      suffix={rowChevron()}
      onClick={onClick}
    />
  )
}

function profileDetail(loginId: string, verificationLabel: string): ReactNode {
  const parts = [loginId ? `아이디 ${loginId}` : '', verificationLabel].filter(Boolean)
  return parts.length > 0 ? parts.join(' · ') : undefined
}

const AccountSettingsActivity: ActivityComponentType<'AccountSettings'> = () => {
  const screen = useAccountSettingsScreen()
  const profileTitle = screen.loading ? '불러오는 중이에요' : screen.nickname || '내 정보'

  return (
    <ActivityScreenLayout title="설정">
      <VStack
        px="spacingX.globalGutter"
        pt="x4"
        gap="x6"
        style={{ paddingBottom: 'var(--app-content-bottom-padding)' }}
      >
        <List>
          <ListItem
            title={profileTitle}
            detail={
              screen.loading
                ? undefined
                : profileDetail(screen.loginId, screen.verificationLabel)
            }
            prefix={<Avatar size="48" fallback={<IdentityPlaceholder />} />}
          />
        </List>

        <VStack gap="x2">
          <ListHeader as="h3" variant="mediumWeak">
            계정 · 보안
          </ListHeader>
          <List>
            <SettingsRow
              title="로그인 및 보안"
              detail="비밀번호 · 패스키 · 로그인 기기"
              icon={<IconKeyholeShieldLine />}
              onClick={screen.openSecuritySettings}
            />
            <SettingsRow
              title="알림"
              detail="푸시·알림 수신 설정"
              icon={<IconBellLine />}
              onClick={screen.openNotificationSettings}
            />
          </List>
        </VStack>

        <VStack gap="x2">
          <ListHeader as="h3" variant="mediumWeak">
            거래
          </ListHeader>
          <List>
            <SettingsRow
              title="거래 설정"
              detail="계좌 · 거래 PIN"
              icon={<IconCardLine />}
              onClick={screen.openTradeSettings}
            />
            <SettingsRow
              title="연결된 업체"
              detail={PARTNER_LINKS_SETTINGS_DETAIL}
              icon={<IconPerson2Line />}
              onClick={screen.openPartnerLinks}
            />
          </List>
        </VStack>

        <VStack gap="x2">
          <ListHeader as="h3" variant="mediumWeak">
            세션
          </ListHeader>
          <List>
            <SettingsRow
              title="이 기기에서 로그아웃"
              detail="지금 보고 있는 기기만 로그아웃해요"
              icon={<IconMobileLine />}
              onClick={() => void screen.handleLogoutThisDevice()}
            />
            <SettingsRow
              title="모든 기기에서 로그아웃"
              detail="다른 기기·탭에 남아 있는 로그인도 끊어요"
              icon={<IconPerson2Line />}
              onClick={() => void screen.handleLogoutAllDevices()}
            />
          </List>
        </VStack>
      </VStack>
    </ActivityScreenLayout>
  )
}

export default AccountSettingsActivity
