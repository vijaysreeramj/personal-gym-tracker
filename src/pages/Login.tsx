import { useState } from 'react'
import { IconDumbbell, IconPlus, IconTrash } from '../components/Icons'
import { ConfirmDialog, Sheet, TextInput } from '../components/ui'
import { pluralize } from '../lib/format'
import type { User } from '../lib/types'
import { useStore } from '../state/store'

/** User picker. Profiles live on this device — no passwords, no server. */
export function Login() {
  const { state, addUser, login, deleteUser } = useStore()
  const [adding, setAdding] = useState(state.users.length === 0)
  const [name, setName] = useState('')
  const [pendingDelete, setPendingDelete] = useState<User | null>(null)

  const create = () => {
    addUser(name)
    setName('')
    setAdding(false)
  }

  return (
    <div className="login">
      <div className="login__mark"><IconDumbbell /></div>
      <h1>Gym Tracker</h1>
      <p className="muted small">Who's training?</p>

      <ul className="login__users">
        {state.users.map((user) => (
          <li key={user.id} className="login__user">
            <button type="button" className="login__pick" onClick={() => login(user.id)}>
              <span className="login__avatar">{initial(user.name)}</span>
              <span className="col grow">
                <span className="strong">{user.name}</span>
                <span className="tiny faint">
                  {pluralize(state.entries.filter((e) => e.userId === user.id).length, 'entry', 'entries')}
                </span>
              </span>
            </button>
            <button
              type="button"
              className="btn btn--icon btn--quiet"
              onClick={() => setPendingDelete(user)}
              aria-label={`Delete ${user.name}`}
            >
              <IconTrash />
            </button>
          </li>
        ))}
      </ul>

      <button type="button" className="btn btn--primary btn--block" onClick={() => setAdding(true)}>
        <IconPlus />
        New user
      </button>

      {adding ? (
        <Sheet
          title="New user"
          onClose={() => setAdding(false)}
          footer={
            <button type="button" className="btn btn--primary btn--block" disabled={!name.trim()} onClick={create}>
              Create
            </button>
          }
        >
          <TextInput
            value={name}
            onChange={setName}
            placeholder="Name"
            autoFocus
            maxLength={24}
            onKeyDown={(e) => {
              if (e.key === 'Enter' && name.trim()) create()
            }}
          />
          <p className="tiny faint">Height, weight and goal come next, on the Profile tab.</p>
        </Sheet>
      ) : null}

      {pendingDelete ? (
        <ConfirmDialog
          title={`Delete ${pendingDelete.name}?`}
          message="Their workouts and weigh-ins go too."
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deleteUser(pendingDelete.id)
            setPendingDelete(null)
          }}
        />
      ) : null}
    </div>
  )
}

export function initial(name: string): string {
  return name.trim().charAt(0).toUpperCase() || '?'
}
