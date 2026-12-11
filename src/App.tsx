import { useEffect, useSyncExternalStore } from 'react'
import { SnackbarProvider } from 'seed-design/ui/snackbar'

import { AppShell } from './app/layouts/AppShell'
import { DesktopSidePanel } from './app/layouts/DesktopSidePanel'
import { GlobalBottomNavigation } from './app/layouts/GlobalBottomNavigation'
import { LayoutProvider } from './app/layouts/LayoutContext'
import { MobileFrame } from './app/layouts/MobileFrame'
import { KeyboardInsetProvider } from './app/providers/KeyboardInsetProvider'
import { NotificationBootstrap } from './features/notifications/components/NotificationBootstrap'
import { DeviceContextDevFab } from './features/pwa/components/DeviceContextDevFab'
import { useTradePushNavigation } from './features/pwa/hooks/useTradePushNavigation'
import { DeviceContextProvider } from './features/pwa/providers/DeviceContextProvider'
import { GlobalActiveTradeBanner } from './features/trade/components/GlobalActiveTradeBanner'
import { SupportContactSheetHost } from './features/support/SupportContactSheetHost'
import { GlobalSheetHost } from './features/trade/components/GlobalSheetHost'
import { RealtimeBootstrap } from './features/trade/realtime/RealtimeBootstrap'
import { detectTheme } from './shared/utils/detectTheme'
import { Stack, actions } from './stackflow/stackflow'
import {
  getLiveActivities,
  getLiveActivitiesEpoch,
  subscribeLiveActivities,
} from './stackflow/plugins/stackSnapshotPlugin'
import { navigateToRootLogin } from './stackflow/navigateToRootLogin'
import { useAuthNextAction, useAuthStatus } from './features/auth/stores/authSession.store'

/** URL 직접 진입·세션 만료·로그아웃 후 스택 잔존 시 게스트에게 열리면 안 되는 화면 */
const AUTH_REQUIRED_ACTIVITIES = new Set([
  'My',
  'Transactions',
  'AccountSettings',
  'TradeSettings',
  'ChangePassword',
  'ChangeBankAccount',
  'TransactionPin',
  'SecuritySettings',
  'NotificationSettings',
  'NotificationCenter',
  'PartnerLinks',
  'PartnerLinkApprove',
  'RegistrationStatus',
])

function TradePushNavigation() {
  useTradePushNavigation()
  return null
}

function AuthEntryNavigation() {
  const authStatus = useAuthStatus()
  const nextAction = useAuthNextAction()
  // 게스트가 제스처/뒤로로 AUTH 화면에 다시 올라오면 재정리
  const liveEpoch = useSyncExternalStore(
    subscribeLiveActivities,
    getLiveActivitiesEpoch,
    () => 0,
  )

  useEffect(() => {
    const live = getLiveActivities()
    const top = live[live.length - 1]

    if (authStatus === 'authenticated') {
      // 이미 RegistrationStatus면 다시 replace하지 않는다. replace가 스택 epoch를 바꿔
      // 이 effect를 또 부르므로, 조건 없이 replace하면 무한 루프가 된다.
      if (nextAction === 'NONE' || top?.name === 'RegistrationStatus') return
      actions.replace(
        'RegistrationStatus',
        { mode: nextAction === 'ACTION_REQUIRED' ? 'resubmit' : 'wait' },
        { animate: false },
      )
      return
    }

    // guest: 인증 필요 화면이면 Login으로 정리 (deep link / 세션 만료 / 스택 잔존)
    if (top && AUTH_REQUIRED_ACTIVITIES.has(top.name)) {
      navigateToRootLogin(live.length, { animate: false })
    }
  }, [authStatus, nextAction, liveEpoch])

  return null
}

export default function App() {
  return (
    <SnackbarProvider>
      <KeyboardInsetProvider>
        <DeviceContextProvider>
          <NotificationBootstrap />
          <RealtimeBootstrap />
          <div className="ios-pwa-top-blur-guard" aria-hidden="true" />
          <AppShell sidePanel={<DesktopSidePanel />}>
            <LayoutProvider>
              <TradePushNavigation />
              <AuthEntryNavigation />
              <MobileFrame>
                <div className="flex min-h-0 flex-1 flex-col">
                  <GlobalActiveTradeBanner />
                  <Stack initialContext={{ theme: detectTheme() }} />
                </div>
                <GlobalBottomNavigation />
                <DeviceContextDevFab />
                <div id="app-frame-portal" />
                <GlobalSheetHost />
                <SupportContactSheetHost />
              </MobileFrame>
            </LayoutProvider>
          </AppShell>
        </DeviceContextProvider>
      </KeyboardInsetProvider>
    </SnackbarProvider>
  )
}

