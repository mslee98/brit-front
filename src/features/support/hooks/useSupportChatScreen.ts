/**
 * SupportChat Activity orchestration — 방 요약 + REST 로드 + 5초 폴링.
 */
import { useActivity, useActivityParams } from '@stackflow/react'
import { useCallback, useEffect, useRef, useState } from 'react'
import { useSnackbarAdapter } from 'seed-design/ui/snackbar'

import { ApiError, API_ERROR_CODES } from '../../../shared/api/errors'
import { showSnackbar } from '../../../shared/utils/showSnackbar'
import {
  getSupportConversation,
  listSupportMessages,
  postSupportMessage,
  uploadSupportImage,
  type SupportConversationDetail,
  type SupportPartyMessage,
} from '../api/supportConversations.api'
import { toSupportChatMessage } from '../utils/toSupportChatMessage'

const POLL_MS = 5_000

export function useSupportChatScreen() {
  const { isActive } = useActivity()
  const { conversationId } = useActivityParams<'SupportChat'>()
  const snackbar = useSnackbarAdapter()

  const [room, setRoom] = useState<SupportConversationDetail | null>(null)
  const [messages, setMessages] = useState<SupportPartyMessage[]>([])
  const [draft, setDraft] = useState('')
  const [sending, setSending] = useState(false)
  const [loading, setLoading] = useState(true)
  const abortRef = useRef<AbortController | null>(null)
  const snackbarRef = useRef(snackbar)
  useEffect(() => {
    snackbarRef.current = snackbar
  }, [snackbar])

  const upsertMessage = useCallback((next: SupportPartyMessage) => {
    setMessages((prev) => {
      if (prev.some((row) => row.id === next.id)) return prev
      return [...prev, next]
    })
  }, [])

  const load = useCallback(
    async (signal?: AbortSignal, options?: { quiet?: boolean }) => {
      if (!conversationId) return
      try {
        const [nextRoom, listed] = await Promise.all([
          getSupportConversation(conversationId, signal),
          listSupportMessages(conversationId, { page: 1, size: 100 }, signal),
        ])
        setRoom(nextRoom)
        setMessages(listed.items)
      } catch (error) {
        if (signal?.aborted) return
        if (
          error instanceof ApiError &&
          (error.status === 401 ||
            error.code === API_ERROR_CODES.UNAUTHORIZED ||
            error.code === API_ERROR_CODES.INVALID_REFRESH_TOKEN)
        ) {
          return
        }
        if (!options?.quiet) {
          showSnackbar(snackbarRef.current, '채팅을 불러오지 못했어요.', 'critical')
        }
      } finally {
        if (!signal?.aborted) setLoading(false)
      }
    },
    [conversationId],
  )

  useEffect(() => {
    if (!conversationId || !isActive) return

    const controller = new AbortController()
    abortRef.current = controller
    // loading 초기값이 true다. 화면 복귀 시에는 기존 목록을 둔 채 조용히 다시 불러온다.
    void load(controller.signal)

    return () => {
      controller.abort()
    }
  }, [conversationId, isActive, load])

  useEffect(() => {
    if (!conversationId || !isActive) return

    const timer = window.setInterval(() => {
      void load(abortRef.current?.signal, { quiet: true })
    }, POLL_MS)

    return () => {
      window.clearInterval(timer)
    }
  }, [conversationId, isActive, load])

  const handleSend = useCallback(async () => {
    const body = draft.trim()
    if (!body || sending || !conversationId || room?.canChat === false) return
    setSending(true)
    try {
      const posted = await postSupportMessage(conversationId, body)
      setDraft('')
      upsertMessage(posted)
    } catch {
      showSnackbar(snackbar, '메시지를 보내지 못했어요.', 'critical')
    } finally {
      setSending(false)
    }
  }, [conversationId, draft, room?.canChat, sending, snackbar, upsertMessage])

  /** 사진은 한 장씩 차례로 보낸다(순서 보장). 실패하면 서버 안내 문구를 보여 준다. */
  const handleAttachImages = useCallback(
    async (files: File[]) => {
      if (!conversationId || sending || room?.canChat === false || files.length === 0) return
      setSending(true)
      try {
        for (const file of files) {
          upsertMessage(await uploadSupportImage(conversationId, file))
        }
      } catch (error) {
        const message =
          error instanceof ApiError && error.message ? error.message : '사진을 보내지 못했어요.'
        showSnackbar(snackbar, message, 'critical')
      } finally {
        setSending(false)
      }
    },
    [conversationId, room?.canChat, sending, snackbar, upsertMessage],
  )

  return {
    conversationId,
    room,
    messages: messages.map(toSupportChatMessage),
    draft,
    setDraft,
    sending,
    loading,
    handleSend,
    handleAttachImages,
  }
}
