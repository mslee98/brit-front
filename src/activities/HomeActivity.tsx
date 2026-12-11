/**
 * HomeActivity
 *
 * 책임: 홈 대시보드 JSX 조립 (월렛·퀵액션·거래 리스트)
 * 비책임: 금액 입력 (→ TradeCompose), 매칭·결제 UI (→ Trade)
 *
 * @see docs/stackflow/README.md
 * @see docs/domains/trade.md
 */
import type { ActivityComponentType } from '@stackflow/react'
import { VStack } from '@seed-design/react'
import { AppScreen, AppScreenContent } from 'seed-design/ui/app-screen'

import { ScreenLayout } from '../app/layouts/ScreenLayout'
import { HomeBalanceCard } from '../features/home/components/HomeBalanceCard'
import { HomeHeader } from '../features/home/components/HomeHeader'
import { HomeQuickActions } from '../features/home/components/HomeQuickActions'
import { HomeSafetyBanner } from '../features/home/components/HomeSafetyBanner'
import { HomeTradeLists } from '../features/home/components/HomeTradeLists'
import { HomeTradePermissionCallout } from '../features/home/components/HomeTradePermissionCallout'
import { HOME_COMPACT } from '../features/home/constants/homeCompact'
import { useHomeScreen } from '../features/home/hooks/useHomeScreen'
import { HomeInstallBanner } from '../features/pwa/components/HomeInstallBanner'

const HomeActivity: ActivityComponentType<'Home'> = () => {
  const screen = useHomeScreen()
  const { wallet } = screen.viewModel

  return (
    <>
      {screen.authRequiredDialog}
      <AppScreen className="flex min-h-0 flex-1 flex-col">
        <HomeHeader
          unreadNotificationCount={screen.viewModel.unreadNotificationCount}
        />
        <ScreenLayout background="default">
          <div className="flex min-h-0 flex-1 flex-col overflow-hidden">
            <AppScreenContent
              className="min-h-0 flex-1 overflow-y-auto"
              ptr
              onPtrReady={() => {}}
              onPtrRefresh={screen.handlePtrRefresh}
            >
              <VStack gap="x0" style={{ paddingBottom: 'var(--home-body-bottom-padding)' }}>
                <HomeInstallBanner />
                <VStack px="spacingX.globalGutter" gap="x0" pt={HOME_COMPACT.layout.headerBottomPb}>
                  <VStack gap={HOME_COMPACT.layout.balanceToPrimaryGap}>
                    <HomeBalanceCard
                      coinBalance={wallet.coinBalance}
                      sellableCoin={wallet.sellableCoin}
                      escrowCoin={wallet.escrowCoin}
                      startCoinBalance={screen.balanceStartCoin}
                      replayKey={screen.balanceReplayKey}
                      balanceAnimated={screen.balanceReplayKey > 0}
                    />
                    {screen.isTradePermissionBlocked && (
                      <HomeTradePermissionCallout onOpenSupport={screen.openSupport} />
                    )}
                    <HomeQuickActions
                      disabledTrade={screen.isNewTradeBlocked}
                      onAction={screen.handleQuickAction}
                    />
                  </VStack>
                  <VStack pt={HOME_COMPACT.layout.quickToSectionPt}>
                    <HomeTradeLists
                      attentionItems={screen.attentionItems}
                      inProgressItems={screen.inProgressItems}
                      supportItems={screen.supportItems}
                      onItemClick={screen.handleTradeListItemClick}
                    />
                  </VStack>
                  <VStack pt={HOME_COMPACT.layout.sectionGap}>
                    <HomeSafetyBanner />
                  </VStack>
                </VStack>
              </VStack>
            </AppScreenContent>
          </div>
        </ScreenLayout>
      </AppScreen>
    </>
  )
}

export default HomeActivity
