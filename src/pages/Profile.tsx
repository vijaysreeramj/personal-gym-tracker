import { useState } from 'react'
import {
  IconDownload, IconMonitor, IconMoon, IconSun, IconTrash, IconUser,
} from '../components/Icons'
import { Card, ConfirmDialog, Field, NumberInput, Segmented, TextInput } from '../components/ui'
import { initial } from './Login'
import { ACTIVITY_LABEL, GOAL_LABEL, bmr } from '../lib/calc'
import {
  cmToDisplay, displayToCm, displayToKg, fmtNumber, heightUnit, kgToDisplay, weightUnit,
} from '../lib/format'
import type { ActivityLevel, Goal, Sex, ThemeMode, UnitSystem, User } from '../lib/types'
import { useStore } from '../state/store'

export function Profile({ user }: { user: User }) {
  const { state, updateUser, deleteUser, logout, exportJson } = useStore()
  const units = state.settings.units
  const { setSettings } = useStore()
  const [pendingDelete, setPendingDelete] = useState(false)

  const download = () => {
    const blob = new Blob([exportJson()], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `gym-tracker-${new Date().toISOString().slice(0, 10)}.json`
    a.click()
    URL.revokeObjectURL(url)
  }

  return (
    <div className="page">
      <Card>
        <div className="row" style={{ gap: 12 }}>
          <span className="login__avatar">{initial(user.name)}</span>
          <div className="grow">
            <TextInput value={user.name} onChange={(name) => updateUser({ name })} maxLength={24} aria-label="Name" />
          </div>
        </div>
      </Card>

      <Card>
        <div className="stack">
          <div className="grid-2">
            <Field label="Age">
              <NumberInput value={user.age} onChange={(age) => updateUser({ age })} min={12} max={100} />
            </Field>
            <Field label="Sex">
              <select className="select" value={user.sex} onChange={(e) => updateUser({ sex: e.target.value as Sex })}>
                <option value="male">Male</option>
                <option value="female">Female</option>
              </select>
            </Field>
          </div>

          <div className="grid-2">
            <Field label={`Height (${heightUnit(units)})`}>
              <NumberInput
                value={Math.round(cmToDisplay(user.heightCm, units) * 10) / 10}
                onChange={(value) => updateUser({ heightCm: displayToCm(value, units) })}
                min={units === 'metric' ? 120 : 47}
                max={units === 'metric' ? 230 : 91}
                step={units === 'metric' ? 1 : 0.5}
                decimals={units === 'metric' ? 0 : 1}
              />
            </Field>
            <Field label={`Weight (${weightUnit(units)})`}>
              <NumberInput
                value={Math.round(kgToDisplay(user.weightKg, units) * 10) / 10}
                onChange={(value) => updateUser({ weightKg: displayToKg(value, units) })}
                min={units === 'metric' ? 30 : 66}
                max={units === 'metric' ? 300 : 660}
                step={0.5}
                decimals={1}
              />
            </Field>
          </div>

          <Field label="Activity">
            <select
              className="select"
              value={user.activityLevel}
              onChange={(e) => updateUser({ activityLevel: e.target.value as ActivityLevel })}
            >
              {(Object.keys(ACTIVITY_LABEL) as ActivityLevel[]).map((level) => (
                <option key={level} value={level}>{ACTIVITY_LABEL[level]}</option>
              ))}
            </select>
          </Field>

          <Field label="Goal">
            <select className="select" value={user.goal} onChange={(e) => updateUser({ goal: e.target.value as Goal })}>
              {(Object.keys(GOAL_LABEL) as Goal[]).map((goal) => (
                <option key={goal} value={goal}>{GOAL_LABEL[goal]}</option>
              ))}
            </select>
          </Field>

          <div className="row row--between small">
            <span className="muted">Resting metabolism</span>
            <span className="num">{fmtNumber(bmr(user))} kcal/day</span>
          </div>
        </div>
      </Card>

      <Card>
        <span className="card__label">Theme</span>
        <div style={{ marginTop: 8 }}>
          <Segmented<ThemeMode>
            value={state.settings.theme}
            onChange={(theme) => setSettings({ theme })}
            ariaLabel="Theme"
            options={[
              { value: 'light', label: 'Light', icon: <IconSun style={{ width: 15, height: 15 }} /> },
              { value: 'dark', label: 'Dark', icon: <IconMoon style={{ width: 15, height: 15 }} /> },
              { value: 'system', label: 'Auto', icon: <IconMonitor style={{ width: 15, height: 15 }} /> },
            ]}
          />
        </div>
      </Card>

      <Card>
        <span className="card__label">Units</span>
        <div style={{ marginTop: 8 }}>
          <Segmented<UnitSystem>
            value={units}
            onChange={(next) => setSettings({ units: next })}
            ariaLabel="Units"
            options={[
              { value: 'metric', label: 'kg / cm' },
              { value: 'imperial', label: 'lb / in' },
            ]}
          />
        </div>
      </Card>

      <div className="stack stack--tight">
        <button type="button" className="btn btn--ghost btn--block" onClick={logout}>
          <IconUser />
          Switch user
        </button>
        <button type="button" className="btn btn--ghost btn--block" onClick={download}>
          <IconDownload />
          Export data
        </button>
        <button type="button" className="btn btn--danger btn--block" onClick={() => setPendingDelete(true)}>
          <IconTrash />
          Delete this user
        </button>
      </div>

      <p className="tiny faint" style={{ textAlign: 'center' }}>
        Saved on this device only.
      </p>

      {pendingDelete ? (
        <ConfirmDialog
          title={`Delete ${user.name}?`}
          message="Workouts and weigh-ins go too."
          onCancel={() => setPendingDelete(false)}
          onConfirm={() => deleteUser(user.id)}
        />
      ) : null}
    </div>
  )
}
