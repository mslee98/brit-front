import type { ReactElement } from 'react'
import {
  IconArrowRightArrowLeftLine,
  IconBellLine,
  IconBuilding2Line,
  IconCardLine,
  IconLockLine,
  IconPersonLine,
  IconReceiptLine,
} from '@karrotmarket/react-monochrome-icon'
import { Icon } from '@seed-design/react'

import type { SupportTopicIcon as SupportTopicIconName } from '../guide/topics'

const SVG: Record<SupportTopicIconName, ReactElement> = {
  person: <IconPersonLine />,
  lock: <IconLockLine />,
  card: <IconCardLine />,
  trade: <IconArrowRightArrowLeftLine />,
  receipt: <IconReceiptLine />,
  partner: <IconBuilding2Line />,
  bell: <IconBellLine />,
}

export function SupportTopicIcon({ name }: { name: SupportTopicIconName }) {
  return <Icon svg={SVG[name]} size="x5" color="fg.neutralSubtle" />
}
