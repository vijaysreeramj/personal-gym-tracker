import { useCallback, useEffect, useState } from 'react'

export const ROUTES = ['workouts', 'nutrition', 'profile'] as const
export type Route = (typeof ROUTES)[number]

function fromHash(): Route {
  const raw = window.location.hash.replace(/^#\/?/, '')
  return (ROUTES as readonly string[]).includes(raw) ? (raw as Route) : 'workouts'
}

/** Hash routing: deep-linkable, back-button friendly, no dependency. */
export function useRoute(): [Route, (route: Route) => void] {
  const [route, setRoute] = useState<Route>(fromHash)

  useEffect(() => {
    const onChange = () => setRoute(fromHash())
    window.addEventListener('hashchange', onChange)
    return () => window.removeEventListener('hashchange', onChange)
  }, [])

  const navigate = useCallback((next: Route) => {
    if (fromHash() === next) setRoute(next)
    else window.location.hash = `#/${next}`
  }, [])

  return [route, navigate]
}
