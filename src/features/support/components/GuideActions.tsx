import { ActionButton } from 'seed-design/ui/action-button'

import type { GuideAction, GuideChoice, GuideLeafNode } from '../guide/types'

export function GuideChoices({
  choices,
  onSelect,
}: {
  choices: GuideChoice[]
  onSelect: (choiceId: string) => void
}) {
  return (
    <div className="support-guide__actions" role="group" aria-label="답 고르기">
      {choices.map((choice) => (
        <ActionButton
          key={choice.id}
          size="medium"
          variant="neutralWeak"
          className="support-guide__choice"
          onClick={() => onSelect(choice.id)}
        >
          {choice.label}
        </ActionButton>
      ))}
    </div>
  )
}

export function GuideLeafActions({
  leaf,
  onAction,
}: {
  leaf: GuideLeafNode
  onAction: (leaf: GuideLeafNode, action: GuideAction) => void
}) {
  return (
    <div className="support-guide__actions">
      {leaf.actions.map((action) => (
        <ActionButton
          key={`${action.kind}:${action.label}`}
          size="medium"
          variant={action.kind === 'deeplink' ? 'brandSolid' : 'neutralWeak'}
          onClick={() => onAction(leaf, action)}
        >
          {action.label}
        </ActionButton>
      ))}
    </div>
  )
}
