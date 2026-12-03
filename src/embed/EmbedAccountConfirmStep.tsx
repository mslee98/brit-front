import { Text, VStack } from '@seed-design/react'
import { ActionButton } from 'seed-design/ui/action-button'

import { EmbedAccountSwitchLink } from './EmbedAccountSwitchLink'
import { EmbedShell } from './EmbedShell'

type EmbedAccountConfirmStepProps = {
  /** 표시용 계정 라벨 (닉네임 또는 로그인 ID) */
  accountLabel: string
  loginId?: string | null
  subtitle: string
  continueLabel?: string
  onContinue: () => void
  onConfirmSwitch: () => void
  onClose: () => void
}

/**
 * Embed 진행 전 계정 확인 UI (B13).
 * 로그인·기존 세션 모두 `useEmbedAccountConfirmation`이 한 번 통과시킨 뒤에만 claim/load.
 */
export function EmbedAccountConfirmStep({
  accountLabel,
  loginId,
  subtitle,
  continueLabel = '이 계정으로 계속',
  onContinue,
  onConfirmSwitch,
  onClose,
}: EmbedAccountConfirmStepProps) {
  const showLoginId =
    loginId != null && loginId.length > 0 && loginId !== accountLabel

  return (
    <EmbedShell
      onClose={onClose}
      stickyFooter
      footer={
        <>
          <ActionButton
            type="button"
            size="large"
            variant="brandSolid"
            onClick={onContinue}
          >
            {continueLabel}
          </ActionButton>
          <EmbedAccountSwitchLink onConfirmSwitch={onConfirmSwitch} />
        </>
      }
    >
      <div className="embed-hero">
        <h1 className="embed-hero__title">계정 확인</h1>
        <p className="embed-hero__subtitle">{subtitle}</p>
      </div>

      <VStack gap="x2" width="full" align="center" style={{ marginTop: 8 }}>
        <Text textStyle="t6Bold" color="fg.neutral" align="center">
          {accountLabel}
        </Text>
        {showLoginId ? (
          <Text textStyle="t3Regular" color="fg.neutralMuted" align="center">
            {loginId}
          </Text>
        ) : null}
      </VStack>
    </EmbedShell>
  )
}
