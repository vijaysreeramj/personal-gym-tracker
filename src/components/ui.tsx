import {
  useEffect, useId, useRef, useState,
  type ChangeEvent, type HTMLAttributes, type InputHTMLAttributes, type ReactNode,
} from 'react'
import { IconClose, IconMinus, IconPlus } from './Icons'

export type Tone = 'brand' | 'lime' | 'flame' | 'sky' | 'gold' | 'danger'

/* ---------------------------------------------------------------- Card */

export function Card(
  { children, className = '', ...rest }: { children: ReactNode; className?: string } & HTMLAttributes<HTMLDivElement>,
) {
  return <div className={`card ${className}`} {...rest}>{children}</div>
}

/* ---------------------------------------------------------------- Inputs */

export function Field({
  label, hint, children, id,
}: { label: string; hint?: string; children: ReactNode; id?: string }) {
  return (
    <label className="field" htmlFor={id}>
      <span className="field__label">{label}</span>
      {children}
      {hint ? <span className="field__hint">{hint}</span> : null}
    </label>
  )
}

export function TextInput({
  value, onChange, ...rest
}: { value: string; onChange: (value: string) => void } & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange'>) {
  return (
    <input
      className="input"
      value={value}
      onChange={(e: ChangeEvent<HTMLInputElement>) => onChange(e.target.value)}
      {...rest}
    />
  )
}

/** Numeric input that keeps an empty field usable while typing (no snap-to-zero). */
export function NumberInput({
  value, onChange, suffix, min = 0, max = 9999, step = 1, decimals = 0, ...rest
}: {
  value: number
  onChange: (value: number) => void
  suffix?: string
  min?: number
  max?: number
  step?: number
  decimals?: number
} & Omit<InputHTMLAttributes<HTMLInputElement>, 'value' | 'onChange' | 'min' | 'max' | 'step'>) {
  const [draft, setDraft] = useDraft(value, decimals)

  const commit = (raw: string) => {
    const parsed = Number.parseFloat(raw)
    if (Number.isNaN(parsed)) {
      setDraft(format(value, decimals))
      return
    }
    const clamped = Math.min(max, Math.max(min, parsed))
    onChange(round(clamped, decimals))
    setDraft(format(clamped, decimals))
  }

  const field = (
    <input
      className="input num"
      type="number"
      inputMode={decimals > 0 ? 'decimal' : 'numeric'}
      value={draft}
      step={step}
      min={min}
      max={max}
      onChange={(e) => setDraft(e.target.value)}
      onBlur={(e) => commit(e.target.value)}
      {...rest}
    />
  )

  if (!suffix) return field
  return (
    <span className="input-group">
      {field}
      <span className="input-group__suffix">{suffix}</span>
    </span>
  )
}

/** Compact −/value/+ control, sized for thumbs. */
export function Stepper({
  value, onChange, min = 0, max = 999, step = 1, decimals = 0, ariaLabel,
}: {
  value: number
  onChange: (value: number) => void
  min?: number
  max?: number
  step?: number
  decimals?: number
  ariaLabel: string
}) {
  const [draft, setDraft] = useDraft(value, decimals)

  const set = (next: number) => {
    const clamped = round(Math.min(max, Math.max(min, next)), decimals)
    onChange(clamped)
    setDraft(format(clamped, decimals))
  }

  return (
    <span className="stepper">
      <button type="button" className="stepper__btn" onClick={() => set(value - step)} aria-label={`Decrease ${ariaLabel}`}>
        <IconMinus style={{ width: 15, height: 15 }} />
      </button>
      <input
        className="stepper__input"
        type="number"
        inputMode={decimals > 0 ? 'decimal' : 'numeric'}
        aria-label={ariaLabel}
        value={draft}
        onChange={(e) => setDraft(e.target.value)}
        onBlur={(e) => {
          const parsed = Number.parseFloat(e.target.value)
          if (Number.isNaN(parsed)) setDraft(format(value, decimals))
          else set(parsed)
        }}
      />
      <button type="button" className="stepper__btn" onClick={() => set(value + step)} aria-label={`Increase ${ariaLabel}`}>
        <IconPlus style={{ width: 15, height: 15 }} />
      </button>
    </span>
  )
}

/** Editable text mirror of a numeric value. Typing is never fought by the parent,
 *  but a value changed elsewhere (a reset, a unit switch) still flows back in. */
function useDraft(value: number, decimals: number) {
  const formatted = format(value, decimals)
  const [draft, setDraft] = useState(formatted)
  const last = useRef(formatted)

  useEffect(() => {
    if (formatted !== last.current) {
      last.current = formatted
      setDraft(formatted)
    }
  }, [formatted])

  const set = (next: string) => {
    last.current = next
    setDraft(next)
  }
  return [draft, set] as const
}

function format(value: number, decimals: number): string {
  return decimals > 0 ? String(round(value, decimals)) : String(Math.round(value))
}

function round(value: number, decimals: number): number {
  const f = 10 ** decimals
  return Math.round(value * f) / f
}

/* ---------------------------------------------------------------- Segmented */

export function Segmented<T extends string>({
  value, options, onChange, ariaLabel,
}: {
  value: T
  options: { value: T; label: string; icon?: ReactNode }[]
  onChange: (value: T) => void
  ariaLabel?: string
}) {
  return (
    <div className="segmented" role="group" aria-label={ariaLabel}>
      {options.map((opt) => (
        <button
          key={opt.value}
          type="button"
          className="segmented__item"
          aria-pressed={value === opt.value}
          onClick={() => onChange(opt.value)}
        >
          {opt.icon}
          {opt.label}
        </button>
      ))}
    </div>
  )
}

/* ---------------------------------------------------------------- Sheet */

export function Sheet({
  title, subtitle, onClose, children, footer,
}: {
  title: string
  subtitle?: string
  onClose: () => void
  children: ReactNode
  footer?: ReactNode
}) {
  const labelId = useId()
  useLockBodyScroll()
  useEscape(onClose)

  return (
    <div
      className="overlay"
      role="dialog"
      aria-modal="true"
      aria-labelledby={labelId}
      onMouseDown={(e) => { if (e.target === e.currentTarget) onClose() }}
    >
      <div className="sheet">
        <span className="sheet__grip" />
        <div className="sheet__head">
          <div className="col">
            <h2 id={labelId}>{title}</h2>
            {subtitle ? <span className="tiny faint">{subtitle}</span> : null}
          </div>
          <button type="button" className="btn btn--icon btn--ghost" onClick={onClose} aria-label="Close">
            <IconClose />
          </button>
        </div>
        <div className="sheet__body">{children}</div>
        {footer ? <div className="sheet__foot">{footer}</div> : null}
      </div>
    </div>
  )
}

export function ConfirmDialog({
  title, message, confirmLabel = 'Delete', onConfirm, onCancel, destructive = true,
}: {
  title: string
  message: string
  confirmLabel?: string
  onConfirm: () => void
  onCancel: () => void
  destructive?: boolean
}) {
  useLockBodyScroll()
  useEscape(onCancel)

  return (
    <div
      className="overlay overlay--center"
      role="dialog"
      aria-modal="true"
      onMouseDown={(e) => { if (e.target === e.currentTarget) onCancel() }}
    >
      <div className="dialog">
        <h2>{title}</h2>
        <p className="small muted">{message}</p>
        <div className="row" style={{ marginTop: 10 }}>
          <button type="button" className="btn btn--ghost grow" onClick={onCancel}>Cancel</button>
          <button
            type="button"
            className={`btn grow ${destructive ? 'btn--danger' : 'btn--primary'}`}
            onClick={onConfirm}
          >
            {confirmLabel}
          </button>
        </div>
      </div>
    </div>
  )
}

/* ---------------------------------------------------------------- Misc */

export function EmptyState({
  icon, title, message, action,
}: { icon: ReactNode; title: string; message: string; action?: ReactNode }) {
  return (
    <div className="empty">
      <span className="empty__icon">{icon}</span>
      <h3>{title}</h3>
      <p className="small muted" style={{ maxWidth: 280 }}>{message}</p>
      {action}
    </div>
  )
}

export function Meter({ value, max, tone = 'brand' }: { value: number; max: number; tone?: Tone }) {
  const pct = max > 0 ? Math.min(100, (value / max) * 100) : 0
  return (
    <div className="meter">
      <div className="meter__fill" style={{ width: `${pct}%`, background: `var(--${tone})` }} />
    </div>
  )
}

function useEscape(onEscape: () => void) {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onEscape()
    }
    window.addEventListener('keydown', onKey)
    return () => window.removeEventListener('keydown', onKey)
  }, [onEscape])
}

function useLockBodyScroll() {
  useEffect(() => {
    const previous = document.body.style.overflow
    document.body.style.overflow = 'hidden'
    return () => { document.body.style.overflow = previous }
  }, [])
}
