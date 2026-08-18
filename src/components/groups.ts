import type { ComponentType, SVGProps } from 'react'
import {
  IconArms, IconBack, IconBody, IconChest, IconCore, IconLegs, IconRun, IconShoulders,
} from './Icons'
import type { MuscleGroup } from '../lib/types'

/** One icon per muscle group, matching the palette in lib/palette.ts. */
export const GROUP_ICON: Record<MuscleGroup, ComponentType<SVGProps<SVGSVGElement>>> = {
  chest: IconChest,
  back: IconBack,
  legs: IconLegs,
  shoulders: IconShoulders,
  arms: IconArms,
  core: IconCore,
  fullBody: IconBody,
  cardio: IconRun,
}
