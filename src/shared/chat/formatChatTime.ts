import { formatTimeOfDay } from '../utils/formatDate'

/** 채팅 날짜 구분선 — 메신저처럼 오늘·어제 대신 전체 날짜 (2026년 12월 11일) */
export function formatChatDateLabel(iso: string): string {
  return new Date(iso).toLocaleDateString('ko-KR', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  })
}

export function formatChatTimeLabel(iso: string): string {
  return formatTimeOfDay(iso)
}
