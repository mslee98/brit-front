import type { ReactNode } from 'react'
import { List, ListButtonItem } from 'seed-design/ui/list'

import type { GuideAction, GuideChoice, GuideLeafNode } from '../guide/types'

/** 선택 메뉴 — 테두리 카드 안 SEED List. 항목 글씨는 브랜드 색 */
function GuideMenu({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div className="support-guide__menu" role="group" aria-label={label}>
      <List>{children}</List>
    </div>
  )
}

export function GuideChoices({
  choices,
  onSelect,
}: {
  choices: GuideChoice[]
  onSelect: (choiceId: string) => void
}) {
  return (
    <GuideMenu label="답 고르기">
      {choices.map((choice) => (
        <ListButtonItem
          key={choice.id}
          title={choice.label}
          onClick={() => onSelect(choice.id)}
        />
      ))}
    </GuideMenu>
  )
}

type DeeplinkAction = Extract<GuideAction, { kind: 'deeplink' }>

/** 답에서 바로 갈 수 있는 화면들. 상담원 연결은 아래 빠른 버튼으로 뺀다 */
export function GuideLeafLinks({
  leaf,
  onAction,
}: {
  leaf: GuideLeafNode
  onAction: (leaf: GuideLeafNode, action: GuideAction) => void
}) {
  const links = leaf.actions.filter((a): a is DeeplinkAction => a.kind === 'deeplink')
  if (links.length === 0) return null
  return (
    <GuideMenu label="바로 가기">
      {links.map((action) => (
        <ListButtonItem
          key={action.label}
          title={action.label}
          onClick={() => onAction(leaf, action)}
        />
      ))}
    </GuideMenu>
  )
}

/** 대화 흐름을 바꾸는 버튼(상담원 연결·이전 질문·처음으로·상담 종료) — 연한 브랜드 바탕 */
export function GuideQuickButton({
  children,
  onClick,
}: {
  children: ReactNode
  onClick: () => void
}) {
  return (
    <button type="button" className="support-guide__quick" onClick={onClick}>
      {children}
    </button>
  )
}

export function GuideQuickRow({ children }: { children: ReactNode }) {
  return <div className="support-guide__quick-row">{children}</div>
}
