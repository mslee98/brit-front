/**
 * BirthDatePickerSheet — 연·월·일 WheelPicker (거래내역 MonthPickerSheet와 동일 패턴)
 */
import { useMemo, useRef, useState } from 'react'
import { useActivityZIndexBase } from '@seed-design/stackflow'
import { Portal } from '@seed-design/react'
import { ActionButton } from 'seed-design/ui/action-button'
import {
  BottomSheetBody,
  BottomSheetContent,
  BottomSheetFooter,
  BottomSheetRoot,
} from 'seed-design/ui/bottom-sheet'

import { useLayoutOverlay } from '../../../app/layouts/useLayoutOverlay'
import { WheelPicker, WheelPickerColumn, type WheelPickerOption } from '../../../shared/ui/WheelPicker'
import {
  clampBirthDateDay,
  daysInMonth,
  defaultBirthDateParts,
  formatBirthDateIso,
  parseBirthDate,
  type BirthDateParts,
} from '../utils/formatBirthDate'

const MIN_YEAR = 1920

interface BirthDatePickerSheetProps {
  open: boolean
  /** `YYYY-MM-DD`. 비어 있으면 기본값 */
  value: string
  onOpenChange: (open: boolean) => void
  onSelect: (isoDate: string) => void
}

export function BirthDatePickerSheet({
  open,
  value,
  onOpenChange,
  onSelect,
}: BirthDatePickerSheetProps) {
  const portalContainerRef = useRef<HTMLElement | null>(
    typeof document !== 'undefined' ? document.getElementById('app-frame-portal') : null,
  )
  const layerIndex = useActivityZIndexBase({ activityOffset: 3 })
  const today = new Date()
  const maxYear = today.getFullYear()

  const initial = parseBirthDate(value) ?? defaultBirthDateParts()
  const [draft, setDraft] = useState<BirthDateParts>(initial)
  const [trackedOpen, setTrackedOpen] = useState(open)
  const [openCount, setOpenCount] = useState(0)

  useLayoutOverlay(open)

  if (open !== trackedOpen) {
    setTrackedOpen(open)
    if (open) {
      setDraft(parseBirthDate(value) ?? defaultBirthDateParts())
      setOpenCount((count) => count + 1)
    }
  }

  const yearOptions = useMemo<WheelPickerOption[]>(
    () =>
      Array.from({ length: maxYear - MIN_YEAR + 1 }, (_, index) => {
        const year = MIN_YEAR + index
        return { value: String(year), label: `${year}년` }
      }),
    [maxYear],
  )

  const monthOptions = useMemo<WheelPickerOption[]>(
    () =>
      Array.from({ length: 12 }, (_, index) => ({
        value: String(index + 1),
        label: `${index + 1}월`,
      })),
    [],
  )

  const dayCount = daysInMonth(draft.year, draft.month)
  const dayOptions = useMemo<WheelPickerOption[]>(
    () =>
      Array.from({ length: dayCount }, (_, index) => ({
        value: String(index + 1),
        label: `${index + 1}일`,
      })),
    [dayCount],
  )

  const changeYear = (next: string) => {
    setDraft((current) => clampBirthDateDay({ ...current, year: Number(next) }))
  }

  const changeMonth = (next: string) => {
    setDraft((current) => clampBirthDateDay({ ...current, month: Number(next) }))
  }

  return (
    <BottomSheetRoot open={open} onOpenChange={onOpenChange}>
      <Portal container={portalContainerRef}>
        <BottomSheetContent
          aria-label="생년월일 선택"
          layerIndex={layerIndex}
          showHandle
          showCloseButton={false}
          aria-describedby={undefined}
        >
          <BottomSheetBody>
            <WheelPicker key={openCount}>
              <WheelPickerColumn
                aria-label="연도"
                options={yearOptions}
                value={String(draft.year)}
                onValueChange={changeYear}
              />
              <WheelPickerColumn
                aria-label="월"
                options={monthOptions}
                value={String(draft.month)}
                onValueChange={changeMonth}
              />
              <WheelPickerColumn
                aria-label="일"
                options={dayOptions}
                value={String(draft.day)}
                onValueChange={(next) =>
                  setDraft((current) => ({ ...current, day: Number(next) }))
                }
              />
            </WheelPicker>
          </BottomSheetBody>
          <BottomSheetFooter>
            <ActionButton
              size="large"
              variant="brandSolid"
              style={{ width: '100%' }}
              onClick={() => {
                onSelect(formatBirthDateIso(clampBirthDateDay(draft)))
                onOpenChange(false)
              }}
            >
              확인
            </ActionButton>
          </BottomSheetFooter>
        </BottomSheetContent>
      </Portal>
    </BottomSheetRoot>
  )
}
