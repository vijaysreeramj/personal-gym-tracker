import type { SVGProps } from 'react'

/** Stroke icons drawn on a 24×24 grid, sized by CSS so they inherit colour. */
type IconProps = SVGProps<SVGSVGElement>

function Svg({ children, ...rest }: IconProps) {
  return (
    <svg
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={1.9}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
      {...rest}
    >
      {children}
    </svg>
  )
}


export const IconDumbbell = (p: IconProps) => (
  <Svg {...p}>
    <path d="M6.5 8.5v7M3.5 10v4M17.5 8.5v7M20.5 10v4M6.5 12h11" />
  </Svg>
)


export const IconApple = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 8.5c-1-1.6-2.7-2.3-4.3-1.7C5.6 7.6 4.6 10 5.3 13c.7 2.9 2.9 6 4.7 6 .8 0 1.3-.4 2-.4s1.2.4 2 .4c1.8 0 4-3.1 4.7-6 .7-3-.3-5.4-2.4-6.2-1.6-.6-3.3.1-4.3 1.7z" />
    <path d="M12 8.5c.2-1.6 1.3-3 2.9-3.5" />
  </Svg>
)

export const IconUser = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="8" r="3.6" /><path d="M4.8 20c.9-3.4 3.7-5.2 7.2-5.2s6.3 1.8 7.2 5.2" /></Svg>
)

export const IconPlus = (p: IconProps) => <Svg {...p}><path d="M12 5v14M5 12h14" /></Svg>
export const IconMinus = (p: IconProps) => <Svg {...p}><path d="M5 12h14" /></Svg>
export const IconClose = (p: IconProps) => <Svg {...p}><path d="M6 6l12 12M18 6L6 18" /></Svg>
export const IconCheck = (p: IconProps) => <Svg {...p}><path d="M5 13l4.5 4.5L19 7" /></Svg>
export const IconChevronRight = (p: IconProps) => <Svg {...p}><path d="M9 5l7 7-7 7" /></Svg>
export const IconSearch = (p: IconProps) => (
  <Svg {...p}><circle cx="11" cy="11" r="6.5" /><path d="M16 16l4 4" /></Svg>
)
export const IconEdit = (p: IconProps) => (
  <Svg {...p}><path d="M4 20h4L20 8l-4-4L4 16z" /><path d="M14 6l4 4" /></Svg>
)
export const IconTrash = (p: IconProps) => (
  <Svg {...p}><path d="M4 7h16M9 7V5h6v2M6 7l1 13h10l1-13M10 11v6M14 11v6" /></Svg>
)
export const IconFlame = (p: IconProps) => (
  <Svg {...p}>
    <path d="M12 3s5 4.2 5 9a5 5 0 0 1-10 0c0-2 .8-3.4 1.6-4.4C9.6 6.3 12 5.5 12 3z" />
    <path d="M12 20a2.6 2.6 0 0 0 2.6-2.6c0-1.7-2.6-3.6-2.6-3.6s-2.6 1.9-2.6 3.6A2.6 2.6 0 0 0 12 20z" />
  </Svg>
)
export const IconDrop = (p: IconProps) => (
  <Svg {...p}><path d="M12 3.5c3 3.6 5.5 6.3 5.5 9.4A5.5 5.5 0 0 1 6.5 13c0-3.1 2.5-5.8 5.5-9.5z" /></Svg>
)
export const IconScale = (p: IconProps) => (
  <Svg {...p}>
    <rect x="3.5" y="5" width="17" height="14" rx="3" />
    <path d="M8.5 12a3.5 3.5 0 0 1 7 0M12 12v3" />
  </Svg>
)
export const IconSun = (p: IconProps) => (
  <Svg {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 3v2M12 19v2M3 12h2M19 12h2M5.6 5.6l1.4 1.4M17 17l1.4 1.4M18.4 5.6 17 7M7 17l-1.4 1.4" />
  </Svg>
)
export const IconMoon = (p: IconProps) => (
  <Svg {...p}><path d="M20 14.5A8 8 0 0 1 9.5 4a8.2 8.2 0 1 0 10.5 10.5z" /></Svg>
)
export const IconMonitor = (p: IconProps) => (
  <Svg {...p}><rect x="3" y="4.5" width="18" height="12" rx="2" /><path d="M9 20h6M12 16.5V20" /></Svg>
)
export const IconDownload = (p: IconProps) => (
  <Svg {...p}><path d="M12 4v10m0 0 4-4m-4 4-4-4M5 19h14" /></Svg>
)

/* ---------------------------------------------------------------- Muscle groups */

export const IconChest = (p: IconProps) => (
  <Svg {...p}><path d="M3.5 7.5c2.5-1.5 5-1.5 8.5-1.5s6 0 8.5 1.5c0 4-1.5 5.5-4 5.5-2 0-3-1-4.5-1s-2.5 1-4.5 1c-2.5 0-4-1.5-4-5.5z" /><path d="M12 6v6.5" /></Svg>
)
export const IconBack = (p: IconProps) => (
  <Svg {...p}><path d="M12 3v18" /><path d="M12 6.5 6 9v4l6 2.5M12 6.5 18 9v4l-6 2.5" /></Svg>
)
export const IconLegs = (p: IconProps) => (
  <Svg {...p}><path d="M8 3.5h8l-.6 6.5c-.3 3-1.4 5-1.4 10.5M8 3.5l.6 6.5c.3 3 1.4 5 1.4 10.5" /></Svg>
)
export const IconShoulders = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="7" r="3" /><path d="M4 20c0-4 3.6-7 8-7s8 3 8 7" /></Svg>
)
export const IconArms = (p: IconProps) => (
  <Svg {...p}><path d="M5 6v5a4 4 0 0 0 4 4h3" /><rect x="13" y="11.5" width="7" height="7" rx="2" /></Svg>
)
export const IconCore = (p: IconProps) => (
  <Svg {...p}><rect x="7" y="4" width="10" height="16" rx="4" /><path d="M7 9.5h10M7 14.5h10M12 4v16" /></Svg>
)
export const IconBody = (p: IconProps) => (
  <Svg {...p}><circle cx="12" cy="5" r="2.4" /><path d="M12 7.5V15M6.5 10.5h11M9.5 21l2.5-6 2.5 6" /></Svg>
)
export const IconRun = (p: IconProps) => (
  <Svg {...p}><circle cx="14" cy="4.8" r="2.2" /><path d="M13 8 9.5 11l1.5 3.5-2 5.5M11 14.5l4 1 1.5 4M13 8l4 2.5M9.5 11 5.5 12" /></Svg>
)
