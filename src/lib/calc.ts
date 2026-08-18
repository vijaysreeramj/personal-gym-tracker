import { CUSTOM_DEF, getExercise } from './exercises'
import type { ActivityLevel, Entry, Goal, Sex, User, WeighIn } from './types'

/* ---------------------------------------------------------------- Body */

export function bmi(weightKg: number, heightCm: number): number {
  if (heightCm <= 0) return 0
  const m = heightCm / 100
  return weightKg / (m * m)
}

export interface BmiBand {
  key: 'under' | 'normal' | 'over' | 'obese'
  label: string
  min: number
  max: number
  color: string
}

export const BMI_BANDS: BmiBand[] = [
  { key: 'under', label: 'Under', min: 0, max: 18.5, color: 'var(--sky)' },
  { key: 'normal', label: 'Healthy', min: 18.5, max: 25, color: 'var(--lime)' },
  { key: 'over', label: 'Over', min: 25, max: 30, color: 'var(--gold)' },
  { key: 'obese', label: 'Obese', min: 30, max: 100, color: 'var(--danger)' },
]

export function bmiBand(value: number): BmiBand {
  return BMI_BANDS.find((b) => value >= b.min && value < b.max) ?? BMI_BANDS[3]
}

export function healthyWeightRange(heightCm: number): { minKg: number; maxKg: number } {
  const m = heightCm / 100
  return { minKg: 18.5 * m * m, maxKg: 24.9 * m * m }
}

/** Deurenberg estimate — population-level, not a measurement. */
export function bodyFatPercent(bmiValue: number, age: number, sex: Sex): number {
  return clamp(1.2 * bmiValue + 0.23 * age - 10.8 * (sex === 'male' ? 1 : 0) - 5.4, 3, 65)
}

/** Mifflin-St Jeor resting energy expenditure, kcal/day. */
export function bmr(user: User): number {
  const base = 10 * user.weightKg + 6.25 * user.heightCm - 5 * user.age
  return Math.max(800, user.sex === 'male' ? base + 5 : base - 161)
}

/** Activity outside training. Training energy is added from the log, never here. */
const NEAT_FACTOR: Record<ActivityLevel, number> = {
  sedentary: 1.2, light: 1.3, moderate: 1.4, active: 1.5, athlete: 1.6,
}

export const ACTIVITY_LABEL: Record<ActivityLevel, string> = {
  sedentary: 'Sedentary',
  light: 'Lightly active',
  moderate: 'Moderately active',
  active: 'Very active',
  athlete: 'Athlete',
}

/* ---------------------------------------------------------------- Energy */

const REST_MET = 1.8

function kcalPerMin(met: number, weightKg: number): number {
  return (met * 3.5 * weightKg) / 200
}

/** Share of energy from fat, falling as intensity rises. */
function fatFraction(met: number): number {
  if (met < 4) return 0.55
  if (met < 7) return 0.4
  if (met < 10) return 0.3
  return 0.22
}

export interface Stats {
  sets: number
  reps: number
  volumeKg: number
  kcal: number
  fatGrams: number
  minutes: number
  heaviestKg: number
}

const EMPTY: Stats = { sets: 0, reps: 0, volumeKg: 0, kcal: 0, fatGrams: 0, minutes: 0, heaviestKg: 0 }

/** Energy cost of one logged exercise.
 *
 *  Work time comes from reps × tempo (or the logged seconds); rest time comes from the
 *  exercise's typical rest. Each is charged at its own MET, heavy loads relative to body
 *  weight nudge the MET up (capped at +25%), and resistance work gets a small afterburn
 *  allowance. Estimates, not measurements. */
export function entryStats(entry: Entry, bodyWeightKg: number): Stats {
  const def = getExercise(entry.defId) ?? CUSTOM_DEF
  const timed = entry.tracking === 'duration'
  const stats: Stats = { ...EMPTY }

  let loadSum = 0
  let loadCount = 0

  for (const set of entry.sets) {
    const reps = Math.max(0, set.reps)
    const secs = timed ? Math.max(0, set.durationSec) : reps * def.tempoSec
    if (secs <= 0 && reps <= 0) continue

    stats.sets += 1
    stats.reps += timed ? 0 : reps
    stats.minutes += secs / 60 + def.restSec / 60
    stats.volumeKg += reps * Math.max(0, set.weightKg)
    stats.heaviestKg = Math.max(stats.heaviestKg, set.weightKg)
    if (set.weightKg > 0) {
      loadSum += set.weightKg
      loadCount += 1
    }
  }

  if (stats.sets === 0) return stats

  const avgLoad = loadCount ? loadSum / loadCount : 0
  const boost = def.bodyweight || avgLoad <= 0 ? 1 : 1 + Math.min(0.25, (avgLoad / bodyWeightKg) * 0.15)
  const met = def.met * boost

  const workMin = stats.minutes - (stats.sets * def.restSec) / 60
  const restMin = stats.minutes - workMin
  const epoc = def.group === 'cardio' ? 1.02 : 1.07

  stats.kcal = (kcalPerMin(met, bodyWeightKg) * workMin + kcalPerMin(REST_MET, bodyWeightKg) * restMin) * epoc
  stats.fatGrams = (stats.kcal * fatFraction(met)) / 9
  return stats
}

export function sumStats(entries: Entry[], bodyWeightKg: number): Stats {
  return entries.reduce<Stats>((acc, entry) => {
    const s = entryStats(entry, bodyWeightKg)
    return {
      sets: acc.sets + s.sets,
      reps: acc.reps + s.reps,
      volumeKg: acc.volumeKg + s.volumeKg,
      kcal: acc.kcal + s.kcal,
      fatGrams: acc.fatGrams + s.fatGrams,
      minutes: acc.minutes + s.minutes,
      heaviestKg: Math.max(acc.heaviestKg, s.heaviestKg),
    }
  }, { ...EMPTY })
}

/* ---------------------------------------------------------------- Trend */

/** Least-squares slope of weight, in kg per week. Null until there is enough data. */
export function weightTrend(weighIns: WeighIn[], days = 28): number | null {
  const cutoff = startOfDay(new Date())
  cutoff.setDate(cutoff.getDate() - days)

  const points = weighIns
    .filter((w) => parseDate(w.date) >= cutoff)
    .map((w) => ({ x: parseDate(w.date).getTime() / 86_400_000, y: w.weightKg }))
    .sort((a, b) => a.x - b.x)

  if (points.length < 2) return null
  if (points[points.length - 1].x - points[0].x < 4) return null

  const n = points.length
  const meanX = points.reduce((s, p) => s + p.x, 0) / n
  const meanY = points.reduce((s, p) => s + p.y, 0) / n
  let num = 0
  let den = 0
  for (const p of points) {
    num += (p.x - meanX) * (p.y - meanY)
    den += (p.x - meanX) ** 2
  }
  return den === 0 ? null : (num / den) * 7
}

/* ---------------------------------------------------------------- Nutrition */

export interface Targets {
  kcal: number
  proteinG: number
  carbsG: number
  fatG: number
  fiberG: number
  waterMl: number
  maintenanceKcal: number
  trainingKcal: number
  /** Correction applied because the scale disagreed with the goal. */
  adaptKcal: number
  note: string
}

export const GOAL_LABEL: Record<Goal, string> = {
  lose: 'Lose fat',
  maintain: 'Maintain',
  gain: 'Build muscle',
}

/** Target rate of change, kg/week. */
export const GOAL_RATE: Record<Goal, number> = { lose: -0.5, maintain: 0, gain: 0.25 }
const GOAL_DELTA: Record<Goal, number> = { lose: -0.18, maintain: 0, gain: 0.12 }

export function targetsFor(
  user: User,
  dailyTrainingKcal: number,
  weeklySets: number,
  trendKgPerWeek: number | null,
): Targets {
  const maintenance = bmr(user) * NEAT_FACTOR[user.activityLevel] + dailyTrainingKcal
  const adapt = adaptKcal(user.goal, trendKgPerWeek)
  let kcal = maintenance * (1 + GOAL_DELTA[user.goal]) + adapt.kcal

  const floor = user.sex === 'male' ? 1500 : 1200
  if (kcal < floor) kcal = floor

  const proteinPerKg = (user.goal === 'lose' ? 2.2 : user.goal === 'gain' ? 1.9 : 1.8) + (weeklySets >= 60 ? 0.1 : 0)
  const fatPerKg = user.goal === 'lose' ? 0.8 : user.goal === 'gain' ? 1.0 : 0.9

  const proteinG = Math.round(proteinPerKg * user.weightKg)
  let fatG = Math.round(fatPerKg * user.weightKg)
  let carbsG = Math.round((kcal - proteinG * 4 - fatG * 9) / 4)

  // Keep a workable carbohydrate floor by trimming fat toward 0.6 g/kg first.
  if (carbsG < 80) {
    const minFatG = Math.round(0.6 * user.weightKg)
    const shave = Math.min(fatG - minFatG, Math.round(((80 - carbsG) * 4) / 9))
    if (shave > 0) {
      fatG -= shave
      carbsG += Math.round((shave * 9) / 4)
    }
  }
  carbsG = Math.max(50, carbsG)

  const trainingHours = dailyTrainingKcal > 0 ? Math.min(2, dailyTrainingKcal / 350) : 0

  return {
    kcal: Math.round(kcal),
    proteinG,
    carbsG,
    fatG,
    fiberG: Math.round((kcal / 1000) * 14),
    waterMl: Math.round(35 * user.weightKg + 500 * trainingHours),
    maintenanceKcal: Math.round(maintenance),
    trainingKcal: Math.round(dailyTrainingKcal),
    adaptKcal: adapt.kcal,
    note: adapt.note,
  }
}

/** 7,700 kcal ≈ 1 kg, so corrections stay well under the full arithmetic gap. */
function adaptKcal(goal: Goal, trend: number | null): { kcal: number; note: string } {
  if (trend === null) return { kcal: 0, note: 'Log your weight weekly to auto-adjust.' }

  const miss = trend - GOAL_RATE[goal]
  const rate = `${trend > 0 ? '+' : ''}${trend.toFixed(2)} kg/wk`
  if (Math.abs(miss) <= 0.15) return { kcal: 0, note: `On track (${rate}).` }

  const step = Math.abs(miss) > 0.4 ? 250 : 150
  const tooSlow = goal === 'gain' ? miss < 0 : miss > 0
  return tooSlow
    ? { kcal: goal === 'gain' ? step : -step, note: `${rate} — ${goal === 'gain' ? '+' : '−'}${step} kcal.` }
    : { kcal: goal === 'gain' ? -step : step, note: `${rate} — ${goal === 'gain' ? '−' : '+'}${step} kcal.` }
}

/* ---------------------------------------------------------------- Dates */

export function clamp(v: number, min: number, max: number): number {
  return Math.min(max, Math.max(min, v))
}

export function startOfDay(date: Date): Date {
  const d = new Date(date)
  d.setHours(0, 0, 0, 0)
  return d
}

/** Parses YYYY-MM-DD as a local date, so the day never shifts. */
export function parseDate(key: string): Date {
  const [y, m, d] = key.split('-').map(Number)
  return new Date(y, (m ?? 1) - 1, d ?? 1)
}

export function dateKey(date: Date): string {
  const m = String(date.getMonth() + 1).padStart(2, '0')
  const d = String(date.getDate()).padStart(2, '0')
  return `${date.getFullYear()}-${m}-${d}`
}

export function todayKey(): string {
  return dateKey(new Date())
}

export function daysBetween(a: string, b: string): number {
  return Math.round((parseDate(b).getTime() - parseDate(a).getTime()) / 86_400_000)
}
