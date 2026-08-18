import { useState } from 'react'
import { entryStats, todayKey } from '../lib/calc'
import { CUSTOM_DEF, GROUP_LABEL, getExercise } from '../lib/exercises'
import { displayToKg, fmtNumber, kgToDisplay, weightUnit } from '../lib/format'
import { uid } from '../lib/id'
import { GROUP_COLOR, tint } from '../lib/palette'
import type { Entry, ExerciseDef, LogSet, UnitSystem } from '../lib/types'
import { IconCheck, IconFlame, IconPlus, IconTrash } from './Icons'
import { Sheet, Stepper, TextInput } from './ui'

function makeSet(def: ExerciseDef, previous?: LogSet): LogSet {
  return {
    id: uid('s'),
    reps: previous?.reps ?? def.defaultReps,
    weightKg: previous?.weightKg ?? 0,
    durationSec: previous?.durationSec ?? def.defaultDurationSec ?? 0,
  }
}

export function newEntry(def: ExerciseDef, userId: string, name = def.name): Entry {
  return {
    id: uid('en'),
    userId,
    date: todayKey(),
    defId: def.id,
    name,
    group: def.group,
    tracking: def.tracking,
    sets: [makeSet(def), makeSet(def), makeSet(def)],
    createdAt: Date.now(),
  }
}

/** Add or edit one exercise: its sets, reps and weight. */
export function LogSheet({
  entry, units, bodyWeightKg, onSave, onDelete, onClose,
}: {
  entry: Entry
  units: UnitSystem
  bodyWeightKg: number
  onSave: (entry: Entry) => void
  onDelete?: () => void
  onClose: () => void
}) {
  const [draft, setDraft] = useState<Entry>(entry)
  const def = getExercise(draft.defId) ?? CUSTOM_DEF
  const timed = draft.tracking === 'duration'
  const stats = entryStats(draft, bodyWeightKg)

  const patchSet = (id: string, changes: Partial<LogSet>) =>
    setDraft((d) => ({ ...d, sets: d.sets.map((s) => (s.id === id ? { ...s, ...changes } : s)) }))

  return (
    <Sheet
      title={draft.name}
      subtitle={GROUP_LABEL[draft.group]}
      onClose={onClose}
      footer={
        <>
          {onDelete ? (
            <button type="button" className="btn btn--danger" onClick={onDelete} aria-label="Delete">
              <IconTrash />
            </button>
          ) : null}
          <button
            type="button"
            className="btn btn--primary"
            disabled={draft.sets.length === 0}
            onClick={() => onSave(draft)}
          >
            <IconCheck />
            Save
          </button>
        </>
      }
    >
      {draft.defId === 'custom' ? (
        <TextInput
          value={draft.name}
          onChange={(name) => setDraft((d) => ({ ...d, name }))}
          maxLength={40}
          aria-label="Exercise name"
        />
      ) : null}

      <input
        className="input"
        type="date"
        value={draft.date}
        max={todayKey()}
        onChange={(e) => setDraft((d) => ({ ...d, date: e.target.value || todayKey() }))}
        aria-label="Date"
      />

      <div className="set-row set-row__head">
        <span>Set</span>
        <span>{timed ? 'Seconds' : 'Reps'}</span>
        <span>{weightUnit(units)}</span>
        <span />
      </div>

      {draft.sets.map((set, i) => (
        <div className="set-row" key={set.id}>
          <span className="set-row__index">{i + 1}</span>
          {timed ? (
            <Stepper
              value={set.durationSec}
              onChange={(durationSec) => patchSet(set.id, { durationSec })}
              step={15}
              max={7200}
              ariaLabel={`Set ${i + 1} seconds`}
            />
          ) : (
            <Stepper
              value={set.reps}
              onChange={(reps) => patchSet(set.id, { reps })}
              max={500}
              ariaLabel={`Set ${i + 1} reps`}
            />
          )}
          <Stepper
            value={Math.round(kgToDisplay(set.weightKg, units) * 10) / 10}
            onChange={(value) => patchSet(set.id, { weightKg: displayToKg(value, units) })}
            step={units === 'metric' ? 2.5 : 5}
            max={2000}
            decimals={1}
            ariaLabel={`Set ${i + 1} weight`}
          />
          <button
            type="button"
            className="btn btn--icon btn--quiet"
            onClick={() => setDraft((d) => ({ ...d, sets: d.sets.filter((s) => s.id !== set.id) }))}
            aria-label={`Remove set ${i + 1}`}
            disabled={draft.sets.length === 1}
          >
            <IconTrash style={{ width: 15, height: 15 }} />
          </button>
        </div>
      ))}

      <button
        type="button"
        className="btn btn--ghost btn--block"
        onClick={() => setDraft((d) => ({ ...d, sets: [...d.sets, makeSet(def, d.sets.at(-1))] }))}
      >
        <IconPlus />
        Add set
      </button>

      <div className="row row--wrap" style={{ gap: 8 }}>
        <span
          className="chip"
          style={{ background: tint(GROUP_COLOR[draft.group]), color: GROUP_COLOR[draft.group] }}
        >
          {stats.sets} sets
        </span>
        <span className="chip chip--flame">
          <IconFlame style={{ width: 13, height: 13 }} />
          {fmtNumber(stats.kcal)} kcal
        </span>
        {stats.volumeKg > 0 ? (
          <span className="chip chip--sky">{fmtNumber(kgToDisplay(stats.volumeKg, units))} {weightUnit(units)} total</span>
        ) : null}
      </div>
    </Sheet>
  )
}
