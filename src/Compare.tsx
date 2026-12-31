import { useState, useRef } from 'react'
import { Link } from 'react-router-dom'
import { X, Plus, Search, ArrowUpRight, ArrowRight, ArrowLeft, Map, ExternalLink } from 'lucide-react'
import { type Park, park, parks, photo, place, fmt, official } from './core'
import { useBook, Heading } from './shared'
import { elevation } from './Destination'
import { Visits, byPark } from './Visits'
import './compare.css'

export function Picker({ items, add }: { items: Park[]; add: (k: string) => void }) {
  const [query, filter] = useState('')
  const dialog = useRef<HTMLDialogElement>(null)
  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .toLowerCase()
      .replace(/[\u0300-\u036fʻ’']/g, '')
  const list = parks.filter(
    (p) => !items.includes(p) && normalize(p.name + ' ' + place(p)).includes(normalize(query.trim())),
  )
  return (
    <>
      <button
        className="btn"
        disabled={items.length === parks.length}
        onClick={() => {
          filter('')
          dialog.current?.showModal()
          dialog.current?.querySelector('input')?.focus()
          dialog.current?.querySelector('ul')?.scrollTo(0, 0)
        }}
      >
        <Plus />
        Add a park
      </button>
      <dialog
        ref={dialog}
        aria-label="Add a park"
        className="chooser"
        onClick={(e) => {
          if (e.target === dialog.current) dialog.current.close()
        }}
      >
        <div>
          <div className="between">
            <h3>Add a park</h3>
            <button aria-label="Close" onClick={() => dialog.current?.close()}>
              <X />
            </button>
          </div>
          <label className="query">
            <Search size={19} />
            <input
              type="search"
              aria-label="Search by park or state"
              placeholder="Search by park or state"
              value={query}
              onChange={(e) => {
                filter(e.target.value)
                dialog.current?.querySelector('ul')?.scrollTo(0, 0)
              }}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && list.length === 1) {
                  dialog.current?.close()
                  add(list[0].id)
                }
              }}
            />
          </label>
          <ul>
            {list.map((p) => (
              <li key={p.id}>
                <button
                  onClick={() => {
                    dialog.current?.close()
                    add(p.id)
                  }}
                >
                  <img src={photo(p)} loading="lazy" alt="" />
                  <span>
                    {p.name}
                    <small>{place(p)}</small>
                  </span>
                  <Plus size={18} />
                </button>
              </li>
            ))}
            {!list.length && <li>No other parks match. Try another name or state.</li>}
          </ul>
        </div>
      </dialog>
    </>
  )
}

export function Compare() {
  const { data, toggle, set } = useBook(),
    items = data.compare.map(park)
  const table = useRef<HTMLDivElement>(null)
  function shift(dir: number) {
    table.current?.scrollBy({
      left: dir * (table.current.querySelector('thead th:nth-child(2)')?.clientWidth || 200),
      behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'instant' : 'smooth',
    })
  }
  function add(id: string) {
    toggle('compare', id)
    requestAnimationFrame(() => {
      if (table.current) table.current.scrollLeft = table.current.scrollWidth
    })
  }
  const rows: [string, (p: Park) => React.ReactNode][] = [
    [
      'Area',
      (p) => (
        <>
          <b>{p.acres.toLocaleString('en-US', { minimumFractionDigits: 2 })}</b> acres
        </>
      ),
    ],
    [
      'Annual visits',
      (p) => (
        <>
          <b>{fmt(p.visits)}</b>
          {['chir', 'ocmu'].includes(p.id) && ' (prior designation)'}
        </>
      ),
    ],
    [
      'Busiest month',
      (p) => {
        const v = byPark[p.id]['2025']
        return new Intl.DateTimeFormat('en-US', { month: 'long' }).format(
          new Date(2025, v.indexOf(Math.max(...v)), 1),
        )
      },
    ],
    ['Season picks', (p) => p.seasons.join(' · ')],
    ['Landscape', (p) => p.land.join(' · ')],
    ['Activities', (p) => p.activities.join(', ')],
    ['Wildlife & plants', (p) => p.life],
    ['Established', (p) => p.date],
    [
      'NPS resources',
      (p) => (
        <div className="officialLinks">
          <a href={official(p)}>
            Plan your visit <ExternalLink size={14} />
          </a>
          <a href={official(p, 'accessibility')}>
            Accessibility <ExternalLink size={14} />
          </a>
          {p.access.length > 0 && <span>{p.access.join(', ')}</span>}
        </div>
      ),
    ],
  ]
  if (items.some((p) => elevation[p.id]))
    rows.splice(5, 0, [
      'Elevation',
      (p) => (!elevation[p.id] ? <a href={official(p)}>Park information ↗</a> : elevation[p.id]),
    ])
  return (
    <section className="wrap comparison">
      <Heading k="Side by side • up to four" title="Compare parks" />
      <div className="between compareBar">
        <div className="row">
          {items.length < 4 && <Picker items={items} add={add} />}
          <Link to="/parks?view=Map">
            <Map size={19} /> Choose on map
          </Link>
          {!!items.length && <button onClick={() => set({ ...data, compare: [] })}>Clear all</button>}
        </div>
        <strong aria-live="polite">{items.length} of 4 selected</strong>
      </div>
      {!items.length ? (
        <div className="suggest">
          <h3>Start with a pair</h3>
          <div className="grid">
            {[
              ['badl', 'wica'],
              ['yose', 'yell'],
              ['zion', 'brca'],
            ].map((ids) => (
              <button key={ids[0]} onClick={() => set({ ...data, compare: ids })}>
                <div>
                  {ids.map((k) => (
                    <img key={k} src={photo(park(k))} alt="" />
                  ))}
                </div>
                <span>
                  {ids.map((k) => park(k).name).join(' & ')} <ArrowRight size={20} />
                </span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <>
          {items.length > 2 && (
            <div className={'panTable count' + items.length}>
              <button aria-label="Previous column" onClick={() => shift(-1)}>
                <ArrowLeft />
              </button>
              Swipe for more parks
              <button aria-label="Next column" onClick={() => shift(1)}>
                <ArrowRight />
              </button>
            </div>
          )}
          <div
            ref={table}
            className="scroll compare"
            role="region"
            aria-label="Park comparison"
            tabIndex={0}
          >
            <table className={'count' + items.length}>
              <thead>
                <tr>
                  <th scope="col">
                    <small>Park profiles</small>
                    <button onClick={() => document.getElementById('visits')?.focus()}>
                      Monthly visits ↓
                    </button>
                  </th>
                  {items.map((p) => (
                    <th key={p.id} scope="col">
                      <div className="comparePhoto">
                        <Link to={'/park/' + p.id}>
                          <img src={photo(p)} alt="" />
                          <div>
                            <small>{place(p)}</small>
                            <span>
                              {p.name}
                              <ArrowUpRight size={20} />
                            </span>
                          </div>
                        </Link>
                        <button aria-label={'Remove ' + p.name} onClick={() => toggle('compare', p.id)}>
                          <X size={18} />
                        </button>
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {rows.map(([label, value]) => (
                  <tr key={label}>
                    <th scope="row">
                      {label}
                      {['Annual visits', 'Busiest month'].includes(label) ? (
                        <small>2025</small>
                      ) : label === 'Area' ? (
                        <small>Sep 2026</small>
                      ) : null}
                    </th>
                    {items.map((p) => (
                      <td key={p.id}>{value(p)}</td>
                    ))}
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
          <Visits items={items} />
        </>
      )}
      <Link to="/credits">Data sources & periods →</Link>
    </section>
  )
}
