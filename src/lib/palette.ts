import type { MuscleGroup } from './types'

/** One CSS colour token per muscle group, reused by tiles, dots and chips. */
export const GROUP_COLOR: Record<MuscleGroup, string> = {
  chest: 'var(--brand)',
  back: 'var(--sky)',
  legs: 'var(--lime)',
  shoulders: 'var(--gold)',
  arms: 'var(--flame)',
  core: 'var(--violet)',
  cardio: 'var(--danger)',
  fullBody: 'var(--text-muted)',
}

/** Translucent wash of a colour, so glyphs stay readable in both themes. */
export function tint(color: string, percent = 16): string {
  return `color-mix(in srgb, ${color} ${percent}%, transparent)`
}
