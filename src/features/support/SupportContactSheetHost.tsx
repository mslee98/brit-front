/**
 * SupportContactSheetHost — App Root에서 고객센터 안내 시트 구독.
 */
import {
  closeSupportContactSheet,
  useSupportContactState,
} from './supportContact.store'
import { SupportContactSheet } from './SupportContactSheet'

export function SupportContactSheetHost() {
  const { open } = useSupportContactState()

  return (
    <SupportContactSheet
      open={open}
      onOpenChange={(next) => {
        if (!next) closeSupportContactSheet()
      }}
    />
  )
}
