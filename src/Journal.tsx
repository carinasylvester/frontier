import { useState, lazy } from 'react'
import { Link, useSearchParams } from 'react-router-dom'
import { geoDistance } from 'd3'
import { ArrowUp, ArrowDown, Printer, Download, Trash2 } from 'lucide-react'
import {
  type Park,
  type Entry,
  type Journal,
  parks,
  park,
  photo,
  place,
  official,
  fmt,
  art,
  parse,
  download,
  empty,
} from './core'
import { Picker } from './Compare'
import { useBook, Heading, Cards } from './shared'

const Atlas = lazy(() => import('./Atlas'))
function Add({ ids, add }: { ids: string[]; add: (k: string) => void }) {
  return (
    <Picker
      items={ids.map(park)}
      add={(id) => {
        add(id)
        requestAnimationFrame(() => document.getElementById('entry-' + id)?.focus())
      }}
    />
  )
}
function datesReversed(e?: Entry) {
  return !!(e?.start && e.end && e.end < e.start)
}
function statusLine(e: Entry, trip: boolean) {
  if (trip && datesReversed(e)) return 'Check arrival and departure dates'
  if (trip)
    return [e.start && 'Arrive ' + e.start, e.end && 'Depart ' + e.end].filter(Boolean).join(' • ')
  return (
    [e.visited && ('Visited ' + (e.date || '')).trim(), e.saved && 'Wishlist']
      .filter(Boolean)
      .join(' • ') || 'Journal'
  )
}
function stamp(p: Park) {
  return (
    <div
      className="stamp"
      style={{ color: p.color, transform: 'rotate(' + ((parks.indexOf(p) % 13) - 6) + 'deg)' }}
    >
      <img src={art(p)} alt="" />
      <span>{p.name}</span>
      <small>✦ FRONTIER ✦</small>
    </div>
  )
}
function documentFile(data: Journal, items: Park[], trip: boolean) {
  const escape = (s = '') => s.replaceAll('&', '&amp;').replaceAll('<', '&lt;').replaceAll('>', '&gt;')
  const title = trip ? 'My roadbook' : 'My park passport'
  const html =
    '<!doctype html><meta charset="utf-8"><meta name="viewport" content="width=device-width"><title>Frontier • ' +
    title +
    '</title><style>body{max-width:720px;margin:6% auto;padding:4%;font:18px/1.5 Georgia;color:#183d33;background:#fffaf0}h1{font-size:3em;line-height:1}article{padding:24px 0;border-top:2px solid;break-inside:avoid}b,small{font: bold 15px monospace;letter-spacing:.08em;color:#993a19}p{white-space:pre-wrap;overflow-wrap:anywhere}a{color:inherit}</style><b>▲ FRONTIER　/　NATIONAL PARKS</b><h1>' +
    title +
    '</h1>' +
    items.length +
    (items.length === 1 ? ' park' : ' parks') +
    (trip
      ? ' • Confirm routes and alerts with each park.'
      : ' • ' + items.filter((p) => data.entries[p.id]?.visited).length + ' visited') +
    items
      .map((p, i) => {
        const e = data.entries[p.id] || {}
        return (
          '<article><small>' +
          String(i + 1).padStart(2, '0') +
          ' / ' +
          place(p) +
          '</small><h2>' +
          p.name +
          '</h2><b>' +
          escape(statusLine(e, trip)) +
          '</b><p>' +
          escape(trip ? e.stops?.join(' • ') : e.favorite) +
          '</p><p>' +
          escape(trip ? e.plan : e.note) +
          '</p><a href="' +
          official(p) +
          '">Official park information ↗</a></article>'
        )
      })
      .join('')
  download(
    trip ? 'Frontier-roadbook.html' : 'Frontier-passport.html',
    new Blob([html], { type: 'text/html;charset=utf-8' }),
  )
}
function Files({ items, trip = false }: { items: Park[]; trip?: boolean }) {
  const { data } = useBook()
  const invalid = trip && items.some((p) => datesReversed(data.entries[p.id]))
  return (
    <div className="row files">
      <button
        disabled={!items.length || invalid}
        className="btn light"
        onClick={() => documentFile(data, items, trip)}
      >
        <Download />
        Download HTML
      </button>
      <button disabled={!items.length || invalid} className="btn light" onClick={() => window.print()}>
        <Printer />
        Print / PDF
      </button>
      {invalid && <span role="alert">Correct the trip dates before exporting.</span>}
    </div>
  )
}
function EntryEditor({ p, trip = false }: { p: Park; trip?: boolean }) {
  const { update, entry, toggle } = useBook(),
    e = entry(p.id),
    stops = e.stops || []
  return (
    <article id={'entry-' + p.id} tabIndex={-1} className="entry">
      <section className="printEntry">
        <small>{place(p)}</small>
        <h3>{p.name}</h3>
        <strong>{statusLine(e, trip)}</strong>
        <p>{trip ? stops.join(' • ') : e.favorite}</p>
        <p>{trip ? e.plan : e.note}</p>
      </section>
      <div>{!trip && e.visited ? stamp(p) : <img src={photo(p)} alt={p.pics[0].altText} />}</div>
      <div>
        <small>{place(p)}</small>
        <h3>
          <Link to={'/park/' + p.id}>{p.name} ↗</Link>
        </h3>
        {trip ? (
          <>
            <div className="row">
              <label>
                Arrival
                <input
                  type="date"
                  value={e.start || ''}
                  onChange={(v) =>
                    update(p.id, {
                      start: v.target.value,
                    })
                  }
                />
              </label>
              <label>
                Departure
                <input
                  type="date"
                  min={e.start}
                  aria-invalid={datesReversed(e)}
                  value={e.end || ''}
                  onChange={(v) =>
                    update(p.id, {
                      end: v.target.value,
                    })
                  }
                />
              </label>
            </div>
            {datesReversed(e) && <p role="alert">Departure must be on or after arrival.</p>}
            <h4>Places to see</h4>
            <div className="row">
              {p.stops.map((s) => (
                <label key={s}>
                  <input
                    type="checkbox"
                    checked={stops.includes(s)}
                    onChange={(v) =>
                      update(p.id, {
                        stops: v.target.checked ? [...stops, s] : stops.filter((t) => t !== s),
                      })
                    }
                  />
                  {s}
                </label>
              ))}
            </div>
          </>
        ) : (
          <>
            <div className="row">
              <label>
                <input
                  type="checkbox"
                  checked={!!e.saved}
                  onChange={(v) => update(p.id, { saved: v.target.checked })}
                />
                Wishlist
              </label>
              <label>
                <input
                  type="checkbox"
                  checked={!!e.visited}
                  onChange={(v) =>
                    update(p.id, {
                      visited: v.target.checked,
                      ...(!v.target.checked ? { date: '' } : {}),
                    })
                  }
                />
                Visited
              </label>
              <label>
                Visit date
                <input
                  type="date"
                  value={e.date || ''}
                  onChange={(v) =>
                    update(p.id, { date: v.target.value, visited: !!v.target.value || e.visited })
                  }
                />
              </label>
            </div>
            <label>
              Favorite experience
              <input
                value={e.favorite || ''}
                onChange={(v) => update(p.id, { favorite: v.target.value })}
              />
            </label>
          </>
        )}
        <label>
          {trip ? 'Trip notes' : 'Journal notes'}
          <textarea
            value={(trip ? e.plan : e.note) || ''}
            onChange={(v) => update(p.id, trip ? { plan: v.target.value } : { note: v.target.value })}
          />
        </label>
        <button
          onClick={() =>
            trip
              ? toggle('trip', p.id)
              : confirm('Remove this visit and its journal notes?') &&
                update(p.id, { saved: false, visited: false, date: '', favorite: '', note: '' })
          }
        >
          Remove {trip ? 'stop' : 'entry'}
        </button>
      </div>
    </article>
  )
}
export function Passport() {
  const { entry, update, data, set } = useBook(),
    items = parks.filter((p) => {
      let e = entry(p.id)
      return e.saved || e.visited || e.note || e.favorite || e.date
    }),
    visited = items.filter((p) => entry(p.id).visited),
    favorites = parks.filter((p) => entry(p.id).art)
  const [msg, status] = useState('')
  const progress = (names: (p: Park) => string[]) =>
    [...new Set(parks.flatMap(names))].sort().map((n) => (
      <div key={n}>
        {n}{' '}
        <strong>
          {visited.filter((p) => names(p).includes(n)).length} /{' '}
          {parks.filter((p) => names(p).includes(n)).length}
        </strong>
      </div>
    ))
  return (
    <section className="wrap">
      <div className="cover">
        <Heading k="Personal travel journal" title="My passport" />
        <div className="between">
          <h3>
            {visited.length} of {parks.length} visited
          </h3>
          {items.filter((p) => entry(p.id).saved).length} on wishlist
        </div>
        <progress aria-label="Visited parks" value={visited.length} max={parks.length} />
      </div>
      <p>
        Your journal and roadbook live in this browser only. Export a backup before changing devices or
        clearing site data.
      </p>
      <div className="between">
        <Add ids={items.map((p) => p.id)} add={(id) => update(id, { saved: true })} />
        <Files items={items} />
      </div>
      {!!items.length && <Atlas items={items} />}
      <details>
        <summary>Progress by region and state</summary>
        <div className="counts">{progress((p) => [p.region])}</div>
        <div className="counts">{progress((p) => place(p).split(', '))}</div>
      </details>
      {!items.length && (
        <p>Add a park to start your wishlist. Mark it visited to stamp your passport.</p>
      )}
      {items.map((p) => (
        <EntryEditor key={p.id} p={p} />
      ))}
      {!!favorites.length && (
        <>
          <h2>Saved prints</h2>
          <Cards view="Posters" items={favorites} />
        </>
      )}
      <div className="panel">
        <h3>Local data</h3>
        <div className="row">
          <button
            className="btn"
            onClick={() =>
              download('frontier.json', new Blob([JSON.stringify(data)], { type: 'application/json' }))
            }
          >
            Export backup
          </button>
          <label className="btn light">
            Import backup
            <input
              className="hiddenInput"
              type="file"
              accept=".json"
              onChange={async (e) => {
                const file = e.target.files?.[0]
                e.target.value = ''
                if (!file) return
                try {
                  const imported = parse(await file.text())
                  if (confirm('Replace this browser’s passport, comparison and roadbook?')) {
                    set(imported)
                    status('Backup restored.')
                  }
                } catch {
                  status('Invalid backup. No changes made.')
                }
              }}
            />
          </label>
          <button
            onClick={() => {
              if (
                confirm(
                  'Delete all local journal, artwork favorites, comparison, search and roadbook data?',
                )
              ) {
                set(empty)
                try {
                  localStorage.removeItem('filters')
                } catch {}
                status('Local records cleared.')
              }
            }}
          >
            <Trash2 size={17} />
            Delete local data
          </button>
        </div>
        <p role="status">{msg}</p>
      </div>
    </section>
  )
}
export function Roadbook() {
  const { data, set, toggle } = useBook(),
    items = data.trip.map(park),
    [q, change] = useSearchParams()
  const route =
    q.get('route') === 'utah'
      ? ['zion', 'brca', 'care', 'cany', 'arch']
      : q.get('route') === 'sierra'
        ? ['sequ', 'king', 'yose']
        : []
  function move(i: number, d: number) {
    const trip = [...data.trip]
    ;[trip[i], trip[i + d]] = [trip[i + d], trip[i]]
    set({ ...data, trip })
  }
  return (
    <section className="wrap">
      <Heading k="Plan a journey" title="The roadbook" />
      <div className="between">
        <Add ids={data.trip} add={(k) => toggle('trip', k)} />
        <Files items={items} trip />
      </div>
      <div className="panel">
        <small>Curated journeys</small>
        <div className="row">
          <Link to="?route=utah">Utah’s five →</Link>
          <Link to="?route=sierra">Across the Sierra →</Link>
        </div>
        {!!route.length && (
          <>
            <p>{route.map((k) => park(k).name).join(' → ')}</p>
            <button
              className="btn"
              onClick={() => {
                set({ ...data, trip: [...new Set([...data.trip, ...route])] })
                change({})
              }}
            >
              Append journey
            </button>
          </>
        )}
      </div>
      {items.length ? (
        <>
          <Atlas items={items} route />
          <p>
            Illustrative connections between park reference points. Distances are straight-line
            estimates. Check actual routes and road conditions with each park.
          </p>
        </>
      ) : (
        <p>Add parks in the order you’d like to visit, or start with a curated journey.</p>
      )}
      {items.map((p, i) => (
        <div className="leg" key={p.id}>
          <div className="between">
            <small>
              Stop {i + 1}{' '}
              {i > 0
                ? ' • ' +
                  fmt(
                    Math.round(
                      3959 *
                        geoDistance(items[i - 1].coord as [number, number], p.coord as [number, number]),
                    ),
                  ) +
                  ' mi straight line'
                : ''}
            </small>
            <div>
              <button aria-label={'Move ' + p.name + ' up'} disabled={!i} onClick={() => move(i, -1)}>
                <ArrowUp />
              </button>
              <button
                aria-label={'Move ' + p.name + ' down'}
                disabled={i === items.length - 1}
                onClick={() => move(i, 1)}
              >
                <ArrowDown />
              </button>
            </div>
          </div>
          <EntryEditor trip p={p} />
        </div>
      ))}
    </section>
  )
}
