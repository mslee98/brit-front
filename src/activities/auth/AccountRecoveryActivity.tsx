/**
 * AccountRecoveryActivity — 비밀번호 재설정
 * phone → verify → pin → password → done (아이디 찾기와 동일 신원 + 거래 PIN)
 */
import type { ActivityComponentType } from '@stackflow/react'
import { Text, VStack } from '@seed-design/react'
import { FieldButton } from 'seed-design/ui/field-button'
import { PinField } from 'seed-design/ui/pin-field'
import { TextField, TextFieldInput } from 'seed-design/ui/text-field'
import { PageBanner } from 'seed-design/ui/page-banner'

import { ActivityScreenLayout } from '../../app/layouts/ActivityScreenLayout'
import { BirthDatePickerSheet } from '../../features/auth/components/BirthDatePickerSheet'
import { NumericKeypad } from '../../features/auth/components/NumericKeypad'
import { useAccountRecoveryScreen } from '../../features/auth/hooks/useAccountRecoveryScreen'
import { formatBirthDateDisplay } from '../../features/auth/utils/formatBirthDate'
import { TextLinkButton } from '../../shared/components/TextLinkButton'
import { BottomActionButton } from '../../shared/ui/BottomActionButton'

const AccountRecoveryActivity: ActivityComponentType<'AccountRecovery'> = () => {
  const screen = useAccountRecoveryScreen()

  if (screen.step === 'done') {
    return (
      <ActivityScreenLayout
        title="비밀번호 재설정"
        showAppBar={false}
        appScreenProps={{ preventSwipeBack: true }}
        bottomCTABehavior="fixed"
        fixedBottom={
          <BottomActionButton size="large" variant="brandSolid" onClick={screen.goLogin}>
            로그인하기
          </BottomActionButton>
        }
      >
        <VStack px="spacingX.globalGutter" py="x8" gap="x6" flexGrow justify="center">
          <Text textStyle="screenTitle" color="fg.neutral">
            비밀번호를 바꿨어요
          </Text>
          <Text textStyle="t3Regular" color="fg.neutralMuted">
            보안을 위해 일정 시간 동안 계좌 변경·고액 거래·환전·거래 비밀번호 변경이 제한돼요.
          </Text>
          {screen.lockedUntil && (
            <PageBanner
              tone="warning"
              variant="weak"
              description={`제한 해제: ${new Date(screen.lockedUntil).toLocaleString('ko-KR')}`}
            />
          )}
        </VStack>
      </ActivityScreenLayout>
    )
  }

  if (screen.step === 'password') {
    return (
      <ActivityScreenLayout
        title="비밀번호 재설정"
        onBack={screen.handleStepBack}
        bottomCTABehavior="keyboardAdaptive"
        fixedBottom={
          <BottomActionButton
            size="large"
            variant="brandSolid"
            loading={screen.isSubmitting}
            onClick={() => void screen.handleSubmitPassword()}
          >
            비밀번호 바꾸기
          </BottomActionButton>
        }
      >
        <VStack px="spacingX.globalGutter" py="x4" gap="x6">
          <Text textStyle="screenTitle" color="fg.neutral">
            새 로그인 비밀번호
          </Text>
          <TextField
            label="새 비밀번호"
            value={screen.newPassword}
            onValueChange={({ value }) => screen.setNewPassword(value)}
          >
            <TextFieldInput type="password" autoComplete="new-password" />
          </TextField>
          <TextField
            label="비밀번호 확인"
            value={screen.passwordConfirm}
            onValueChange={({ value }) => screen.setPasswordConfirm(value)}
          >
            <TextFieldInput type="password" autoComplete="new-password" />
          </TextField>
        </VStack>
      </ActivityScreenLayout>
    )
  }

  if (screen.step === 'pin') {
    return (
      <ActivityScreenLayout
        title="비밀번호 재설정"
        onBack={screen.handleStepBack}
        bottomCTABehavior="fixed"
        fixedBottom={
          <VStack gap="x3" width="full" align="center">
            <TextLinkButton tone="neutral" onClick={screen.handleContactSupport}>
              거래 PIN을 잊으셨나요? 고객센터 문의하기
            </TextLinkButton>
          </VStack>
        }
      >
        <VStack px="spacingX.globalGutter" py="x4" gap="x6" flexGrow>
          <VStack gap="spacingY.betweenText">
            <Text textStyle="screenTitle" color="fg.neutral">
              거래 PIN을 입력해 주세요
            </Text>
            <Text textStyle="t3Regular" color="fg.neutralMuted">
              본인 확인을 위해 가입할 때 만든 거래 PIN이 필요해요.
            </Text>
          </VStack>

          <PinField length={screen.pinLength} value={screen.pin} aria-label="거래 PIN" />

          <VStack flexGrow justify="flex-end">
            <NumericKeypad
              onDigit={screen.handleDigit}
              onBackspace={screen.handleBackspace}
              disabled={screen.isSubmitting}
            />
          </VStack>
        </VStack>
      </ActivityScreenLayout>
    )
  }

  if (screen.step === 'verify') {
    return (
      <>
        <ActivityScreenLayout
          title="비밀번호 재설정"
          onBack={screen.handleStepBack}
          bottomCTABehavior="keyboardAdaptive"
          fixedBottom={
            <BottomActionButton
              size="large"
              variant="brandSolid"
              loading={screen.isSubmitting}
              disabled={screen.isSubmitting}
              onClick={() => void screen.handleVerifyNext()}
            >
              다음
            </BottomActionButton>
          }
        >
          <VStack px="spacingX.globalGutter" py="x4" gap="x6">
            <VStack gap="spacingY.betweenText">
              <Text textStyle="screenTitle" color="fg.neutral">
                가입 정보를 확인해 주세요
              </Text>
              <Text textStyle="t3Regular" color="fg.neutralMuted">
                계좌 끝자리와 이름, 생년월일이 맞으면 다음으로 진행해요.
              </Text>
            </VStack>
            <TextField
              label="등록 계좌 끝 4자리"
              value={screen.accountNumberLast4}
              onValueChange={({ value }) =>
                screen.setAccountNumberLast4(value.replace(/\D/g, '').slice(0, 4))
              }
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

  return (
    <ActivityScreenLayout
      title="비밀번호 재설정"
      bottomCTABehavior="keyboardAdaptive"
      fixedBottom={
        <BottomActionButton
          size="large"
          variant="brandSolid"
          loading={screen.isSubmitting}
          disabled={screen.isSubmitting}
          onClick={() => void screen.handlePhoneNext()}
        >
          다음
        </BottomActionButton>
      }
    >
      <VStack px="spacingX.globalGutter" py="x4" gap="x6">
        <Text textStyle="screenTitle" color="fg.neutral">
          가입한 휴대폰 번호
        </Text>
        <TextField
          label="휴대폰 번호"
          value={screen.phoneDisplay}
          onValueChange={({ value }) => screen.setPhone(value)}
        >
          <TextFieldInput inputMode="numeric" placeholder="010-0000-0000" maxLength={13} />
        </TextField>
      </VStack>
    </ActivityScreenLayout>
  )
}

export default AccountRecoveryActivity
