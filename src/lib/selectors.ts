import { dateKey, entryStats, startOfDay, sumStats, type Stats } from './calc'
import { GROUP_ORDER } from './exercises'
import type { Entry, MuscleGroup } from './types'

export function entriesFor(entries: Entry[], userId: string | null): Entry[] {
  return userId ? entries.filter((e) => e.userId === userId) : []
}

/** Entries from the last `days` days, newest day first. */
export function recent(entries: Entry[], days: number): Entry[] {
  const cutoff = startOfDay(new Date())
  cutoff.setDate(cutoff.getDate() - (days - 1))
  const cutoffKey = dateKey(cutoff)
  return entries.filter((e) => e.date >= cutoffKey)
}

export function totals(entries: Entry[], bodyWeightKg: number, days: number): Stats {
  return sumStats(recent(entries, days), bodyWeightKg)
}

export function setsPerGroup(entries: Entry[], bodyWeightKg: number): Record<MuscleGroup, number> {
  const out = Object.fromEntries(GROUP_ORDER.map((g) => [g, 0])) as Record<MuscleGroup, number>
  for (const entry of entries) out[entry.group] += entryStats(entry, bodyWeightKg).sets
  return out
}

export interface Day {
  key: string
  kcal: number
  sets: number
}

/** Last `days` calendar days, oldest first, gaps included. */
export function dailySeries(entries: Entry[], bodyWeightKg: number, days: number): Day[] {
  const buckets = new Map<string, Day>()
  const today = startOfDay(new Date())

  for (let i = days - 1; i >= 0; i--) {
    const d = new Date(today)
    d.setDate(d.getDate() - i)
    buckets.set(dateKey(d), { key: dateKey(d), kcal: 0, sets: 0 })
  }

  for (const entry of entries) {
    const bucket = buckets.get(entry.date)
    if (!bucket) continue
    const s = entryStats(entry, bodyWeightKg)
    bucket.kcal += s.kcal
    bucket.sets += s.sets
  }

  return [...buckets.values()]
}

/** Entries grouped by day, newest first. */
export function byDate(entries: Entry[]): { date: string; items: Entry[] }[] {
  const groups = new Map<string, Entry[]>()
  const sorted = [...entries].sort((a, b) => (a.date === b.date ? b.createdAt - a.createdAt : a.date < b.date ? 1 : -1))
  for (const entry of sorted) {
    const list = groups.get(entry.date) ?? []
    list.push(entry)
    groups.set(entry.date, list)
  }
  return [...groups.entries()].map(([date, items]) => ({ date, items }))
}

/** Consecutive days with a log, ending today or yesterday. */
export function streak(entries: Entry[]): number {
  if (entries.length === 0) return 0
  const days = new Set(entries.map((e) => e.date))
  const cursor = startOfDay(new Date())

  if (!days.has(dateKey(cursor))) {
    cursor.setDate(cursor.getDate() - 1)
    if (!days.has(dateKey(cursor))) return 0
  }

  let count = 0
  while (days.has(dateKey(cursor))) {
    count += 1
    cursor.setDate(cursor.getDate() - 1)
  }
  return count
}
