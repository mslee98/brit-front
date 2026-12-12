import { useRef, type MouseEvent, type PointerEvent } from 'react'

import { logNavigation } from './navigationLog'
import { isStackTouchBlocked } from './plugins/navigationSchedulerPlugin'

/** 터치로 처리한 뒤 혹시 따라오는 click을 무시하는 시간 */
const CLICK_DEDUPE_MS = 700

type PressHandler = (e: MouseEvent<HTMLButtonElement>) => void

function isInside(e: PointerEvent<HTMLButtonElement>): boolean {
  const rect = e.currentTarget.getBoundingClientRect()
  return (
    e.clientX >= rect.left &&
    e.clientX <= rect.right &&
    e.clientY >= rect.top &&
    e.clientY <= rect.bottom
  )
}

/**
 * 화면 전환 중에도 눌림을 놓치지 않는 버튼 핸들러 (헤더 뒤로·닫기).
 *
 * SEED AppScreen은 전환 애니메이션 동안 touchstart/touchend를 preventDefault해서
 * 터치 기기에서는 click이 생기지 않는다 — 열리자마자 누른 뒤로가기가 조용히 사라진다.
 * pointer 이벤트는 막히지 않으므로, 누르는 동안 touch가 막혀 있었다면 pointerup에서 처리한다.
 * 막히지 않은 평소 탭·마우스·키보드는 그대로 click으로 처리해 고스트 클릭을 만들지 않는다.
 */
export function useTransitionSafePress(onPress: PressHandler) {
  const blockedAtDown = useRef(false)
  const handledAt = useRef(0)

  const onPointerDown = (e: PointerEvent<HTMLButtonElement>) => {
    blockedAtDown.current = e.pointerType !== 'mouse' && isStackTouchBlocked()
  }

  const onPointerUp = (e: PointerEvent<HTMLButtonElement>) => {
    if (e.pointerType === 'mouse') return
    const blocked = blockedAtDown.current || isStackTouchBlocked()
    blockedAtDown.current = false
    if (!blocked || !isInside(e)) return
    logNavigation('press-during-transition', {})
    handledAt.current = e.timeStamp
    onPress(e)
  }

  const onPointerCancel = () => {
    blockedAtDown.current = false
  }

  const onClick = (e: MouseEvent<HTMLButtonElement>) => {
    e.preventDefault()
    if (handledAt.current > 0 && e.timeStamp - handledAt.current < CLICK_DEDUPE_MS) return
    onPress(e)
  }

  return { onClick, onPointerDown, onPointerUp, onPointerCancel }
}
