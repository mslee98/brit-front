/**
 * PartnerLinksActivity — 내 업체 연결 목록·상세·해지 (B2).
 * FE-B4: 헤더·빈 상태 CTA 보강 (연결은 설정/My에서 발견).
 */
import type { ActivityComponentType } from '@stackflow/react'
import { Text, VStack } from '@seed-design/react'
import { List } from 'seed-design/ui/list'

import { ActivityScreenLayout } from '../app/layouts/ActivityScreenLayout'
import { PartnerLinkDetailSheet } from '../features/partners/components/PartnerLinkDetailSheet'
import { PartnerLinkRevokeAlertDialog } from '../features/partners/components/PartnerLinkRevokeAlertDialog'
import { PartnerLinkRow } from '../features/partners/components/PartnerLinkRow'
import {
  PARTNER_LINKS_ADD_BY_CODE,
  PARTNER_LINKS_ADD_HINT,
  PARTNER_LINKS_EMPTY_BODY,
  PARTNER_LINKS_EMPTY_TITLE,
  PARTNER_LINKS_HEADING,
  PARTNER_LINKS_SUBTITLE,
  PARTNER_LINKS_TITLE,
} from '../features/partners/copy'
import { usePartnerLinksScreen } from '../features/partners/hooks/usePartnerLinksScreen'
import { TextLinkButton } from '../shared/components/TextLinkButton'
import { BottomActionButton } from '../shared/ui/BottomActionButton'

const PartnerLinksActivity: ActivityComponentType<'PartnerLinks'> = () => {
  const screen = usePartnerLinksScreen()
  const isEmpty = !screen.loading && screen.items.length === 0

  return (
    <>
      <ActivityScreenLayout title={PARTNER_LINKS_TITLE}>
        <VStack
          px="spacingX.globalGutter"
          pt="x4"
          gap="x5"
          style={{ paddingBottom: 'var(--app-content-bottom-padding)' }}
        >
          <VStack gap="x1">
            <Text textStyle="t7Bold" color="fg.neutral">
              {PARTNER_LINKS_HEADING}
            </Text>
            <Text textStyle="t4Regular" color="fg.neutralMuted">
              {PARTNER_LINKS_SUBTITLE}
            </Text>
          </VStack>

          {screen.loading ? (
            <Text textStyle="t4Regular" color="fg.neutralSubtle">
              불러오는 중…
            </Text>
          ) : isEmpty ? (
            <VStack gap="x4" py="x8" align="center" width="full">
              <VStack gap="x2" align="center" width="full">
                <Text textStyle="t5Bold" color="fg.neutral">
                  {PARTNER_LINKS_EMPTY_TITLE}
                </Text>
                <Text textStyle="t4Regular" color="fg.neutralSubtle" align="center">
                  {PARTNER_LINKS_EMPTY_BODY}
                </Text>
              </VStack>
              <BottomActionButton
                size="large"
                variant="neutralOutline"
                onClick={screen.openApprove}
              >
                {PARTNER_LINKS_ADD_BY_CODE}
              </BottomActionButton>
            </VStack>
          ) : (
            <VStack gap="x2" width="full">
              <Text textStyle="t3Bold" color="fg.neutralMuted">
                연결된 업체 {screen.items.length}
              </Text>
              <List>
                {screen.items.map((item) => (
                  <PartnerLinkRow
                    key={item.linkId}
                    item={item}
                    onSelect={() => screen.openDetail(item)}
                    disabled={screen.revokingId === item.linkId}
                  />
                ))}
              </List>
            </VStack>
          )}

          {!isEmpty ? (
            <VStack gap="x1" pt="x2" align="flex-start">
              <TextLinkButton onClick={screen.openApprove}>
                {PARTNER_LINKS_ADD_BY_CODE}
              </TextLinkButton>
              <Text textStyle="t3Regular" color="fg.neutralSubtle">
                {PARTNER_LINKS_ADD_HINT}
              </Text>
            </VStack>
          ) : (
            <Text textStyle="t3Regular" color="fg.neutralSubtle" align="center">
              {PARTNER_LINKS_ADD_HINT}
            </Text>
          )}
        </VStack>
      </ActivityScreenLayout>

      <PartnerLinkDetailSheet
        open={screen.detailOpen}
        item={screen.selected}
        revoking={Boolean(
          screen.selected && screen.revokingId === screen.selected.linkId,
        )}
        onOpenChange={screen.handleDetailOpenChange}
        onRequestRevoke={screen.requestRevoke}
      />

      <PartnerLinkRevokeAlertDialog
        open={screen.revokeConfirmOpen}
        partnerName={screen.selected?.partnerName ?? ''}
        loading={Boolean(
          screen.selected && screen.revokingId === screen.selected.linkId,
        )}
        onOpenChange={screen.handleRevokeConfirmOpenChange}
        onConfirm={() => void screen.confirmRevoke()}
      />
    </>
  )
}

export default PartnerLinksActivity
