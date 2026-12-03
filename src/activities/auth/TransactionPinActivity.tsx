/**
 * TransactionPinActivity — 거래 PIN 변경·분실 재설정.
 * change: current → create → confirm
 * reset: verify → create → confirm
 */
import type { ActivityComponentType } from '@stackflow/react'
import { Text, VStack } from '@seed-design/react'
import { FieldButton } from 'seed-design/ui/field-button'
import { PinField } from 'seed-design/ui/pin-field'
import { TextField, TextFieldInput } from 'seed-design/ui/text-field'

import { ActivityScreenLayout } from '../../app/layouts/ActivityScreenLayout'
import { BirthDatePickerSheet } from '../../features/auth/components/BirthDatePickerSheet'
import { NumericKeypad } from '../../features/auth/components/NumericKeypad'
import { useTransactionPinScreen } from '../../features/auth/hooks/useTransactionPinScreen'
import { formatBirthDateDisplay } from '../../features/auth/utils/formatBirthDate'
import { TextLinkButton } from '../../shared/components/TextLinkButton'
import { BottomActionButton } from '../../shared/ui/BottomActionButton'

const TransactionPinActivity: ActivityComponentType<'TransactionPin'> = () => {
  const screen = useTransactionPinScreen()
  const title = screen.mode === 'reset' ? '거래 PIN 재설정' : '거래 PIN 변경'

  if (screen.mode === 'reset' && screen.step === 'verify') {
    return (
      <>
        <ActivityScreenLayout
          title={title}
          onBack={screen.handleBack}
          bottomCTABehavior="keyboardAdaptive"
          fixedBottom={
            <VStack gap="x3" width="full" align="center">
              <BottomActionButton
                size="large"
                variant="brandSolid"
                loading={screen.busy}
                disabled={screen.busy}
                onClick={() => void screen.handleVerifyNext()}
              >
                다음
              </BottomActionButton>
              <TextLinkButton tone="neutral" onClick={screen.handleContactSupport}>
                고객센터 문의하기
              </TextLinkButton>
            </VStack>
          }
        >
          <VStack px="spacingX.globalGutter" py="x4" gap="x6">
            <VStack gap="spacingY.betweenText">
              <Text textStyle="screenTitle" color="fg.neutral">
                {screen.copy.title}
              </Text>
              <Text textStyle="t3Regular" color="fg.neutralMuted">
                {screen.copy.description}
              </Text>
            </VStack>
            <TextField
              label="휴대폰 번호"
              value={screen.phoneDisplay}
              onValueChange={({ value }) => screen.setPhone(value)}
            >
              <TextFieldInput inputMode="numeric" placeholder="010-0000-0000" maxLength={13} />
            </TextField>
            <TextField
              label="등록 계좌 끝 4자리"
              value={screen.accountNumberLast4}
              onValueChange={({ value }) => screen.setAccountNumberLast4(value)}
            >
              <TextFieldInput inputMode="numeric" placeholder="1234" maxLength={4} />
            </TextField>
            <TextField
              label="이름"
              value={screen.name}
              onValueChange={({ value }) => screen.setName(value)}
            >
              <TextFieldInput placeholder="홍길동" />
            </TextField>
            <FieldButton
              label="생년월일"
              buttonProps={{
                'aria-label': '생년월일 선택',
                onClick: () => screen.setBirthDateSheetOpen(true),
              }}
            >
              {formatBirthDateDisplay(screen.birthDate) || '생년월일 선택'}
            </FieldButton>
          </VStack>
        </ActivityScreenLayout>

        <BirthDatePickerSheet
          open={screen.birthDateSheetOpen}
          value={screen.birthDate}
          onOpenChange={screen.setBirthDateSheetOpen}
          onSelect={screen.setBirthDate}
        />
      </>
    )
  }

  const onBack =
    screen.mode === 'change' && screen.step === 'current' ? undefined : screen.handleBack

  return (
    <ActivityScreenLayout title={title} onBack={onBack}>
      <VStack px="spacingX.globalGutter" py="x4" gap="x6" flexGrow>
        <VStack gap="spacingY.betweenText">
          <Text textStyle="screenTitle" color="fg.neutral">
            {screen.copy.title}
          </Text>
          <Text textStyle="t3Regular" color="fg.neutralMuted">
            {screen.copy.description}
          </Text>
        </VStack>
        <PinField length={screen.pinLength} value={screen.entry} aria-label="거래 PIN" />
        <VStack flexGrow justify="flex-end">
          <NumericKeypad
            onDigit={screen.handleDigit}
            onBackspace={screen.handleBackspace}
            disabled={screen.busy}
          />
        </VStack>
      </VStack>
    </ActivityScreenLayout>
  )
}

export default TransactionPinActivity
