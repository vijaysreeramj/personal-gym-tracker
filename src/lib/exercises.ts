import type { ExerciseDef, MuscleGroup, Tracking } from './types'

/** MET values follow the Compendium of Physical Activities (Ainsworth et al.):
 *  light resistance work ~3.5, vigorous ~6.0, calisthenics ~8.0, and the cardio
 *  entries use their published machine/activity values. */
export const EXERCISES: ExerciseDef[] = [
  // Chest
  d('bench-press', 'Barbell Bench Press', 'chest', 6.0, 3, 120, false, 8),
  d('db-bench-press', 'Dumbbell Bench Press', 'chest', 5.5, 3, 90, false, 10),
  d('incline-press', 'Incline Bench Press', 'chest', 5.5, 3, 100, false, 10),
  d('push-up', 'Push-Up', 'chest', 8.0, 2, 60, true, 15),
  d('chest-fly', 'Chest Fly', 'chest', 4.0, 3, 60, false, 12),
  d('dip', 'Chest Dip', 'chest', 8.0, 3, 90, true, 10),

  // Back
  d('deadlift', 'Deadlift', 'back', 6.0, 4, 150, false, 5),
  d('barbell-row', 'Barbell Row', 'back', 5.5, 3, 100, false, 10),
  d('pull-up', 'Pull-Up', 'back', 8.0, 3, 120, true, 8),
  d('lat-pulldown', 'Lat Pulldown', 'back', 5.0, 3, 75, false, 12),
  d('seated-row', 'Seated Cable Row', 'back', 4.5, 3, 75, false, 12),
  d('face-pull', 'Face Pull', 'back', 3.8, 2, 60, false, 15),

  // Legs
  d('squat', 'Barbell Back Squat', 'legs', 6.0, 4, 150, false, 8),
  d('front-squat', 'Front Squat', 'legs', 6.0, 4, 140, false, 6),
  d('leg-press', 'Leg Press', 'legs', 5.0, 3, 100, false, 12),
  d('romanian-deadlift', 'Romanian Deadlift', 'legs', 5.5, 3, 110, false, 10),
  d('lunge', 'Walking Lunge', 'legs', 6.0, 3, 90, false, 12),
  d('leg-curl', 'Leg Curl', 'legs', 4.0, 3, 60, false, 12),
  d('leg-extension', 'Leg Extension', 'legs', 4.0, 3, 60, false, 12),
  d('calf-raise', 'Calf Raise', 'legs', 3.8, 2, 45, false, 15),
  d('hip-thrust', 'Hip Thrust', 'legs', 5.0, 3, 90, false, 12),

  // Shoulders
  d('overhead-press', 'Overhead Press', 'shoulders', 5.5, 3, 110, false, 8),
  d('db-shoulder-press', 'Dumbbell Shoulder Press', 'shoulders', 5.0, 3, 90, false, 10),
  d('lateral-raise', 'Lateral Raise', 'shoulders', 3.8, 2, 60, false, 15),
  d('rear-delt-fly', 'Rear Delt Fly', 'shoulders', 3.8, 2, 60, false, 15),
  d('shrug', 'Shrug', 'shoulders', 4.0, 2, 60, false, 12),

  // Arms
  d('barbell-curl', 'Barbell Curl', 'arms', 4.0, 3, 60, false, 10),
  d('db-curl', 'Dumbbell Curl', 'arms', 3.8, 3, 60, false, 12),
  d('hammer-curl', 'Hammer Curl', 'arms', 3.8, 3, 60, false, 12),
  d('triceps-pushdown', 'Triceps Pushdown', 'arms', 4.0, 2, 60, false, 12),
  d('skullcrusher', 'Skullcrusher', 'arms', 4.0, 3, 75, false, 10),
  d('triceps-dip', 'Bench Dip', 'arms', 6.0, 2, 60, true, 12),

  // Core
  d('plank', 'Plank', 'core', 3.8, 1, 45, true, 0, 45),
  d('crunch', 'Crunch', 'core', 3.8, 2, 45, true, 20),
  d('hanging-leg-raise', 'Hanging Leg Raise', 'core', 4.5, 3, 60, true, 12),
  d('russian-twist', 'Russian Twist', 'core', 4.0, 2, 45, false, 20),
  d('mountain-climber', 'Mountain Climber', 'core', 8.0, 1, 45, true, 30),
  d('side-plank', 'Side Plank', 'core', 3.5, 1, 40, true, 0, 40),

  // Full body / conditioning
  d('burpee', 'Burpee', 'fullBody', 8.0, 3, 60, true, 12),
  d('kettlebell-swing', 'Kettlebell Swing', 'fullBody', 9.8, 2, 60, false, 20),
  d('clean-and-press', 'Clean & Press', 'fullBody', 8.0, 4, 120, false, 6),
  d('thruster', 'Thruster', 'fullBody', 8.0, 3, 90, false, 10),
  d('battle-rope', 'Battle Ropes', 'fullBody', 8.0, 1, 60, true, 0, 30),

  // Cardio (duration based)
  d('treadmill-run', 'Running', 'cardio', 9.8, 1, 60, true, 0, 900),
  d('brisk-walk', 'Brisk Walk', 'cardio', 4.3, 1, 30, true, 0, 1200),
  d('cycling', 'Cycling', 'cardio', 7.5, 1, 60, true, 0, 900),
  d('rowing', 'Rowing Machine', 'cardio', 7.0, 1, 60, true, 0, 600),
  d('elliptical', 'Elliptical', 'cardio', 5.0, 1, 60, true, 0, 900),
  d('stair-climber', 'Stair Climber', 'cardio', 9.0, 1, 60, true, 0, 600),
  d('jump-rope', 'Jump Rope', 'cardio', 12.3, 1, 45, true, 0, 300),
  d('hiit-circuit', 'HIIT Circuit', 'cardio', 10.0, 1, 60, true, 0, 480),
]

function d(
  id: string,
  name: string,
  group: MuscleGroup,
  met: number,
  tempoSec: number,
  restSec: number,
  bodyweight: boolean,
  defaultReps: number,
  defaultDurationSec?: number,
): ExerciseDef {
  return {
    id,
    name,
    group,
    met,
    tracking: defaultDurationSec ? 'duration' : 'reps',
    tempoSec,
    restSec,
    bodyweight,
    defaultReps,
    defaultDurationSec,
  }
}

const BY_ID = new Map(EXERCISES.map((e) => [e.id, e]))

export function getExercise(id: string): ExerciseDef | undefined {
  return BY_ID.get(id)
}

/** Fallback used for custom, user-typed exercises. */
export const CUSTOM_DEF: ExerciseDef = {
  id: 'custom',
  name: 'Custom exercise',
  group: 'fullBody',
  met: 5.0,
  tracking: 'reps',
  tempoSec: 3,
  restSec: 75,
  bodyweight: false,
  defaultReps: 10,
}

/** Definition for a user-typed exercise, so it still gets a calorie estimate. */
export function customDef(group: MuscleGroup, tracking: Tracking): ExerciseDef {
  const cardio = group === 'cardio'
  return {
    ...CUSTOM_DEF,
    group,
    tracking,
    met: cardio ? 7 : CUSTOM_DEF.met,
    restSec: cardio ? 45 : CUSTOM_DEF.restSec,
    defaultDurationSec: tracking === 'duration' ? 60 : undefined,
  }
}

export const GROUP_LABEL: Record<MuscleGroup, string> = {
  chest: 'Chest',
  back: 'Back',
  legs: 'Legs',
  shoulders: 'Shoulders',
  arms: 'Arms',
  core: 'Core',
  cardio: 'Cardio',
  fullBody: 'Full body',
}

export const GROUP_ORDER: MuscleGroup[] = [
  'chest', 'back', 'legs', 'shoulders', 'arms', 'core', 'fullBody', 'cardio',
]

export function searchExercises(query: string, group: MuscleGroup | 'all'): ExerciseDef[] {
  const q = query.trim().toLowerCase()
  return EXERCISES.filter((e) => {
    if (group !== 'all' && e.group !== group) return false
    if (!q) return true
    return e.name.toLowerCase().includes(q) || GROUP_LABEL[e.group].toLowerCase().includes(q)
  })
}
