/**
 * SupportContactSheet — 고객센터 채널 placeholder 안내 (FE-B6 옵션 C).
 */
import { useRef } from 'react'
import { Portal, Text, VStack } from '@seed-design/react'
import {
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetRoot,
} from 'seed-design/ui/bottom-sheet'

import { useLayoutOverlay } from '../../app/layouts/useLayoutOverlay'
import { GLOBAL_SHEET_LAYER_INDEX } from '../../shared/constants/app-layout'
import { BottomActionButton } from '../../shared/ui/BottomActionButton'

type SupportContactSheetProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
}

export function SupportContactSheet({ open, onOpenChange }: SupportContactSheetProps) {
  const portalContainerRef = useRef<HTMLElement | null>(
    typeof document !== 'undefined' ? document.getElementById('app-frame-portal') : null,
  )
  useLayoutOverlay(open)

  return (
    <BottomSheetRoot open={open} onOpenChange={onOpenChange}>
      <Portal container={portalContainerRef}>
        <BottomSheetContent
          title="고객센터"
          layerIndex={GLOBAL_SHEET_LAYER_INDEX}
          showHandle
          aria-describedby={undefined}
        >
          <BottomSheetBody>
            <VStack gap="x4" width="full">
              <Text textStyle="t4Regular" color="fg.neutralMuted">
                지금은 앱에서 바로 연결되지 않아요. 고객센터 채널은 준비 중이며, 급한 문의는
                운영 안내에 따라 주세요.
              </Text>
            </VStack>
          </BottomSheetBody>
          <BottomSheetFooter>
            <BottomActionButton
              size="large"
              variant="neutralSolid"
              onClick={() => onOpenChange(false)}
            >
              확인
            </BottomActionButton>
          </BottomSheetFooter>
        </BottomSheetContent>
      </Portal>
    </BottomSheetRoot>
  )
}
