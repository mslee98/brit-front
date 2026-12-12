/**
 * SupportGuideActivity — 챗봇형 가이드 (질문 → 선택 → 답·이동·상담).
 * 메신저처럼 도우미 말풍선 아래에 선택 메뉴와 빠른 버튼을 붙이고, 고른 답은 내 말풍선으로 남긴다.
 */
import { useEffect, useRef } from 'react'
import type { ActivityComponentType } from '@stackflow/react'
import { VStack } from '@seed-design/react'

import { ActivityScreenLayout } from '../app/layouts/ActivityScreenLayout'
import {
  GuideChoices,
  GuideLeafLinks,
  GuideQuickButton,
  GuideQuickRow,
} from '../features/support/components/GuideActions'
import {
  GuideBotTurn,
  GuideNotice,
  GuideUserBubble,
} from '../features/support/components/GuideBubbles'
import '../features/support/components/support-guide.css'
import { SUPPORT_COPY } from '../features/support/copy'
import { findChatAction } from '../features/support/guide/engine'
import { useSupportGuideScreen } from '../features/support/hooks/useSupportGuideScreen'

const SupportGuideActivity: ActivityComponentType<'SupportGuide'> = () => {
  const screen = useSupportGuideScreen()
  const endRef = useRef<HTMLDivElement | null>(null)
  const turnCount = screen.turns.length
  const ended = screen.endedAt !== null

  useEffect(() => {
    if (turnCount <= 1 && !ended) return
    endRef.current?.scrollIntoView({ block: 'end', behavior: 'smooth' })
  }, [turnCount, ended])

  const lastIndex = turnCount - 1

  return (
    <ActivityScreenLayout title={screen.tree?.title ?? SUPPORT_COPY.hubTitle}>
      <VStack
        px="spacingX.globalGutter"
        pt="x4"
        gap="x4"
        style={{ paddingBottom: 'var(--app-content-bottom-padding)' }}
      >
        {screen.turns.map((turn, index) => {
          const node = turn.node
          const isActive = index === lastIndex && !ended
          const chat = node.kind === 'leaf' ? findChatAction(node) : undefined
          return (
            <div key={`${index}:${node.id}`} className="support-guide__turn">
              <GuideBotTurn
                text={node.kind === 'question' ? node.prompt : node.message}
                showName={index === 0}
                at={screen.turnTimes[index]}
              >
                {isActive ? (
                  <div className="support-guide__actions">
                    {node.kind === 'question' ? (
                      <GuideChoices choices={node.choices} onSelect={screen.select} />
                    ) : (
                      <GuideLeafLinks leaf={node} onAction={screen.runAction} />
                    )}
                    {node.kind === 'leaf' && chat ? (
                      <GuideQuickButton onClick={() => screen.runAction(node, chat)}>
                        {chat.label}
                      </GuideQuickButton>
                    ) : null}
                    {screen.canGoPrevious ? (
                      <GuideQuickRow>
                        <GuideQuickButton onClick={screen.goPrevious}>
                          {SUPPORT_COPY.undo}
                        </GuideQuickButton>
                        <GuideQuickButton onClick={screen.restart}>
                          {SUPPORT_COPY.restart}
                        </GuideQuickButton>
                      </GuideQuickRow>
                    ) : null}
                    <GuideQuickButton onClick={screen.end}>{SUPPORT_COPY.end}</GuideQuickButton>
                  </div>
                ) : null}
              </GuideBotTurn>
              {turn.chosen ? (
                <GuideUserBubble text={turn.chosen.label} at={screen.turnTimes[index + 1]} />
              ) : null}
            </div>
          )
        })}

        {screen.endedAt ? (
          <div className="support-guide__turn">
            <GuideUserBubble text={SUPPORT_COPY.end} at={screen.endedAt} />
            <GuideBotTurn text={SUPPORT_COPY.endedReply} at={screen.endedAt}>
              <div className="support-guide__actions">
                <GuideQuickButton onClick={screen.restart}>
                  {SUPPORT_COPY.restartAfterEnd}
                </GuideQuickButton>
              </div>
            </GuideBotTurn>
            <GuideNotice>{SUPPORT_COPY.endedNotice}</GuideNotice>
          </div>
        ) : null}
        <div ref={endRef} />
      </VStack>
      {screen.authRequiredDialog}
    </ActivityScreenLayout>
  )
}

export default SupportGuideActivity
