/**
 * 가이드 엔진 — 트리와 선택 경로만으로 대화 턴을 계산하는 순수 함수.
 */
import type {
  GuideAction,
  GuideChoice,
  GuideLeafNode,
  GuideNode,
  GuidePath,
  GuideTree,
  GuideTurn,
} from './types'

export function startTranscript(): GuidePath {
  return []
}

function nodeOf(tree: GuideTree, id: string): GuideNode {
  const node = tree.nodes[id]
  if (!node) throw new Error(`[support-guide] ${tree.topic}: 노드 없음 ${id}`)
  return node
}

/** 경로를 따라가며 턴 목록을 만든다. 맞지 않는 선택지가 나오면 그 앞에서 멈춘다 */
export function resolveTurns(tree: GuideTree, path: GuidePath): GuideTurn[] {
  const turns: GuideTurn[] = []
  let node = nodeOf(tree, tree.rootId)
  for (const choiceId of path) {
    if (node.kind !== 'question') break
    const chosen: GuideChoice | undefined = node.choices.find((c) => c.id === choiceId)
    if (!chosen) break
    turns.push({ node, chosen })
    node = nodeOf(tree, chosen.next)
  }
  turns.push({ node })
  return turns
}

export function currentNode(tree: GuideTree, path: GuidePath): GuideNode {
  const turns = resolveTurns(tree, path)
  return turns[turns.length - 1].node
}

export function choose(tree: GuideTree, path: GuidePath, choiceId: string): GuidePath {
  const node = currentNode(tree, path)
  if (node.kind !== 'question') return path
  if (!node.choices.some((c) => c.id === choiceId)) return path
  return [...path, choiceId]
}

/** 리프의 상담원 연결 액션 — 화면에서는 선택 메뉴가 아니라 빠른 버튼으로 보인다 */
export function findChatAction(
  leaf: GuideLeafNode,
): Extract<GuideAction, { kind: 'chat' }> | undefined {
  return leaf.actions.find((a): a is Extract<GuideAction, { kind: 'chat' }> => a.kind === 'chat')
}

export function undo(path: GuidePath): GuidePath {
  return path.slice(0, -1)
}

/** 끊긴 next · 도달 불가 노드 · 선택지/액션 부족 · 중복 선택지 id를 찾는다 */
export function validateTree(tree: GuideTree): string[] {
  const errors: string[] = []
  if (!tree.nodes[tree.rootId]) {
    errors.push(`root 없음: ${tree.rootId}`)
    return errors
  }

  for (const [key, node] of Object.entries(tree.nodes)) {
    if (key !== node.id) errors.push(`키와 id 불일치: ${key} ≠ ${node.id}`)
    if (node.kind === 'question') {
      if (node.choices.length < 2) errors.push(`선택지 2개 미만: ${node.id}`)
      const ids = new Set<string>()
      for (const choice of node.choices) {
        if (ids.has(choice.id)) errors.push(`중복 선택지: ${node.id}.${choice.id}`)
        ids.add(choice.id)
        if (!tree.nodes[choice.next]) errors.push(`끊긴 next: ${node.id}.${choice.id} → ${choice.next}`)
      }
    } else if (node.actions.length === 0) {
      errors.push(`액션 없는 리프: ${node.id}`)
    }
  }

  const reached = new Set<string>()
  const queue = [tree.rootId]
  while (queue.length > 0) {
    const id = queue.shift() as string
    if (reached.has(id)) continue
    reached.add(id)
    const node = tree.nodes[id]
    if (node?.kind === 'question') queue.push(...node.choices.map((c) => c.next))
  }
  for (const id of Object.keys(tree.nodes)) {
    if (!reached.has(id)) errors.push(`도달 불가: ${id}`)
  }

  return errors
}
