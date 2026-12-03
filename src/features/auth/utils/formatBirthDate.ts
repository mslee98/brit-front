/** API·저장용 `YYYY-MM-DD` */
export type BirthDateParts = {
  year: number
  month: number
  day: number
}

const ISO_BIRTH_DATE = /^(\d{4})-(\d{2})-(\d{2})$/

export function daysInMonth(year: number, month: number): number {
  return new Date(year, month, 0).getDate()
}

export function parseBirthDate(value: string): BirthDateParts | null {
  const match = ISO_BIRTH_DATE.exec(value.trim())
  if (!match) return null
  const year = Number(match[1])
  const month = Number(match[2])
  const day = Number(match[3])
  if (month < 1 || month > 12) return null
  if (day < 1 || day > daysInMonth(year, month)) return null
  return { year, month, day }
}

export function formatBirthDateIso(parts: BirthDateParts): string {
  const month = String(parts.month).padStart(2, '0')
  const day = String(parts.day).padStart(2, '0')
  return `${parts.year}-${month}-${day}`
}

/** 화면 표시용 `1990. 1. 1` */
export function formatBirthDateDisplay(value: string): string {
  const parts = parseBirthDate(value)
  if (!parts) return ''
  return `${parts.year}. ${parts.month}. ${parts.day}`
}

export function defaultBirthDateParts(fallbackYear = 1990): BirthDateParts {
  return { year: fallbackYear, month: 1, day: 1 }
}

export function clampBirthDateDay(parts: BirthDateParts): BirthDateParts {
  const maxDay = daysInMonth(parts.year, parts.month)
  return {
    ...parts,
    day: Math.min(parts.day, maxDay),
  }
}
