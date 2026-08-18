/** Weights are stored in kg and heights in cm; the unit setting only changes display. */

export type Sex = 'male' | 'female'
export type UnitSystem = 'metric' | 'imperial'
export type Goal = 'lose' | 'maintain' | 'gain'
export type ActivityLevel = 'sedentary' | 'light' | 'moderate' | 'active' | 'athlete'
export type ThemeMode = 'light' | 'dark' | 'system'
export type Tracking = 'reps' | 'duration'

export type MuscleGroup =
  | 'chest' | 'back' | 'legs' | 'shoulders' | 'arms' | 'core' | 'fullBody' | 'cardio'

export interface ExerciseDef {
  id: string
  name: string
  group: MuscleGroup
  /** Metabolic equivalent, used for the calorie estimate. */
  met: number
  tracking: Tracking
  /** Seconds per rep. */
  tempoSec: number
  /** Rest between sets, in seconds. */
  restSec: number
  bodyweight: boolean
  defaultReps: number
  defaultDurationSec?: number
}

export interface LogSet {
  id: string
  reps: number
  weightKg: number
  durationSec: number
}

/** One exercise logged on one day. */
export interface Entry {
  id: string
  userId: string
  /** YYYY-MM-DD in local time. */
  date: string
  defId: string
  name: string
  group: MuscleGroup
  tracking: Tracking
  sets: LogSet[]
  createdAt: number
}

export interface WeighIn {
  id: string
  userId: string
  date: string
  weightKg: number
}

export interface User {
  id: string
  name: string
  sex: Sex
  age: number
  heightCm: number
  weightKg: number
  activityLevel: ActivityLevel
  goal: Goal
  createdAt: number
}

export interface Settings {
  theme: ThemeMode
  units: UnitSystem
}

export interface AppState {
  version: number
  users: User[]
  activeUserId: string | null
  entries: Entry[]
  weighIns: WeighIn[]
  settings: Settings
}
