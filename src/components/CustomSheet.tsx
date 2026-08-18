import { useState } from 'react'
import { GROUP_LABEL, GROUP_ORDER, customDef } from '../lib/exercises'
import type { Entry, MuscleGroup, Tracking } from '../lib/types'
import { IconPlus } from './Icons'
import { newEntry } from './LogSheet'
import { Field, Segmented, Sheet, TextInput } from './ui'

/** For anything not in the library: type the name, pick a group, log it like any other. */
export function CustomSheet({
  group: initialGroup, userId, initialName = '', onAdd, onClose,
}: {
  group?: MuscleGroup
  userId: string
  initialName?: string
  onAdd: (entry: Entry) => void
  onClose: () => void
}) {
  const [name, setName] = useState(initialName)
  const [group, setGroup] = useState<MuscleGroup>(initialGroup ?? 'fullBody')
  const [tracking, setTracking] = useState<Tracking>(initialGroup === 'cardio' ? 'duration' : 'reps')

  const add = () => {
    const trimmed = name.trim()
    if (!trimmed) return
    onAdd(newEntry(customDef(group, tracking), userId, trimmed))
  }

  return (
    <Sheet
      title="Your own exercise"
      onClose={onClose}
      footer={
        <button type="button" className="btn btn--primary btn--block" disabled={!name.trim()} onClick={add}>
          <IconPlus />
          Add
        </button>
      }
    >
      <Field label="Name">
        <TextInput
          value={name}
          onChange={setName}
          placeholder="Sled push, farmer's walk…"
          autoFocus
          maxLength={40}
          onKeyDown={(e) => {
            if (e.key === 'Enter') add()
          }}
        />
      </Field>

      <Field label="Muscle group">
        <select className="select" value={group} onChange={(e) => setGroup(e.target.value as MuscleGroup)}>
          {GROUP_ORDER.map((g) => <option key={g} value={g}>{GROUP_LABEL[g]}</option>)}
        </select>
      </Field>

      <Field label="Count by" hint="Reps for lifts, time for holds and cardio.">
        <Segmented<Tracking>
          value={tracking}
          onChange={setTracking}
          ariaLabel="Count by"
          options={[{ value: 'reps', label: 'Reps' }, { value: 'duration', label: 'Time' }]}
        />
      </Field>
    </Sheet>
  )
}
