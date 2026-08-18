import type { UnitSystem } from './types'
import { parseDate, todayKey, daysBetween } from './calc'

export const KG_PER_LB = 0.45359237
export const CM_PER_IN = 2.54

export function kgToDisplay(kg: number, units: UnitSystem): number {
  return units === 'metric' ? kg : kg / KG_PER_LB
}

export function displayToKg(value: number, units: UnitSystem): number {
  return units === 'metric' ? value : value * KG_PER_LB
}

export function cmToDisplay(cm: number, units: UnitSystem): number {
  return units === 'metric' ? cm : cm / CM_PER_IN
}

export function displayToCm(value: number, units: UnitSystem): number {
  return units === 'metric' ? value : value * CM_PER_IN
}

export function weightUnit(units: UnitSystem): string {
  return units === 'metric' ? 'kg' : 'lb'
}

export function heightUnit(units: UnitSystem): string {
  return units === 'metric' ? 'cm' : 'in'
}

/** Formats a weight for display, dropping the decimal when it adds nothing. */
export function fmtWeight(kg: number, units: UnitSystem, decimals = 1): string {
  const v = kgToDisplay(kg, units)
  const s = v.toFixed(decimals)
  return s.endsWith('.0') ? s.slice(0, -2) : s
}

export function fmtNumber(value: number): string {
  return Math.round(value).toLocaleString()
}

export function fmtSeconds(seconds: number): string {
  const s = Math.max(0, Math.round(seconds))
  if (s < 60) return `${s}s`
  const m = Math.floor(s / 60)
  const rest = s % 60
  return rest === 0 ? `${m}m` : `${m}m ${rest}s`
}

const WEEKDAY = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat']
const MONTH = ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun', 'Jul', 'Aug', 'Sep', 'Oct', 'Nov', 'Dec']

/** "Today", "Yesterday", or "Mon, 4 Aug" — with the year when it is not this one. */
export function fmtDateLabel(key: string): string {
  const diff = daysBetween(key, todayKey())
  if (diff === 0) return 'Today'
  if (diff === 1) return 'Yesterday'
  if (diff === -1) return 'Tomorrow'
  const d = parseDate(key)
  const base = `${WEEKDAY[d.getDay()]}, ${d.getDate()} ${MONTH[d.getMonth()]}`
  return d.getFullYear() === new Date().getFullYear() ? base : `${base} ${d.getFullYear()}`
}

export function fmtWeekday(key: string): string {
  return WEEKDAY[parseDate(key).getDay()][0]
}

export function pluralize(count: number, word: string, plural = `${word}s`): string {
  return `${count} ${count === 1 ? word : plural}`
}
