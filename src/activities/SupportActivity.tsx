/**
 * SupportActivity — 고객센터 허브 (FE-CS-MVP · FE-CS-2).
 * 주제는 가이드로 보내고, 하단 CTA로 바로 상담 안내를 연다.
 */
import type { ActivityComponentType } from '@stackflow/react'
import {
  IconChevronRightLine,
  IconExclamationmarkCircleLine,
  IconHeadsetLine,
} from '@karrotmarket/react-monochrome-icon'
import { Icon, Text, VStack } from '@seed-design/react'
import { Callout } from 'seed-design/ui/callout'
import { List, ListButtonItem } from 'seed-design/ui/list'
import { ListHeader } from 'seed-design/ui/list-header'

import { ActivityScreenLayout } from '../app/layouts/ActivityScreenLayout'
import { SupportTopicIcon } from '../features/support/components/SupportTopicIcon'
import { SUPPORT_CONVERSATION_STATUS_LABEL, SUPPORT_COPY } from '../features/support/copy'
import { SUPPORT_CHAT_TOPICS, SUPPORT_GUIDE_TOPICS } from '../features/support/guide/topics'
import { useSupportHubScreen } from '../features/support/hooks/useSupportHubScreen'
import { supportTopicLabel } from '../features/support/utils/supportTopicLabel'
import { formatDayHeading } from '../shared/utils/formatDate'
import { BottomActionButton } from '../shared/ui/BottomActionButton'

const chevron = <Icon svg={<IconChevronRightLine />} size="x5" color="fg.neutralSubtle" />

const SupportActivity: ActivityComponentType<'Support'> = () => {
  const screen = useSupportHubScreen()

  return (
    <ActivityScreenLayout
      title={SUPPORT_COPY.hubTitle}
      bottomCTABehavior="fixed"
      fixedBottom={
        <BottomActionButton size="large" variant="neutralWeak" onClick={() => screen.openChat()}>
          {SUPPORT_COPY.chatCta}
        </BottomActionButton>
      }
    >
      <VStack px="spacingX.globalGutter" pt="x4" pb="x6" gap="x6">
        <VStack gap="spacingY.betweenText">
          <Text textStyle="screenTitle" color="fg.neutral">
            {SUPPORT_COPY.hubHeading}
          </Text>
          <Text textStyle="t3Regular" color="fg.neutralMuted">
            {SUPPORT_COPY.hubDescription}
          </Text>
        </VStack>

        {screen.myConversations.length > 0 ? (
          <VStack gap="x2">
            <ListHeader as="h3" variant="mediumWeak">
              {SUPPORT_COPY.myConversationsHeader}
            </ListHeader>
            <List>
              {screen.myConversations.map((conversation) => (
                <ListButtonItem
                  key={conversation.id}
                  title={supportTopicLabel(conversation.topic)}
                  detail={`${
                    SUPPORT_CONVERSATION_STATUS_LABEL[conversation.status] ?? '상담'
                  } · ${formatDayHeading(conversation.lastMessageAt, { year: 'otherYear' })}`}
                  prefix={
                    <Icon
                      svg={<IconHeadsetLine />}
                      size="x6"
                      color={conversation.status === 'WAITING_USER' ? 'fg.warning' : 'fg.neutralMuted'}
                    />
                  }
                  suffix={chevron}
                  onClick={() => screen.openConversation(conversation.id)}
                />
              ))}
            </List>
          </VStack>
        ) : null}

        <VStack gap="x2">
          <ListHeader as="h3" variant="mediumWeak">
            {SUPPORT_COPY.guideSectionHeader}
          </ListHeader>
          <List>
            {SUPPORT_GUIDE_TOPICS.map((topic) => (
              <ListButtonItem
                key={topic.id}
                title={topic.title}
                detail={topic.detail}
                prefix={<SupportTopicIcon name={topic.icon} />}
                suffix={chevron}
                onClick={() => screen.openGuide(topic.id)}
              />
            ))}
          </List>
        </VStack>

        {SUPPORT_CHAT_TOPICS.length > 0 ? (
          <VStack gap="x2">
            <ListHeader as="h3" variant="mediumWeak">
              {SUPPORT_COPY.chatSectionHeader}
            </ListHeader>
            <List>
              {SUPPORT_CHAT_TOPICS.map((topic) => (
                <ListButtonItem
                  key={topic.id}
                  title={topic.title}
                  detail={topic.detail}
                  prefix={<SupportTopicIcon name={topic.icon} />}
                  suffix={chevron}
                  onClick={() => screen.openChat(topic.id)}
                />
              ))}
            </List>
          </VStack>
        ) : null}

        <Callout
          tone="neutral"
          prefixIcon={<IconExclamationmarkCircleLine />}
          description={SUPPORT_COPY.disputeNotice}
        />
      </VStack>
      {screen.authRequiredDialog}
    </ActivityScreenLayout>
  )
}

export default SupportActivity
