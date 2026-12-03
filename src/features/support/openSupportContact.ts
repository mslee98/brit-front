/**
 * 고객센터 문의 공통 진입. URL이 없으면 안내 시트를 연다.
 */
import {
  openSupportContactSheet,
  type SupportContactContext,
} from './supportContact.store'

/** 채널 URL이 있으면 외부/mailto로 연다. 비우면 안내 시트. */
export const SUPPORT_CONTACT_URL: string | null =
  typeof import.meta.env.VITE_SUPPORT_CONTACT_URL === 'string' &&
  import.meta.env.VITE_SUPPORT_CONTACT_URL.trim().length > 0
    ? import.meta.env.VITE_SUPPORT_CONTACT_URL.trim()
    : null

export function openSupportContact(context?: SupportContactContext): void {
  if (SUPPORT_CONTACT_URL) {
    window.open(SUPPORT_CONTACT_URL, '_blank', 'noopener,noreferrer')
    return
  }
  openSupportContactSheet(context)
}
