/**
 * SupportGuideActivity — 챗봇형 가이드 (질문 → 선택 → 답·이동·상담).
 */
import { useEffect, useRef } from 'react'
import type { ActivityComponentType } from '@stackflow/react'
import { HStack, VStack } from '@seed-design/react'
import { ActionButton } from 'seed-design/ui/action-button'

import { ActivityScreenLayout } from '../app/layouts/ActivityScreenLayout'
import { GuideChoices, GuideLeafActions } from '../features/support/components/GuideActions'
import { GuideBotBubble, GuideUserBubble } from '../features/support/components/GuideBubbles'
import '../features/support/components/support-guide.css'
import { SUPPORT_COPY } from '../features/support/copy'
import { useSupportGuideScreen } from '../features/support/hooks/useSupportGuideScreen'

const SupportGuideActivity: ActivityComponentType<'SupportGuide'> = () => {
  const screen = useSupportGuideScreen()
  const endRef = useRef<HTMLDivElement | null>(null)
  const turnCount = screen.turns.length

  useEffect(() => {
    if (turnCount <= 1) return
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [turnCount])

  const last = screen.turns[turnCount - 1]

  return (
    <ActivityScreenLayout title={screen.tree?.title ?? SUPPORT_COPY.hubTitle}>
      <VStack
        px="spacingX.globalGutter"
        pt="x4"
        gap="x4"
        style={{ paddingBottom: 'var(--app-content-bottom-padding)' }}
      >
        {screen.turns.map((turn, index) => (
          <div key={`${index}:${turn.node.id}`} className="support-guide__turn">
            <GuideBotBubble
              text={turn.node.kind === 'question' ? turn.node.prompt : turn.node.message}
              showLabel={index === 0}
            />
            {turn.chosen ? <GuideUserBubble text={turn.chosen.label} /> : null}
          </div>
        ))}

        {last?.node.kind === 'question' ? (
          <GuideChoices
            key={last.node.id}
            choices={last.node.choices}
            onSelect={screen.select}
          />
        ) : null}
        {last?.node.kind === 'leaf' ? (
          <GuideLeafActions key={last.node.id} leaf={last.node} onAction={screen.runAction} />
        ) : null}

        {screen.canGoPrevious ? (
          <HStack gap="x2" justify="center">
            <ActionButton size="small" variant="ghost" onClick={screen.goPrevious}>
              {SUPPORT_COPY.undo}
            </ActionButton>
            <ActionButton size="small" variant="ghost" onClick={screen.restart}>
              {SUPPORT_COPY.restart}
            </ActionButton>
          </HStack>
        ) : null}
        <div ref={endRef} />
      </VStack>
      {screen.authRequiredDialog}
    </ActivityScreenLayout>
  )
}

export default SupportGuideActivity
