import { IconHeadsetLine } from '@karrotmarket/react-monochrome-icon'
import { Icon, Text } from '@seed-design/react'

import { SUPPORT_COPY } from '../copy'

export function GuideBotBubble({ text, showLabel }: { text: string; showLabel?: boolean }) {
  return (
    <>
      {showLabel ? (
        <div className="support-guide__bot-label">
          <Icon svg={<IconHeadsetLine />} size="x4" color="fg.neutralSubtle" />
          <Text textStyle="t3Medium" color="fg.neutralSubtle">
            {SUPPORT_COPY.botName}
          </Text>
        </div>
      ) : null}
      <div className="support-guide__bubble support-guide__bubble--bot">
        <Text textStyle="t5Regular" color="fg.neutral">
          {text}
        </Text>
      </div>
    </>
  )
}

export function GuideUserBubble({ text }: { text: string }) {
  return (
    <div className="support-guide__bubble support-guide__bubble--user">
      <Text textStyle="t5Medium" color="fg.brand">
        {text}
      </Text>
    </div>
  )
}
