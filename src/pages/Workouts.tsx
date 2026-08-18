import { useMemo, useState } from 'react'
import { BarChart } from '../components/charts'
import { GROUP_ICON } from '../components/groups'
import { IconChevronRight, IconEdit, IconFlame, IconPlus, IconSearch } from '../components/Icons'
import { CustomSheet } from '../components/CustomSheet'
import { LogSheet, newEntry } from '../components/LogSheet'
import { Card, ConfirmDialog, EmptyState, Sheet } from '../components/ui'
import { entryStats, todayKey } from '../lib/calc'
import { EXERCISES, GROUP_LABEL, GROUP_ORDER } from '../lib/exercises'
import { fmtDateLabel, fmtNumber, fmtSeconds, fmtWeekday, fmtWeight, weightUnit } from '../lib/format'
import { GROUP_COLOR, tint } from '../lib/palette'
import { byDate, dailySeries, entriesFor, recent, setsPerGroup, streak, totals } from '../lib/selectors'
import type { Entry, MuscleGroup } from '../lib/types'
import { useStore } from '../state/store'

export function Workouts() {
  const { state, user, saveEntry, deleteEntry } = useStore()
  const units = state.settings.units
  const bodyWeight = user?.weightKg ?? 70

  const [group, setGroup] = useState<MuscleGroup | null>(null)
  const [custom, setCustom] = useState<{ group?: MuscleGroup; name?: string } | null>(null)
  const [editing, setEditing] = useState<Entry | null>(null)
  const [pendingDelete, setPendingDelete] = useState<Entry | null>(null)

  const mine = useMemo(() => entriesFor(state.entries, user?.id ?? null), [state.entries, user?.id])
  const week = useMemo(() => totals(mine, bodyWeight, 7), [mine, bodyWeight])
  const perGroup = useMemo(() => setsPerGroup(recent(mine, 7), bodyWeight), [mine, bodyWeight])
  const series = useMemo(() => dailySeries(mine, bodyWeight, 7), [mine, bodyWeight])
  const days = useMemo(() => byDate(mine).slice(0, 14), [mine])
  const days7 = useMemo(() => streak(mine), [mine])

  return (
    <div className="page">
      <div className="row row--wrap" style={{ gap: 8 }}>
        <span className="chip chip--flame"><IconFlame style={{ width: 13, height: 13 }} />{fmtNumber(week.kcal)} kcal</span>
        <span className="chip chip--brand">{week.sets} sets</span>
        <span className="chip chip--lime">{days7} day streak</span>
        <span className="chip chip--outline">7 days</span>
      </div>

      <Card>
        <BarChart
          data={series.map((d) => ({
            label: fmtWeekday(d.key),
            value: Math.round(d.kcal),
            highlight: d.key === todayKey(),
          }))}
          unit=" kcal"
        />
      </Card>

      <h2 style={{ margin: '4px 2px 0' }}>Add workout</h2>
      <div className="groups">
        {GROUP_ORDER.map((g) => {
          const Icon = GROUP_ICON[g]
          return (
            <button key={g} type="button" className="group-tile" onClick={() => setGroup(g)}>
              <span
                className="group-tile__icon"
                style={{ background: tint(GROUP_COLOR[g]), color: GROUP_COLOR[g] }}
              >
                <Icon />
              </span>
              <span className="group-tile__name">{GROUP_LABEL[g]}</span>
              <span className="group-tile__meta">{perGroup[g]} sets</span>
            </button>
          )
        })}
      </div>

      <button type="button" className="btn btn--ghost btn--block" onClick={() => setCustom({})}>
        <IconEdit />
        Type your own exercise
      </button>

      <h2 style={{ margin: '6px 2px 0' }}>History</h2>
      {days.length === 0 ? (
        <Card>
          <EmptyState
            icon={<IconPlus />}
            title="Nothing logged"
            message="Pick a muscle group above to add your first exercise."
          />
        </Card>
      ) : (
        days.map(({ date, items }) => (
          <div key={date} className="stack stack--tight">
            <div className="section-head">
              <h3>{fmtDateLabel(date)}</h3>
              <span className="tiny faint">
                {fmtNumber(items.reduce((sum, e) => sum + entryStats(e, bodyWeight).kcal, 0))} kcal
              </span>
            </div>
            <ul className="card card--flush list">
              {items.map((entry) => {
                const s = entryStats(entry, bodyWeight)
                return (
                  <li key={entry.id}>
                    <button type="button" className="list__item list__item--tap" onClick={() => setEditing(entry)}>
                      <span className="group-dot" style={{ background: GROUP_COLOR[entry.group] }} />
                      <span className="grow col">
                        <span className="strong small truncate">{entry.name}</span>
                        <span className="tiny faint">{summary(entry, units)}</span>
                      </span>
                      <span className="tiny faint num">{fmtNumber(s.kcal)} kcal</span>
                      <IconChevronRight style={{ width: 16, height: 16, color: 'var(--text-faint)' }} />
                    </button>
                  </li>
                )
              })}
            </ul>
          </div>
        ))
      )}

      {group ? (
        <ExerciseList
          group={group}
          onClose={() => setGroup(null)}
          onPick={(entry) => {
            setGroup(null)
            setEditing(entry)
          }}
          onCustom={(name) => {
            setCustom({ group, name })
            setGroup(null)
          }}
          userId={user?.id ?? ''}
        />
      ) : null}

      {custom ? (
        <CustomSheet
          group={custom.group}
          initialName={custom.name}
          userId={user?.id ?? ''}
          onClose={() => setCustom(null)}
          onAdd={(entry) => {
            setCustom(null)
            setEditing(entry)
          }}
        />
      ) : null}

      {editing ? (
        <LogSheet
          entry={editing}
          units={units}
          bodyWeightKg={bodyWeight}
          onClose={() => setEditing(null)}
          onSave={(entry) => {
            saveEntry(entry)
            setEditing(null)
          }}
          onDelete={
            state.entries.some((e) => e.id === editing.id) ? () => setPendingDelete(editing) : undefined
          }
        />
      ) : null}

      {pendingDelete ? (
        <ConfirmDialog
          title={`Delete ${pendingDelete.name}?`}
          message="This entry will be removed."
          onCancel={() => setPendingDelete(null)}
          onConfirm={() => {
            deleteEntry(pendingDelete.id)
            setPendingDelete(null)
            setEditing(null)
          }}
        />
      ) : null}
    </div>
  )
}

/** Exercises inside one muscle group, plus a custom fallback. */
function ExerciseList({
  group, userId, onPick, onCustom, onClose,
}: {
  group: MuscleGroup
  userId: string
  onPick: (entry: Entry) => void
  onCustom: (name: string) => void
  onClose: () => void
}) {
  const [query, setQuery] = useState('')
  const q = query.trim().toLowerCase()
  const list = EXERCISES.filter((e) => e.group === group && (!q || e.name.toLowerCase().includes(q)))

  return (
    <Sheet title={GROUP_LABEL[group]} onClose={onClose}>
      <span className="input-group">
        <span className="input-group__icon"><IconSearch style={{ width: 16, height: 16 }} /></span>
        <input
          className="input"
          style={{ borderRadius: '0 12px 12px 0' }}
          placeholder="Search"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
      </span>

      <ul className="card card--flush list">
        {list.map((def) => (
          <li key={def.id}>
            <button
              type="button"
              className="list__item list__item--tap"
              onClick={() => onPick(newEntry(def, userId))}
            >
              <span className="grow strong small">{def.name}</span>
              <IconPlus style={{ width: 18, height: 18, color: 'var(--brand)' }} />
            </button>
          </li>
        ))}
      </ul>

      {list.length === 0 ? <p className="small muted">Nothing matches “{query.trim()}”.</p> : null}

      <button type="button" className="btn btn--ghost btn--block" onClick={() => onCustom(query.trim())}>
        <IconEdit />
        {q ? `Add “${query.trim()}” myself` : 'Type your own'}
      </button>
    </Sheet>
  )
}

function summary(entry: Entry, units: 'metric' | 'imperial'): string {
  if (entry.tracking === 'duration') {
    return entry.sets.map((s) => fmtSeconds(s.durationSec)).join(' · ')
  }
  const loads = new Set(entry.sets.map((s) => s.weightKg))
  const reps = new Set(entry.sets.map((s) => s.reps))
  if (loads.size === 1 && reps.size === 1) {
    const [load] = [...loads]
    return `${entry.sets.length} × ${entry.sets[0].reps}${load > 0 ? ` · ${fmtWeight(load, units)} ${weightUnit(units)}` : ''}`
  }
  return entry.sets
    .map((s) => (s.weightKg > 0 ? `${s.reps}×${fmtWeight(s.weightKg, units)}` : `${s.reps}`))
    .join(' · ')
}
