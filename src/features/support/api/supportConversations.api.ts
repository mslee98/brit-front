/**
 * supportConversations.api — Nest /v1/support/conversations HTTP.
 * `VITE_USE_MOCK=true`이면 메모리 mock.
 */
import { httpGet, httpPost, httpPostFile } from '../../../shared/api/httpClient'
import { shouldUseHttpApi } from '../../../shared/api/apiMode'

export type SupportConversationDetail = {
  id: string
  status: string
  canChat: boolean
  topic: string | null
  leafId: string | null
  tradeId: string | null
  source: string | null
  lastMessageAt: string
  createdAt: string
  closedAt: string | null
}

export type SupportAuthorType = 'USER' | 'ADMIN' | 'SYSTEM'

export type SupportPartyMessage = {
  id: string
  authorType: SupportAuthorType
  displayName: string
  isMine: boolean
  body: string
  /** 사진 메시지면 자산 URL */
  imageUrl?: string | null
  createdAt: string
}

export type OpenSupportConversationInput = {
  topic?: string
  leafId?: string
  tradeId?: string
  source?: string
}

const mockMessages = new Map<string, SupportPartyMessage[]>()
const mockRooms = new Map<string, SupportConversationDetail>()

function mockRoom(conversationId: string): SupportConversationDetail {
  const existing = mockRooms.get(conversationId)
  if (existing) return existing
  const now = new Date().toISOString()
  const created: SupportConversationDetail = {
    id: conversationId,
    status: 'OPEN',
    canChat: true,
    topic: null,
    leafId: null,
    tradeId: null,
    source: 'mock',
    lastMessageAt: now,
    createdAt: now,
    closedAt: null,
  }
  mockRooms.set(conversationId, created)
  return created
}

export function openOrResumeSupportConversation(
  input: OpenSupportConversationInput,
): Promise<SupportConversationDetail> {
  if (!shouldUseHttpApi()) {
    const id = `mock-support-${input.source ?? 'local'}-${input.topic ?? 'general'}`
    const room = mockRoom(id)
    return Promise.resolve({
      ...room,
      topic: input.topic ?? room.topic,
      leafId: input.leafId ?? room.leafId,
      tradeId: input.tradeId ?? room.tradeId,
      source: input.source ?? room.source,
    })
  }
  return httpPost<SupportConversationDetail>('/v1/support/conversations', input)
}

/** 내 상담 목록 (최근 메시지 순) */
export function listMySupportConversations(size = 20): Promise<SupportConversationDetail[]> {
  if (!shouldUseHttpApi()) return Promise.resolve([...mockRooms.values()])
  return httpGet<{ items: SupportConversationDetail[] }>(
    `/v1/support/conversations?page=1&size=${size}`,
  ).then((result) => result.items)
}

export function getSupportConversation(
  conversationId: string,
  signal?: AbortSignal,
): Promise<SupportConversationDetail> {
  if (!shouldUseHttpApi()) {
    return Promise.resolve(mockRoom(conversationId))
  }
  return httpGet<SupportConversationDetail>(
    `/v1/support/conversations/${conversationId}`,
    signal,
  )
}

export function listSupportMessages(
  conversationId: string,
  query?: { page?: number; size?: number },
  signal?: AbortSignal,
): Promise<{ items: SupportPartyMessage[]; pagination: unknown }> {
  if (!shouldUseHttpApi()) {
    return Promise.resolve({
      items: [...(mockMessages.get(conversationId) ?? [])],
      pagination: { page: 1, size: 100, totalItems: 0, totalPages: 0 },
    })
  }
  const params = new URLSearchParams()
  if (query?.page) params.set('page', String(query.page))
  if (query?.size) params.set('size', String(query.size))
  const qs = params.toString()
  return httpGet(
    `/v1/support/conversations/${conversationId}/messages${qs ? `?${qs}` : ''}`,
    signal,
  )
}

export function postSupportMessage(
  conversationId: string,
  body: string,
): Promise<SupportPartyMessage> {
  if (!shouldUseHttpApi()) {
    const room = mockRoom(conversationId)
    if (!room.canChat) {
      return Promise.reject(new Error('SUPPORT_CONVERSATION_CLOSED'))
    }
    const message: SupportPartyMessage = {
      id: `mock-msg-${Date.now()}`,
      authorType: 'USER',
      displayName: '나',
      isMine: true,
      body,
      createdAt: new Date().toISOString(),
    }
    const list = mockMessages.get(conversationId) ?? []
    list.push(message)
    mockMessages.set(conversationId, list)
    room.lastMessageAt = message.createdAt
    return Promise.resolve(message)
  }
  return httpPost<SupportPartyMessage>(
    `/v1/support/conversations/${conversationId}/messages`,
    { body },
  )
}

/** 상담 사진 보내기 (jpeg·png·webp, 5MB 이하) */
export function uploadSupportImage(
  conversationId: string,
  file: File,
): Promise<SupportPartyMessage> {
  if (!shouldUseHttpApi()) {
    const message: SupportPartyMessage = {
      id: `mock-img-${Date.now()}`,
      authorType: 'USER',
      displayName: '나',
      isMine: true,
      body: '사진을 보냈어요.',
      imageUrl: URL.createObjectURL(file),
      createdAt: new Date().toISOString(),
    }
    const list = mockMessages.get(conversationId) ?? []
    list.push(message)
    mockMessages.set(conversationId, list)
    return Promise.resolve(message)
  }
  return httpPostFile<SupportPartyMessage>(
    `/v1/support/conversations/${conversationId}/images`,
    file,
  )
}
