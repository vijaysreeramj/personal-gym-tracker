import {
  createContext, useContext, useEffect, useMemo, useReducer, type ReactNode,
} from 'react'
import { todayKey } from '../lib/calc'
import { uid } from '../lib/id'
import { clearState, initialState, loadState, newUser, saveState } from '../lib/storage'
import type { AppState, Entry, Settings, User } from '../lib/types'

type Action =
  | { type: 'addUser'; name: string }
  | { type: 'updateUser'; patch: Partial<User> }
  | { type: 'deleteUser'; id: string }
  | { type: 'login'; id: string }
  | { type: 'logout' }
  | { type: 'saveEntry'; entry: Entry }
  | { type: 'deleteEntry'; id: string }
  | { type: 'weighIn'; date: string; weightKg: number }
  | { type: 'setSettings'; patch: Partial<Settings> }
  | { type: 'reset' }

function reducer(state: AppState, action: Action): AppState {
  switch (action.type) {
    case 'addUser': {
      const user = newUser(action.name.trim() || 'Me')
      return { ...state, users: [...state.users, user], activeUserId: user.id }
    }

    case 'updateUser': {
      const id = state.activeUserId
      if (!id) return state
      const next = { ...state, users: state.users.map((u) => (u.id === id ? { ...u, ...action.patch } : u)) }
      // Editing weight in the profile counts as today's weigh-in.
      return action.patch.weightKg === undefined ? next : withWeighIn(next, id, todayKey(), action.patch.weightKg)
    }

    case 'deleteUser':
      return {
        ...state,
        users: state.users.filter((u) => u.id !== action.id),
        entries: state.entries.filter((e) => e.userId !== action.id),
        weighIns: state.weighIns.filter((w) => w.userId !== action.id),
        activeUserId: state.activeUserId === action.id ? null : state.activeUserId,
      }

    case 'login':
      return { ...state, activeUserId: action.id }

    case 'logout':
      return { ...state, activeUserId: null }

    case 'saveEntry': {
      const exists = state.entries.some((e) => e.id === action.entry.id)
      return {
        ...state,
        entries: exists
          ? state.entries.map((e) => (e.id === action.entry.id ? action.entry : e))
          : [...state.entries, action.entry],
      }
    }

    case 'deleteEntry':
      return { ...state, entries: state.entries.filter((e) => e.id !== action.id) }

    case 'weighIn': {
      const id = state.activeUserId
      if (!id) return state
      const next = withWeighIn(state, id, action.date, action.weightKg)
      const latest = latestFor(next, id)
      return latest
        ? { ...next, users: next.users.map((u) => (u.id === id ? { ...u, weightKg: latest.weightKg } : u)) }
        : next
    }

    case 'setSettings':
      return { ...state, settings: { ...state.settings, ...action.patch } }

    case 'reset':
      return initialState()
  }
}

/** One weigh-in per user per day; logging again replaces it. */
function withWeighIn(state: AppState, userId: string, date: string, weightKg: number): AppState {
  const existing = state.weighIns.find((w) => w.userId === userId && w.date === date)
  const weighIns = existing
    ? state.weighIns.map((w) => (w === existing ? { ...w, weightKg } : w))
    : [...state.weighIns, { id: uid('w'), userId, date, weightKg }]
  return { ...state, weighIns: weighIns.sort((a, b) => (a.date < b.date ? -1 : 1)) }
}

function latestFor(state: AppState, userId: string) {
  const mine = state.weighIns.filter((w) => w.userId === userId)
  return mine.length ? mine.reduce((a, b) => (a.date >= b.date ? a : b)) : undefined
}

export interface Store {
  state: AppState
  /** The signed-in user, or null on the login screen. */
  user: User | null
  addUser: (name: string) => void
  updateUser: (patch: Partial<User>) => void
  deleteUser: (id: string) => void
  login: (id: string) => void
  logout: () => void
  saveEntry: (entry: Entry) => void
  deleteEntry: (id: string) => void
  weighIn: (date: string, weightKg: number) => void
  setSettings: (patch: Partial<Settings>) => void
  exportJson: () => string
  resetAll: () => void
}

const StoreContext = createContext<Store | null>(null)

export function StoreProvider({ children }: { children: ReactNode }) {
  const [state, dispatch] = useReducer(reducer, undefined, loadState)

  useEffect(() => {
    saveState(state)
  }, [state])

  const value = useMemo<Store>(() => ({
    state,
    user: state.users.find((u) => u.id === state.activeUserId) ?? null,
    addUser: (name) => dispatch({ type: 'addUser', name }),
    updateUser: (patch) => dispatch({ type: 'updateUser', patch }),
    deleteUser: (id) => dispatch({ type: 'deleteUser', id }),
    login: (id) => dispatch({ type: 'login', id }),
    logout: () => dispatch({ type: 'logout' }),
    saveEntry: (entry) => dispatch({ type: 'saveEntry', entry }),
    deleteEntry: (id) => dispatch({ type: 'deleteEntry', id }),
    weighIn: (date, weightKg) => dispatch({ type: 'weighIn', date, weightKg }),
    setSettings: (patch) => dispatch({ type: 'setSettings', patch }),
    exportJson: () => JSON.stringify(state, null, 2),
    resetAll: () => {
      clearState()
      dispatch({ type: 'reset' })
    },
  }), [state])

  return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore(): Store {
  const store = useContext(StoreContext)
  if (!store) throw new Error('useStore must be used inside <StoreProvider>')
  return store
}

/** Convenience for pages that only render when someone is signed in. */
export function useUser(): User {
  const { user } = useStore()
  if (!user) throw new Error('No active user')
  return user
}
