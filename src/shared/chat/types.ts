export type ChatAlign = 'mine' | 'other' | 'admin' | 'system'

export type ChatMessage = {
  id: string
  align: ChatAlign
  authorName?: string
  body: string
  imageUrl?: string | null
  createdAt: string
}

export type ChatIdentity = {
  title: string
  subtitle?: string
  avatarSrc?: string
}

export type ChatComposerState = {
  draft: string
  onDraftChange: (value: string) => void
  onSend: () => void
  /** 없으면 첨부(카메라) 버튼을 숨긴다 */
  onAttach?: () => void
  sending?: boolean
  placeholder?: string
}
