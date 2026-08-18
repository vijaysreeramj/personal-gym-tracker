import { useEffect } from 'react'
import { IconApple, IconDumbbell, IconMoon, IconSun, IconUser } from './components/Icons'
import { Login } from './pages/Login'
import { Nutrition } from './pages/Nutrition'
import { Profile } from './pages/Profile'
import { Workouts } from './pages/Workouts'
import { useStore } from './state/store'
import { useRoute, type Route } from './state/useRoute'
import { useTheme } from './state/useTheme'

const TABS: { route: Route; label: string; Icon: typeof IconDumbbell }[] = [
  { route: 'workouts', label: 'Workouts', Icon: IconDumbbell },
  { route: 'nutrition', label: 'Nutrition', Icon: IconApple },
  { route: 'profile', label: 'Profile', Icon: IconUser },
]

export default function App() {
  const { user, state, setSettings } = useStore()
  const [route, navigate] = useRoute()

  useTheme(state.settings.theme)

  useEffect(() => {
    window.scrollTo({ top: 0 })
  }, [route])

  if (!user) {
    return (
      <div className="app">
        <Login />
      </div>
    )
  }

  const dark = state.settings.theme === 'dark'
    || (state.settings.theme === 'system' && window.matchMedia('(prefers-color-scheme: dark)').matches)

  return (
    <div className="app">
      <header className="topbar">
        <div className="topbar__titles">
          <div className="topbar__eyebrow">{user.name}</div>
          <div className="topbar__title">{TABS.find((t) => t.route === route)?.label}</div>
        </div>
        <button
          type="button"
          className="btn btn--icon btn--ghost"
          aria-label={dark ? 'Light mode' : 'Dark mode'}
          onClick={() => setSettings({ theme: dark ? 'light' : 'dark' })}
        >
          {dark ? <IconSun /> : <IconMoon />}
        </button>
      </header>

      {route === 'workouts' ? <Workouts /> : route === 'nutrition' ? <Nutrition user={user} /> : <Profile user={user} />}

      <nav className="nav" aria-label="Tabs">
        {TABS.map(({ route: tab, label, Icon }) => (
          <button
            key={tab}
            type="button"
            className="nav__item"
            aria-current={route === tab ? 'page' : undefined}
            onClick={() => navigate(tab)}
          >
            <Icon />
            <span>{label}</span>
            <span className="nav__dot" />
          </button>
        ))}
      </nav>
    </div>
  )
}
