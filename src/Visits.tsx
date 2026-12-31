import { useState } from 'react'
import { scaleLinear } from 'd3'
import { ChevronDown } from 'lucide-react'
import data from '../data/monthly.json'
import { type Park, fmt, months } from './core'
import { Select } from './shared'
export const byPark: Record<string, Record<string, number[]>> = data
export const source = 'https://catalog.data.gov/dataset/nps-visitor-use-statistics-data-package-2025'
const years = Object.keys(data.badl).reverse()
export function Visits({ items }: { items: Park[] }) {
  const [year, choose] = useState('2025'),
    [month, select] = useState(6),
    [relative, change] = useState(false)
  const rows = items.map((p) => {
    const values = byPark[p.id][year],
      total = values.reduce((a, b) => a + b, 0)
    const shares = values.map((n) => n / total)
    return { p, values, shares, bars: relative ? shares : values }
  })
  const max = Math.max(...rows.flatMap((r) => r.bars))
  const height = scaleLinear([0, max], [0, 100])
  return (
    <section className="visitation" id="visits" tabIndex={-1} aria-label="Monthly recreation visits">
      <div className="between">
        <div>
          <div className="eyebrow">
            <i />
            Visitor patterns
          </div>
          <h2>Monthly visits</h2>
        </div>
        <div className="row">
          <div className="tabs" role="group" aria-label="Chart scale">
            <button aria-pressed={!relative} onClick={() => change(false)}>
              Visits
            </button>
            <button aria-pressed={relative} onClick={() => change(true)}>
              Share of year
            </button>
          </div>
          <Select title="Year" value={year} options={years} change={(s) => choose(s || '2025')} />
        </div>
      </div>
      <p>
        Select a month or a bar to compare{' '}
        {relative ? 'the percentage of each park’s annual visits' : 'recreation visits'} in {year}. All
        charts use the same scale.
      </p>
      <div className="series">
        <div className="monthPick" role="group" aria-label="Month to compare">
          {months.map((m, i) => (
            <button key={m} onClick={() => select(i)} aria-label={m} aria-pressed={month === i}>
              <span aria-hidden>{m.slice(0, 1)}</span>
              {m}
            </button>
          ))}
        </div>
        {rows.map(({ p, values, bars, shares }) => (
          <div className="seriesRow" key={p.id}>
            <div className="readout">
              <strong>{p.name}</strong>
              <div aria-live="polite">
                <small>
                  {months[month]} {year}
                </small>
                <b>{relative ? (shares[month] * 100).toFixed(1) + '%' : fmt(values[month])}</b>
              </div>
            </div>
            <div className="spark" aria-hidden="true">
              {bars.map((n, i) => (
                <div key={i} onClick={() => select(i)}>
                  <i
                    style={{
                      background: month === i ? '#cc4b17' : p.color,
                      height: height(n) + '%',
                      minHeight: n ? 1 : 0,
                    }}
                  />
                </div>
              ))}
            </div>
          </div>
        ))}
      </div>
      <details>
        <summary>
          All monthly counts for {year} <ChevronDown size={17} />
        </summary>
        <div className="scroll" role="region" tabIndex={0} aria-label="Monthly visits table">
          <table>
            <thead>
              <tr>
                <th scope="col">Month</th>
                {items.map((p) => (
                  <th scope="col" key={p.id}>
                    {p.name}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {months.map((m, i) => (
                <tr key={m}>
                  <th scope="row">{m}</th>
                  {rows.map(({ p, values }) => (
                    <td key={p.id}>{fmt(values[i])}</td>
                  ))}
                </tr>
              ))}
            </tbody>
            <tfoot>
              <tr>
                <th scope="row">{year}</th>
                {rows.map(({ p, values }) => (
                  <td key={p.id}>{fmt(values.reduce((a, b) => a + b, 0))}</td>
                ))}
              </tr>
            </tfoot>
          </table>
        </div>
      </details>
      <p className="sourceNote">
        <a href={source}>NPS Visitor Use Statistics • {year} ↗</a>　Counts include repeat visits.{' '}
        {items.some((p) => ['ocmu', 'chir'].includes(p.id)) &&
          'Chiricahua and Ocmulgee Mounds were counted under their former designations.'}
      </p>
    </section>
  )
}
