/**
 * BRIT 클라이언트 — 팝업 연결 코드를 PIN 키패드로 입력·승인 (MC-P9).
 * 알림/배너 deepLink의 sessionId가 있으면 코드 입력 생략.
 */
import { useCallback, useEffect, useRef, useState } from 'react'
import { useActivityParams } from '@stackflow/react'

import { ApiError } from '../../../shared/api/errors'
import { refreshUnreadNotificationCount } from '../../notifications/hooks/useMarkNotificationsReadOnView'
import { goBack } from '../../../stackflow/navigation'
import { getMe } from '../../auth/api/auth.api'
import { useMePermissions } from '../../auth/stores/mePermissions.store'
import {
  approvePartnerLink,
  previewPartnerLinkApproval,
  rejectPartnerLink,
  type PartnerLinkApprovalPreview,
} from '../api/partnerLinkApproval.api'

const CODE_LENGTH = 4

export const PARTNER_LINK_PERMISSION_BLOCKED_MESSAGE =
  '지금은 업체 연결을 승인할 수 없어요. 고객센터에서 확인해 주세요.'

type Step = 'code' | 'confirm' | 'done'

function isSessionTerminalError(code: string | undefined): boolean {
  return (
    code === 'PARTNER_LINK_SESSION_EXPIRED' ||
    code === 'PARTNER_LINK_SESSION_NOT_FOUND' ||
    code === 'PARTNER_LINK_SESSION_ALREADY_USED'
  )
}

export function usePartnerLinkApproveScreen() {
  const params = useActivityParams<'PartnerLinkApprove'>()
  const sessionIdParam =
    typeof params.sessionId === 'string' && params.sessionId.length > 0
      ? params.sessionId
      : null

  const [step, setStep] = useState<Step>(sessionIdParam ? 'confirm' : 'code')
  const [pairingCode, setPairingCodeState] = useState('')
  const [preview, setPreview] = useState<PartnerLinkApprovalPreview | null>(null)
  const [error, setError] = useState<string | null>(null)
  const [submitting, setSubmitting] = useState(false)
  const [doneTitle, setDoneTitle] = useState('')
  const [doneMessage, setDoneMessage] = useState('')
  const previewStartedRef = useRef(false)
  const sessionPreviewStartedRef = useRef(false)
  const { canUsePartnerExchange } = useMePermissions()

  // 알림 딥링크로 바로 들어와도 승인 전에 권한을 맞춘다 (FE-B8)
  useEffect(() => {
    void getMe().catch(() => undefined)
  }, [])

  useEffect(() => {
    if (!sessionIdParam || sessionPreviewStartedRef.current) return
    sessionPreviewStartedRef.current = true
    setSubmitting(true)
    setError(null)
    void previewPartnerLinkApproval({ sessionId: sessionIdParam })
      .then((next) => {
        setPreview(next)
        setStep('confirm')
      })
      .catch((err: unknown) => {
        const code = err instanceof ApiError ? err.code : undefined
        if (isSessionTerminalError(code)) {
          setDoneTitle('연결 요청이 끝났어요')
          setDoneMessage(
            '이미 처리됐거나 시간이 지났어요. 업체에서 다시 연결을 시작해 주세요.',
          )
          setStep('done')
          return
        }
        // sessionId로 못 열면 코드 입력이 아니라 종료 안내 (알림 재진입 UX)
        setDoneTitle('연결 요청을 열 수 없어요')
        setDoneMessage(
          err instanceof ApiError && err.message
            ? err.message
            : '잠시 후 다시 시도하거나, 업체에서 연결을 다시 시작해 주세요.',
        )
        setStep('done')
      })
      .finally(() => setSubmitting(false))
  }, [sessionIdParam])

  const handleBack = useCallback(() => {
    if (step === 'confirm' && !sessionIdParam) {
      setStep('code')
      setPairingCodeState('')
      setPreview(null)
      setError(null)
      previewStartedRef.current = false
      return
    }
    goBack()
  }, [sessionIdParam, step])

  const runPreview = useCallback(async (code: string) => {
    if (previewStartedRef.current) return
    previewStartedRef.current = true
    setSubmitting(true)
    setError(null)
    try {
      const next = await previewPartnerLinkApproval({ pairingCode: code })
      setPreview(next)
      setStep('confirm')
    } catch (err) {
      previewStartedRef.current = false
      setPairingCodeState('')
      setError(err instanceof ApiError && err.message ? err.message : '코드를 확인해 주세요.')
    } finally {
      setSubmitting(false)
    }
  }, [])

  const handleDigit = useCallback(
    (digit: string) => {
      if (step !== 'code' || submitting) return
      setPairingCodeState((prev) => {
        if (prev.length >= CODE_LENGTH) return prev
        const next = prev + digit
        setError(null)
        if (next.length === CODE_LENGTH) {
          void runPreview(next)
        }
        return next
      })
    },
    [runPreview, step, submitting],
  )

  const handleBackspace = useCallback(() => {
    if (step !== 'code' || submitting) return
    previewStartedRef.current = false
    setPairingCodeState((prev) => prev.slice(0, -1))
    setError(null)
  }, [step, submitting])

  const approvalInput = useCallback(() => {
    if (sessionIdParam) return { sessionId: sessionIdParam }
    if (pairingCode) return { pairingCode }
    if (preview?.sessionId) return { sessionId: preview.sessionId }
    return null
  }, [pairingCode, preview?.sessionId, sessionIdParam])

  const handleApprove = useCallback(async () => {
    const input = approvalInput()
    if (!preview || !input || !canUsePartnerExchange) return
    setSubmitting(true)
    setError(null)
    try {
      await approvePartnerLink(input)
      // 서버가 처리한 요청 알림을 읽음으로 바꿨으니 배지 숫자를 맞춘다
      void refreshUnreadNotificationCount()
      setDoneTitle('연결했어요')
      setDoneMessage(`${preview.partnerName}와 BRIT 계정을 연결했어요. 업체 팝업이 곧 닫혀요.`)
      setStep('done')
    } catch (err) {
      setError(err instanceof ApiError && err.message ? err.message : '승인에 실패했어요.')
    } finally {
      setSubmitting(false)
    }
  }, [approvalInput, canUsePartnerExchange, preview])

  const handleReject = useCallback(async () => {
    const input = approvalInput()
    if (!preview || !input) return
    setSubmitting(true)
    setError(null)
    try {
      await rejectPartnerLink(input)
      // 서버가 처리한 요청 알림을 읽음으로 바꿨으니 배지 숫자를 맞춘다
      void refreshUnreadNotificationCount()
      setDoneTitle('연결하지 않았어요')
      setDoneMessage('업체 화면으로 돌아가 주세요.')
      setStep('done')
    } catch (err) {
      setError(err instanceof ApiError && err.message ? err.message : '거절에 실패했어요.')
    } finally {
      setSubmitting(false)
    }
  }, [approvalInput, preview])

  return {
    step,
    pairingCode,
    codeLength: CODE_LENGTH,
    preview,
    error,
    submitting,
    doneTitle,
    doneMessage,
    skipCodeEntry: Boolean(sessionIdParam),
    canApprove: canUsePartnerExchange,
    handleBack,
    handleDigit,
    handleBackspace,
    handleApprove,
    handleReject,
    handleDone: () => goBack(),
  }
}
