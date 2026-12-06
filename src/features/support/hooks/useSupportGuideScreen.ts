import { useCallback, useEffect, useMemo, useState } from 'react'
import { useActivityParams, useFlow } from '@stackflow/react'

import { useAuthRequiredPrompt } from '../../auth/hooks/useAuthRequiredPrompt'
import { choose, resolveTurns, startTranscript, undo } from '../guide/engine'
import { getGuideTree } from '../guide/topics'
import type { GuideAction, GuideDeeplink, GuideLeafNode, GuidePath } from '../guide/types'
import { openSupportContact } from '../openSupportContact'

/**
 * useSupportGuideScreen — 챗봇형 가이드 한 주제.
 * 선택 경로는 local state — 딥링크로 갔다 돌아와도 이 Activity가 살아 있어 유지된다.
 * tradeId는 거래 상세(B7)에서 넘어온 경우 chat 컨텍스트에 실는다.
 */
export function useSupportGuideScreen() {
  const { topic, tradeId } = useActivityParams<'SupportGuide'>()
  const { push, replace } = useFlow()
  const tree = useMemo(() => getGuideTree(topic), [topic])
  const [path, setPath] = useState<GuidePath>(startTranscript)

  const { promptAuth, authRequiredDialog } = useAuthRequiredPrompt({
    onNavigateToLogin: () => push('Login', {}),
  })

  useEffect(() => {
    if (!tree) replace('Support', {}, { animate: false })
  }, [replace, tree])

  const turns = useMemo(() => (tree ? resolveTurns(tree, path) : []), [path, tree])

  const select = useCallback(
    (choiceId: string) => {
      if (!tree) return
      setPath((prev) => choose(tree, prev, choiceId))
    },
    [tree],
  )

  const goPrevious = useCallback(() => setPath((prev) => undo(prev)), [])
  const restart = useCallback(() => setPath(startTranscript()), [])

  const navigate = useCallback(
    (target: GuideDeeplink) => {
      switch (target.activity) {
        case 'TransactionPin':
          push('TransactionPin', { mode: target.params.mode }, { animate: true })
          return
        case 'TradeCompose':
          push('TradeCompose', { side: target.params.side }, { animate: true })
          return
        case 'RegistrationStatus':
          push('RegistrationStatus', { mode: target.params.mode }, { animate: true })
          return
        case 'ChangeBankAccount':
          push('ChangeBankAccount', { step: 'pin' }, { animate: true })
          return
        case 'FindLoginId':
        case 'AccountRecovery':
        case 'SecuritySettings':
        case 'TradeSettings':
        case 'Home':
        case 'Transactions':
        case 'Market':
        case 'PartnerLinks':
        case 'NotificationSettings':
          push(target.activity, {}, { animate: true })
      }
    },
    [push],
  )

  const runAction = useCallback(
    (leaf: GuideLeafNode, action: GuideAction) => {
      if (action.kind === 'chat') {
        promptAuth(() => {
          void openSupportContact({
            source: 'support-guide',
            topic: tree?.topic,
            leafId: leaf.id,
            tradeId: typeof tradeId === 'string' && tradeId.length > 0 ? tradeId : undefined,
          })
        })
        return
      }
      if (action.requiresAuth) {
        promptAuth(() => navigate(action.target))
        return
      }
      navigate(action.target)
    },
    [navigate, promptAuth, tradeId, tree?.topic],
  )

  return {
    tree,
    turns,
    canGoPrevious: path.length > 0,
    select,
    goPrevious,
    restart,
    runAction,
    authRequiredDialog,
  }
}
