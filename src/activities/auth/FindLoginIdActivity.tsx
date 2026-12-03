/**
 * FindLoginIdActivity — 로그인 밖 아이디 찾기.
 */
import type { ActivityComponentType } from '@stackflow/react'
import { Box, Text, VStack } from '@seed-design/react'
import { FieldButton } from 'seed-design/ui/field-button'
import { ResultSection } from 'seed-design/ui/result-section'
import { TextField, TextFieldInput } from 'seed-design/ui/text-field'

import { ActivityScreenLayout } from '../../app/layouts/ActivityScreenLayout'
import { BirthDatePickerSheet } from '../../features/auth/components/BirthDatePickerSheet'
import { FindLoginIdFoundAsset } from '../../features/auth/components/FindLoginIdFoundAsset'
import { useFindLoginIdScreen } from '../../features/auth/hooks/useFindLoginIdScreen'
import { formatBirthDateDisplay } from '../../features/auth/utils/formatBirthDate'
import { TextLinkButton } from '../../shared/components/TextLinkButton'
import { BottomActionButton } from '../../shared/ui/BottomActionButton'

const FindLoginIdActivity: ActivityComponentType<'FindLoginId'> = () => {
  const screen = useFindLoginIdScreen()

  if (screen.step === 'done') {
    return (
      <ActivityScreenLayout
        title="아이디 찾기"
        onBack={screen.handleBack}
        bottomCTABehavior="fixed"
        fixedBottom={
          <VStack gap="x3" width="full" align="center">
            <BottomActionButton size="large" variant="brandSolid" onClick={screen.goLogin}>
              로그인하기
            </BottomActionButton>
            <TextLinkButton tone="neutral" onClick={screen.goResetPassword}>
              비밀번호도 잊으셨나요?
            </TextLinkButton>
          </VStack>
        }
      >
        <VStack flexGrow justify="center" minHeight="full" px="spacingX.globalGutter">
          <ResultSection
            asset={
              <Box pb="x4" display="flex" justifyContent="center">
                <FindLoginIdFoundAsset />
              </Box>
            }
            title="아이디를 찾았어요"
            description="가입하신 아이디를 확인해 주세요."
          />
          <VStack gap="x3" width="full" pt="x2">
            <VStack
              width="full"
              align="center"
              gap="x2"
              py="x6"
              px="x4"
              borderRadius="r3"
              bg="bg.neutralWeak"
            >
              <Text textStyle="t3Regular" color="fg.neutralMuted">
                내 아이디
              </Text>
              <Text textStyle="t8Bold" color="fg.neutral">
                {screen.loginIdMasked || '****'}
              </Text>
            </VStack>
            <Text textStyle="t3Regular" color="fg.neutralMuted" align="center">
              개인정보 보호를 위해 일부를 가렸어요.
            </Text>
          </VStack>
        </VStack>
      </ActivityScreenLayout>
    )
  }

  if (screen.step === 'verify') {
    return (
      <>
        <ActivityScreenLayout
          title="아이디 찾기"
          onBack={screen.handleBack}
          bottomCTABehavior="keyboardAdaptive"
          fixedBottom={
            <BottomActionButton
              size="large"
              variant="brandSolid"
              loading={screen.busy}
              disabled={screen.busy}
              onClick={() => {
                void screen.handleVerify()
              }}
            >
              아이디 확인하기
            </BottomActionButton>
          }
        >
          <VStack px="spacingX.globalGutter" py="x4" gap="x6">
            <VStack gap="spacingY.betweenText">
              <Text textStyle="screenTitle" color="fg.neutral">
                가입 정보를 확인해 주세요
              </Text>
              <Text textStyle="t3Regular" color="fg.neutralMuted">
                계좌 끝자리와 이름, 생년월일이 맞으면 아이디를 알려 드려요.
              </Text>
            </VStack>
            <TextField
              label="등록 계좌 끝 4자리"
              value={screen.accountNumberLast4}
              onValueChange={({ value }) => screen.setAccountNumberLast4(value)}
            >
              <TextFieldInput inputMode="numeric" placeholder="1234" maxLength={4} />
            </TextField>
            <TextField label="이름" value={screen.name} onValueChange={({ value }) => screen.setName(value)}>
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
          onSelect={screen.handleBirthDateSelect}
        />
      </>
    )
  }

  return (
    <ActivityScreenLayout
      title="아이디 찾기"
      bottomCTABehavior="keyboardAdaptive"
      fixedBottom={
        <BottomActionButton
          size="large"
          variant="brandSolid"
          loading={screen.busy}
          disabled={screen.busy}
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

export default FindLoginIdActivity
