import { todayKey } from './calc'
import { uid } from './id'
import type { AppState, Entry, Settings, User, WeighIn } from './types'

const KEY = 'gym-tracker/state'
export const STATE_VERSION = 2

export const DEFAULT_SETTINGS: Settings = { theme: 'system', units: 'metric' }

export function newUser(name: string): User {
  return {
    id: uid('u'),
    name,
    sex: 'male',
    age: 25,
    heightCm: 175,
    weightKg: 70,
    activityLevel: 'light',
    goal: 'lose',
    createdAt: Date.now(),
  }
}

export function initialState(): AppState {
  return {
    version: STATE_VERSION,
    users: [],
    activeUserId: null,
    entries: [],
    weighIns: [],
    settings: { ...DEFAULT_SETTINGS },
  }
}

export function loadState(): AppState {
  try {
    const raw = localStorage.getItem(KEY)
    return raw ? migrate(JSON.parse(raw)) : initialState()
  } catch {
    // Corrupt storage must never brick the app.
    return initialState()
  }
}

export function saveState(state: AppState): void {
  try {
    localStorage.setItem(KEY, JSON.stringify(state))
  } catch {
    // Private mode or full quota: the session works, it just will not persist.
  }
}

export function clearState(): void {
  try {
    localStorage.removeItem(KEY)
  } catch {
    /* ignore */
  }
}

/** Validates anything read from storage or an imported file, and lifts v1
 *  (single profile, session-shaped workouts) into the v2 multi-user shape. */
export function migrate(input: unknown): AppState {
  const base = initialState()
  if (!input || typeof input !== 'object') return base
  const raw = input as Record<string, unknown>

  const settings = sanitizeSettings(raw.settings)

  if (raw.version === 1 || (raw.profile && !raw.users)) return fromV1(raw, settings)

  const users = Array.isArray(raw.users) ? raw.users.map(sanitizeUser) : []
  const ids = new Set(users.map((u) => u.id))
  const activeUserId = typeof raw.activeUserId === 'string' && ids.has(raw.activeUserId) ? raw.activeUserId : null

  return {
    version: STATE_VERSION,
    users,
    activeUserId,
    entries: (Array.isArray(raw.entries) ? raw.entries.map(sanitizeEntry) : []).filter((e) => ids.has(e.userId)),
    weighIns: (Array.isArray(raw.weighIns) ? raw.weighIns.map(sanitizeWeighIn) : []).filter((w) => ids.has(w.userId)),
    settings,
  }
}

/** v1 stored one profile and grouped exercises into titled sessions; v2 stores one
 *  entry per exercise per day, owned by a user. */
function fromV1(raw: Record<string, unknown>, settings: Settings): AppState {
  const profile = (raw.profile ?? {}) as Record<string, unknown>
  const user = { ...sanitizeUser(profile), id: uid('u') }
  if (!user.name) user.name = 'Me'

  const entries: Entry[] = []
  for (const w of Array.isArray(raw.workouts) ? raw.workouts : []) {
    const workout = (w ?? {}) as Record<string, unknown>
    const date = isDate(workout.date) ? String(workout.date) : todayKey()
    for (const e of Array.isArray(workout.exercises) ? workout.exercises : []) {
      const entry = sanitizeEntry({ ...(e as object), date, userId: user.id })
      if (entry.sets.length > 0) entries.push(entry)
    }
  }

  const weighIns = (Array.isArray(raw.weights) ? raw.weights : [])
    .map((w) => sanitizeWeighIn({ ...(w as object), userId: user.id }))

  return { version: STATE_VERSION, users: [user], activeUserId: user.id, entries, weighIns, settings }
}

/* ---------------------------------------------------------------- guards */

function num(value: unknown, fallback: number): number {
  return typeof value === 'number' && Number.isFinite(value) ? value : fallback
}

function str(value: unknown, fallback: string): string {
  return typeof value === 'string' ? value : fallback
}

function isDate(value: unknown): boolean {
  return typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)
}

function sanitizeSettings(input: unknown): Settings {
  const raw = (input ?? {}) as Record<string, unknown>
  return {
    theme: (['light', 'dark', 'system'] as const).find((t) => t === raw.theme) ?? 'system',
    units: raw.units === 'imperial' ? 'imperial' : 'metric',
  }
}

function sanitizeUser(input: unknown): User {
  const raw = (input ?? {}) as Record<string, unknown>
  return {
    id: str(raw.id, uid('u')),
    name: str(raw.name, '').slice(0, 24),
    sex: raw.sex === 'female' ? 'female' : 'male',
    age: Math.round(num(raw.age, 25)),
    heightCm: num(raw.heightCm, 175),
    weightKg: num(raw.weightKg, 70),
    activityLevel: (['sedentary', 'light', 'moderate', 'active', 'athlete'] as const)
      .find((a) => a === raw.activityLevel) ?? 'light',
    goal: (['lose', 'maintain', 'gain'] as const).find((g) => g === raw.goal) ?? 'lose',
    createdAt: num(raw.createdAt, Date.now()),
  }
}

function sanitizeEntry(input: unknown): Entry {
  const raw = (input ?? {}) as Record<string, unknown>
  return {
    id: str(raw.id, uid('en')),
    userId: str(raw.userId, ''),
    date: isDate(raw.date) ? String(raw.date) : todayKey(),
    defId: str(raw.defId, 'custom'),
    name: str(raw.name, 'Exercise'),
    group: (['chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'fullBody', 'cardio'] as const)
      .find((g) => g === raw.group) ?? 'fullBody',
    tracking: raw.tracking === 'duration' ? 'duration' : 'reps',
    sets: Array.isArray(raw.sets) ? raw.sets.map(sanitizeSet) : [],
    createdAt: num(raw.createdAt, Date.now()),
  }
}

function sanitizeSet(input: unknown) {
  const raw = (input ?? {}) as Record<string, unknown>
  return {
    id: str(raw.id, uid('s')),
    reps: Math.max(0, Math.round(num(raw.reps, 0))),
    weightKg: Math.max(0, num(raw.weightKg, 0)),
    durationSec: Math.max(0, Math.round(num(raw.durationSec, 0))),
  }
}

function sanitizeWeighIn(input: unknown): WeighIn {
  const raw = (input ?? {}) as Record<string, unknown>
  return {
    id: str(raw.id, uid('w')),
    userId: str(raw.userId, ''),
    date: isDate(raw.date) ? String(raw.date) : todayKey(),
    weightKg: Math.max(1, num(raw.weightKg, 70)),
  }
}
