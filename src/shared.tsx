import {
  useLayoutEffect,
  useEffect,
  createContext,
  useContext,
  useRef,
  useState,
  type ReactNode,
} from 'react'
import { Link } from 'react-router-dom'
import { Bookmark, Check, ChevronDown, Plus, Scale, ArrowUpRight } from 'lucide-react'
import { type Journal, type Entry, type Park, place, photo, art, parse, empty } from './core'
function useStore() {
  const [data, set] = useState<Journal>(() => {
    try {
      return parse(localStorage.frontier)
    } catch {
      return empty
    }
  })
  const [error, fail] = useState(false)
  const stored = useRef(data)
  useEffect(() => {
    function sync(event: StorageEvent) {
      if (event.key !== 'frontier' && event.key !== null) return
      try {
        const next = event.newValue === null ? empty : parse(event.newValue)
        stored.current = next
        set(next)
        fail(false)
      } catch {
        fail(true)
      }
    }
    window.addEventListener('storage', sync)
    return () => window.removeEventListener('storage', sync)
  }, [])
  useEffect(() => {
    if (stored.current === data) return
    try {
      localStorage.frontier = JSON.stringify(data)
      stored.current = data
      fail(false)
    } catch {
      fail(true)
    }
  }, [data])
  const entry = (id: string): Entry => data.entries[id] || {}
  const update = (id: string, e: Entry) =>
    set((d) => ({ ...d, entries: { ...d.entries, [id]: { ...d.entries[id], ...e } } }))
  function toggle(k: 'compare' | 'trip', id: string) {
    const a = data[k]
    if (k === 'compare' && a.length >= 4 && !a.includes(id)) return
    set({ ...data, [k]: a.includes(id) ? a.filter((v) => v !== id) : [...a, id] })
  }
  return { data, set, entry, update, toggle, error }
}
const Context = createContext<ReturnType<typeof useStore>>(null!)
export const useBook = () => useContext(Context)
export function Provider({ children }: { children: ReactNode }) {
  const store = useStore()
  return (
    <Context.Provider value={store}>
      {store.error && <div role="alert">Storage unavailable. Export before leaving.</div>}
      {children}
    </Context.Provider>
  )
}
export function Select({
  title,
  value,
  options,
  change,
}: {
  title: string
  value: string
  options: string[]
  change: (s: string) => void
}) {
  const [open, set] = useState(false),
    ref = useRef<HTMLButtonElement>(null)
  const popup = useRef<HTMLDivElement>(null)
  const root = useRef<HTMLDivElement>(null)
  useLayoutEffect(() => {
    if (!open) return
    function position() {
      const menu = popup.current
      if (!menu) return
      menu.style.transform = ''
      const rect = menu.getBoundingClientRect()
      const shift = Math.max(
        10 - rect.left,
        Math.min(0, document.documentElement.clientWidth - 10 - rect.right),
      )
      menu.style.transform = 'translateX(' + shift + 'px)'
    }
    position()
    window.addEventListener('resize', position)
    function outside(e: PointerEvent) {
      if (!root.current?.contains(e.target as Node)) set(false)
    }
    document.addEventListener('pointerdown', outside)
    return () => {
      document.removeEventListener('pointerdown', outside)
      window.removeEventListener('resize', position)
    }
  }, [open])
  return (
    <div
      ref={root}
      className="select"
      onBlur={(e) => {
        if (e.relatedTarget && !e.currentTarget.contains(e.relatedTarget)) set(false)
      }}
      onKeyDown={(e) => {
        if (e.key === 'Escape') {
          set(false)
          ref.current?.focus()
        }
        const a = Array.from(e.currentTarget.querySelectorAll<HTMLButtonElement>('.drop button'))
        if (e.key === 'ArrowDown' || e.key === 'ArrowUp') {
          e.preventDefault()
          if (!open) {
            set(true)
            requestAnimationFrame(() => {
              const buttons = root.current?.querySelectorAll<HTMLButtonElement>('.drop button')
              if (buttons) buttons[e.key === 'ArrowUp' ? buttons.length - 1 : 0]?.focus()
            })
          } else
            a[
              (a.indexOf(document.activeElement as HTMLButtonElement) +
                (e.key === 'ArrowUp' ? -1 : 1) +
                a.length) %
                a.length
            ]?.focus()
        }
      }}
    >
      <button
        ref={ref}
        aria-label={title + (value ? ' • ' + value : '')}
        aria-expanded={open}
        onClick={() => set(!open)}
      >
        {value || title}
        <ChevronDown size={16} />
      </button>
      {open && (
        <div className="drop" ref={popup} onMouseDown={(e) => e.preventDefault()}>
          {['', ...options].map((s) => (
            <button
              key={s}
              aria-pressed={s === value}
              onClick={() => {
                change(s)
                set(false)
                ref.current?.focus()
              }}
            >
              {s || title}
              {s === value && <Check size={15} />}
            </button>
          ))}
        </div>
      )}
    </div>
  )
}
export function Save({ p, full = false }: { p: Park; full?: boolean }) {
  const { entry, update } = useBook(),
    on = !!entry(p.id).saved
  return (
    <button
      className={full ? 'btn' : 'save'}
      aria-label={'Save ' + p.name + ' to passport'}
      aria-pressed={on}
      onClick={() => update(p.id, { saved: !on })}
    >
      <Bookmark size={18} fill={on ? 'currentColor' : 'none'} />
      {full && (on ? 'Saved to passport' : 'Save to passport')}
    </button>
  )
}
export function Tools({ p }: { p: Park }) {
  const { data, toggle } = useBook(),
    c = data.compare.includes(p.id),
    t = data.trip.includes(p.id)
  return (
    <div className="row">
      <Save full p={p} />
      <button className="btn light" onClick={() => toggle('trip', p.id)}>
        {t ? <Check /> : <Plus />}
        {t ? 'In roadbook' : 'Add to roadbook'}
      </button>
      <button
        className="btn light"
        disabled={!c && data.compare.length === 4}
        onClick={() => toggle('compare', p.id)}
      >
        <Scale />
        {c ? 'Remove from comparison' : data.compare.length === 4 ? 'Comparison full' : 'Compare'}
      </button>
      {data.compare.length > 0 && <Link to="/compare">Compare ({data.compare.length}) →</Link>}
      {t && <Link to="/roadbook">Roadbook →</Link>}
    </div>
  )
}
export function Poster({ p, proof = false }: { p: Park; proof?: boolean }) {
  return (
    <div className="poster" style={{ background: p.color }}>
      <img
        loading="lazy"
        src={proof ? 'img/' + p.id + '-proof.webp' : art(p)}
        alt={'Illustration of ' + p.name}
      />
      <strong style={{ fontSize: Math.min(13, 145 / p.name.length) + 'cqw' }}>{p.name}</strong>
      <small>National Park • {p.states.join(' / ')}</small>
    </div>
  )
}
export function Cards({
  items,
  view = 'Grid',
  featured,
}: {
  items: Park[]
  view?: string
  featured?: string
}) {
  const { entry } = useBook()
  return (
    <div className={'cards ' + view}>
      {items.map((p) => (
        <article key={p.id}>
          {view === 'Posters' ? (
            <Link to={'/poster/' + p.id}>
              <Poster p={p} proof />
            </Link>
          ) : (
            <>
              <Link to={'/park/' + p.id}>
                <div className="crop">
                  <img
                    loading="lazy"
                    src={photo(p, false, featured === p.id ? 1 : 0)}
                    alt={p.pics[featured === p.id ? 1 : 0].altText}
                  />
                </div>
                <div>
                  <small>
                    {place(p)} {entry(p.id).visited && ' • Visited'}
                  </small>
                  <strong className="cardTitle">
                    {p.name} <ArrowUpRight />
                  </strong>
                </div>
              </Link>
              <Save p={p} />
            </>
          )}
        </article>
      ))}
    </div>
  )
}
export function Heading({ k, title, children }: { k: string; title: string; children?: ReactNode }) {
  return (
    <div className="heading">
      <div className="eyebrow">
        <i />
        {k}
      </div>
      <h1>{title}</h1>
      {children}
    </div>
  )
}
