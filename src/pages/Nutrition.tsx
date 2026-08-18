import { useMemo, useState } from 'react'
import { IconDrop, IconPlus, IconScale } from '../components/Icons'
import { Card, Field, Meter, NumberInput, Segmented, Sheet } from '../components/ui'
import {
  BMI_BANDS, bmi, bmiBand, bodyFatPercent, clamp, healthyWeightRange, targetsFor, todayKey, weightTrend,
} from '../lib/calc'
import { FOODS } from '../lib/foods'
import { displayToKg, fmtNumber, fmtWeight, kgToDisplay, weightUnit } from '../lib/format'
import { tint } from '../lib/palette'
import { entriesFor, recent, totals } from '../lib/selectors'
import type { Goal, User } from '../lib/types'
import { useStore } from '../state/store'

export function Nutrition({ user }: { user: User }) {
  const { state, updateUser, weighIn } = useStore()
  const units = state.settings.units
  const [weighing, setWeighing] = useState(false)

  const mine = useMemo(() => entriesFor(state.entries, user.id), [state.entries, user.id])
  const myWeighIns = useMemo(() => state.weighIns.filter((w) => w.userId === user.id), [state.weighIns, user.id])
  const week = useMemo(() => totals(mine, user.weightKg, 7), [mine, user.weightKg])
  const weeklySets = useMemo(() => recent(mine, 7).length, [mine])
  const trend = useMemo(() => weightTrend(myWeighIns), [myWeighIns])

  const targets = useMemo(
    () => targetsFor(user, week.kcal / 7, week.sets, trend),
    [user, week.kcal, week.sets, trend],
  )

  const bmiValue = bmi(user.weightKg, user.heightCm)
  const band = bmiBand(bmiValue)
  const healthy = healthyWeightRange(user.heightCm)
  const marker = clamp(((bmiValue - 14) / 26) * 100, 0, 100)

  const proteinKcal = targets.proteinG * 4
  const carbsKcal = targets.carbsG * 4
  const fatKcal = targets.fatG * 9
  const macroKcal = proteinKcal + carbsKcal + fatKcal

  return (
    <div className="page">
      <Card>
        <div className="row row--between">
          <div className="col">
            <span className="card__label">BMI</span>
            <span className="big num">{bmiValue.toFixed(1)}</span>
          </div>
          <span className="chip" style={{ background: tint(band.color, 18), color: band.color }}>{band.label}</span>
        </div>

        <div className="bmi-scale" style={{ marginTop: 14 }}>
          <div className="bmi-scale__track">
            {BMI_BANDS.map((b) => (
              <span
                key={b.key}
                className="bmi-scale__seg"
                style={{
                  flex: Math.min(b.max, 40) - Math.max(b.min, 14),
                  background: b.color,
                  opacity: b.key === band.key ? 1 : 0.3,
                }}
              />
            ))}
          </div>
          <span className="bmi-scale__marker" style={{ left: `${marker}%` }} aria-hidden="true" />
          <div className="bmi-scale__ticks">
            <span>14</span><span>18.5</span><span>25</span><span>30</span><span>40</span>
          </div>
        </div>

        <div className="row row--between small" style={{ marginTop: 14 }}>
          <span className="muted">Weight</span>
          <span className="row" style={{ gap: 8 }}>
            <span className="num strong">{fmtWeight(user.weightKg, units)} {weightUnit(units)}</span>
            <button type="button" className="btn btn--sm btn--ghost" onClick={() => setWeighing(true)}>
              <IconPlus style={{ width: 14, height: 14 }} />
            </button>
          </span>
        </div>
        <div className="row row--between small">
          <span className="muted">Healthy range</span>
          <span className="num">{fmtWeight(healthy.minKg, units)}–{fmtWeight(healthy.maxKg, units)} {weightUnit(units)}</span>
        </div>
        <div className="row row--between small">
          <span className="muted">Body fat (est.)</span>
          <span className="num">{bodyFatPercent(bmiValue, user.age, user.sex).toFixed(0)}%</span>
        </div>
        {trend !== null ? (
          <div className="row row--between small">
            <span className="muted">Trend</span>
            <span className="num">{trend > 0 ? '+' : ''}{fmtWeight(trend, units, 2)} {weightUnit(units)}/wk</span>
          </div>
        ) : null}
      </Card>

      <Segmented<Goal>
        value={user.goal}
        onChange={(goal) => updateUser({ goal })}
        ariaLabel="Goal"
        options={[
          { value: 'lose', label: 'Lose fat' },
          { value: 'maintain', label: 'Maintain' },
          { value: 'gain', label: 'Build' },
        ]}
      />

      <Card className="card--accent">
        <span className="card__label">Daily target</span>
        <div className="row row--between" style={{ alignItems: 'flex-end' }}>
          <span className="big num">{fmtNumber(targets.kcal)}<span className="tile__unit">kcal</span></span>
          <span className="tiny" style={{ opacity: 0.85 }}>
            {fmtNumber(targets.maintenanceKcal)} maintenance
          </span>
        </div>
        <p className="tiny" style={{ opacity: 0.85, marginTop: 6 }}>{targets.note}</p>
      </Card>

      <div className="stack stack--tight">
        <Macro name="Protein" grams={targets.proteinG} kcal={proteinKcal} share={proteinKcal / macroKcal} tone="brand" />
        <Macro name="Carbs" grams={targets.carbsG} kcal={carbsKcal} share={carbsKcal / macroKcal} tone="sky" />
        <Macro name="Fat" grams={targets.fatG} kcal={fatKcal} share={fatKcal / macroKcal} tone="gold" />
      </div>

      <div className="tiles">
        <div className="tile tile--lime">
          <span className="tile__value num">{targets.fiberG}<span className="tile__unit">g</span></span>
          <span className="tile__label">Fibre</span>
        </div>
        <div className="tile tile--sky">
          <span className="tile__icon"><IconDrop /></span>
          <span className="tile__value num">{(targets.waterMl / 1000).toFixed(1)}<span className="tile__unit">L</span></span>
          <span className="tile__label">Water</span>
        </div>
      </div>

      <div className="row row--between" style={{ margin: '4px 2px 0' }}>
        <h2>Foods</h2>
        <span className="tiny faint">{weeklySets} exercises this week</span>
      </div>
      {FOODS.map((section) => (
        <Card key={section.macro}>
          <span className="card__label">{section.macro}</span>
          <div className="row row--wrap" style={{ gap: 6, marginTop: 8 }}>
            {section.items.map((item) => (
              <span key={item} className={`chip chip--${section.tone}`}>{item}</span>
            ))}
          </div>
        </Card>
      ))}

      <p className="tiny faint" style={{ textAlign: 'center' }}>
        Estimates from MET values and the Mifflin-St Jeor equation. Not medical advice.
      </p>

      {weighing ? (
        <WeighInSheet
          currentKg={user.weightKg}
          units={units}
          onSave={(kg) => {
            weighIn(todayKey(), kg)
            setWeighing(false)
          }}
          onClose={() => setWeighing(false)}
        />
      ) : null}
    </div>
  )
}

function Macro({
  name, grams, kcal, share, tone,
}: {
  name: string
  grams: number
  kcal: number
  share: number
  tone: 'brand' | 'sky' | 'gold'
}) {
  return (
    <div className="macro-card">
      <div className="row row--between">
        <span className="strong">{name}</span>
        <span className="num strong" style={{ color: `var(--${tone})`, fontSize: '1.15rem' }}>
          {grams}<span className="tile__unit">g</span>
        </span>
      </div>
      <Meter value={share * 100} max={100} tone={tone} />
      <div className="row row--between tiny faint">
        <span>{fmtNumber(kcal)} kcal</span>
        <span>{Math.round(share * 100)}%</span>
      </div>
    </div>
  )
}

function WeighInSheet({
  currentKg, units, onSave, onClose,
}: {
  currentKg: number
  units: 'metric' | 'imperial'
  onSave: (kg: number) => void
  onClose: () => void
}) {
  const [value, setValue] = useState(() => Math.round(kgToDisplay(currentKg, units) * 10) / 10)

  return (
    <Sheet
      title="Weight"
      onClose={onClose}
      footer={
        <button type="button" className="btn btn--primary btn--block" onClick={() => onSave(displayToKg(value, units))}>
          <IconScale />
          Save
        </button>
      }
    >
      <Field label={weightUnit(units)}>
        <NumberInput
          value={value}
          onChange={setValue}
          min={20}
          max={units === 'metric' ? 400 : 880}
          step={0.1}
          decimals={1}
          suffix={weightUnit(units)}
          autoFocus
        />
      </Field>
    </Sheet>
  )
}
