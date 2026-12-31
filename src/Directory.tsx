import { useState, lazy, useEffect, useRef } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { Search, SlidersHorizontal, Grid2X2, List, Map, Frame } from 'lucide-react'
import { parks, place, seasons, type Park } from './core'
import { Heading, Cards, Select, useBook } from './shared'
const Atlas = lazy(() => import('./Atlas'))
const values = (get: (p: Park) => string[]) => [...new Set(parks.flatMap(get))].sort()
const options: Record<string, string[]> = {
  State: values((p) => place(p).split(', ')),
  Region: values((p) => [p.region]),
  Landscape: values((p) => p.land),
  Season: seasons,
  Activity: values((p) => p.activities),
  Wildlife: values((p) => [p.life.split(',')[0]]),
  Accessibility: values((p) => p.access),
  Visits: ['Under 500k', '500k to 2m', '2m or more'],
  Acres: ['Under 100k', '100k to 1m', '1m or more'],
}
const normalize = (s: string) =>
  s
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036fʻ’']/g, '')
const range = (n: number, a: number, b: number) => (n < a ? 0 : n < b ? 1 : 2)
export function Directory() {
  const { data } = useBook()
  const [params, set] = useSearchParams(),
    get = (s: string) => params.get(s) || '',
    view = ['Map', 'List', 'Posters'].includes(get('view')) ? get('view') : 'Grid'
  const search = useRef<HTMLInputElement>(null)
  useEffect(() => {
    if (!params.has('search')) return
    const id = requestAnimationFrame(() => search.current?.focus())
    return () => cancelAnimationFrame(id)
  }, [params])
  const [more, show] = useState(Object.keys(options).some(get))
  function put(k: string, v: string) {
    const next = new URLSearchParams(params)
    next.delete('search')
    if (v) next.set(k, v)
    else next.delete(k)
    set(next, { replace: true })
    try {
      localStorage.filters = next.toString()
    } catch {}
  }
  const items = parks
    .filter((p) => {
      const match = (k: string, a: string[]) => !get(k) || a.includes(get(k))
      return (
        normalize(
          [p.name, place(p), p.states.join(' '), p.region, p.life, ...p.land, ...p.stops].join(' '),
        ).includes(normalize(get('q').trim())) &&
        match('State', place(p).split(', ')) &&
        match('Region', [p.region]) &&
        match('Landscape', p.land) &&
        match('Season', p.seasons) &&
        match('Activity', p.activities) &&
        match('Accessibility', p.access) &&
        match('Wildlife', [p.life.split(',')[0]]) &&
        match('Visits', [options.Visits[range(p.visits, 5e5, 2e6)]]) &&
        match('Acres', [options.Acres[range(p.acres, 1e5, 1e6)]])
      )
    })
    .sort(
      (a, b) =>
        ({
          'Most visited': b.visits - a.visits,
          'Least visited': a.visits - b.visits,
          Largest: b.acres - a.acres,
          Smallest: a.acres - b.acres,
          Newest: Date.parse(b.date) - Date.parse(a.date),
        })[get('sort')] || 0,
    )
  function reset() {
    set(view === 'Grid' ? {} : { view })
    try {
      localStorage.removeItem('filters')
    } catch {}
  }
  let previous = ''
  try {
    previous = localStorage.filters
  } catch {}
  return (
    <section className="wrap">
      <Heading
        k="The national park directory"
        title={
          view === 'Map'
            ? 'Interactive map'
            : view === 'Posters'
              ? 'Travel posters'
              : 'Explore the parks'
        }
      />
      <div className="toolbar">
        <label className="query">
          <Search />
          <input
            type="search"
            ref={search}
            placeholder="Park, state or wildlife"
            aria-label="Search parks"
            value={get('q')}
            onChange={(e) => put('q', e.target.value)}
          />
        </label>
        <button className="btn light" onClick={() => show(!more)} aria-expanded={more}>
          <SlidersHorizontal />
          Filters {Object.keys(options).filter(get).length || ''}
        </button>
        <div className="tabs">
          {[Grid2X2, List, Map, Frame].map((Icon, i) => {
            const v = ['Grid', 'List', 'Map', 'Posters'][i]
            return (
              <button aria-pressed={view === v} key={v} onClick={() => put('view', v)}>
                <Icon size={17} />
                {v}
              </button>
            )
          })}
        </div>
      </div>
      {more && (
        <div className="filters">
          <div className="row">
            {Object.entries(options).map(([k, a]) => (
              <Select key={k} title={k} value={get(k)} options={a} change={(v) => put(k, v)} />
            ))}
          </div>
          <p>
            Season picks are editorial. Access filters show topics mentioned by each park, not guarantees
            of access. Visits are from 2025.
          </p>
        </div>
      )}
      <div className="between result">
        <div className="row">
          <strong aria-live="polite">
            {items.length} {items.length === 1 ? 'park' : 'parks'}
          </strong>
          <button onClick={reset}>Clear all</button>
          {previous && !params.size && (
            <button
              onClick={() => {
                set(previous)
                show(true)
              }}
            >
              Restore last search
            </button>
          )}
          <Link to="/compare">
            Compare {data.compare.length > 0 ? '(' + data.compare.length + ')' : ''} →
          </Link>
        </div>
        {view !== 'Map' && (
          <Select
            title="Sort A–Z"
            options={['Most visited', 'Least visited', 'Largest', 'Smallest', 'Newest']}
            value={get('sort')}
            change={(v) => put('sort', v)}
          />
        )}
      </div>
      {!items.length ? (
        <div className="panel">
          <h3>No parks match this search.</h3>
          <button onClick={reset}>Reset your filters →</button>
        </div>
      ) : view === 'Map' ? (
        <>
          <Atlas key={get('Region') + get('State')} items={items} />
          <details>
            <summary>Browse these parks as a list</summary>
            <Cards items={items} view="List" />
          </details>
        </>
      ) : (
        <Cards items={items} view={view} />
      )}
    </section>
  )
}
