/* ------------------------------------------------------------------ *
 * Bar chart — used for daily calories, sets and volume.
 * ------------------------------------------------------------------ */

export interface BarDatum {
  label: string
  value: number
  highlight?: boolean
}

export function BarChart({
  data, unit = '', formatValue,
}: {
  data: BarDatum[]
  unit?: string
  formatValue?: (value: number) => string
}) {
  const max = Math.max(1, ...data.map((d) => d.value))

  return (
    <div>
      <div className="bars" style={{ gridTemplateColumns: `repeat(${data.length}, minmax(0, 1fr))` }}>
        {data.map((d, i) => {
          const pct = (d.value / max) * 100
          const title = `${d.label}: ${formatValue ? formatValue(d.value) : Math.round(d.value)}${unit}`
          return (
            <div className="bars__col" key={`${d.label}-${i}`} title={title}>
              <div
                className={`bars__bar ${d.value > 0 ? 'bars__bar--on' : ''}`}
                style={{
                  height: `${Math.max(d.value > 0 ? 6 : 3, pct)}%`,
                  background: d.highlight && d.value > 0 ? 'var(--lime)' : undefined,
                }}
              />
              <span className="bars__label">{d.label}</span>
            </div>
          )
        })}
      </div>
    </div>
  )
}
