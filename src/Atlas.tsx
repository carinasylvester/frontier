import { geoAlbersUsa, geoPath } from 'd3'
import type { Topology, GeometryCollection } from 'topojson-specification'
import { feature } from 'topojson-client'
import land from 'us-atlas/states-10m.json'
import { useState, useRef, useEffect } from 'react'
import ParkPreview from './ParkPreview'
import { Minus, Plus } from 'lucide-react'
import { type Park, states } from './core'
import { useBook } from './shared'
import './atlas.css'
const projection = geoAlbersUsa().scale(1140).translate([510, 310])
const path = geoPath(projection)
const topology = land as unknown as Topology<{ states: GeometryCollection<{ name: string }> }>
const geography = feature(topology, topology.objects.states)
const areas = geography.features.map((f) => ({
  d: path(f),
  xy: path.centroid(f),
  name: f.properties.name,
}))
function xy(p: Park) {
  return p.id === 'npsa'
    ? [565, 598]
    : p.id === 'viis'
      ? [694, 598]
      : projection(p.coord as [number, number])!
}
export default function Atlas({ items, route = false }: { items: Park[]; route?: boolean }) {
  const [active, set] = useState(''),
    [zoom, z] = useState(1),
    { entry } = useBook(),
    box = useRef<HTMLDivElement>(null)
  const panel = useRef<HTMLDivElement>(null)
  const picked = items.find((p) => p.id === active)
  const groups: { x: number; y: number; parks: Park[] }[] = []
  for (const p of items) {
    const [x, y] = xy(p),
      g = groups.find((g) => Math.hypot(x - g.x, y - g.y) < 40 / zoom)
    if (g) g.parks.push(p)
    else groups.push({ x, y, parks: [p] })
  }
  const cluster = groups.find((g) => g.parks.includes(picked!))
  const [right, dockRight] = useState(false)
  const trigger = useRef<HTMLButtonElement | null>(null)
  useEffect(() => {
    if (!picked) set('')
  }, [picked])
  function dismiss() {
    set('')
    ;(box.current?.querySelector<HTMLButtonElement>('[aria-expanded=true]') || trigger.current)?.focus()
  }
  function scale(n: number) {
    const b = box.current!,
      x = ((b.scrollLeft + b.clientWidth / 2) * n) / zoom,
      y = ((b.scrollTop + b.clientHeight / 2) * n) / zoom
    z(n)
    requestAnimationFrame(() => {
      const marker = b.querySelector<HTMLElement>('[aria-expanded=true]')
      if (marker)
        b.scrollTo(marker.offsetLeft - b.clientWidth / 2, marker.offsetTop - b.clientHeight / 2)
      else b.scrollTo(x - b.clientWidth / 2, y - b.clientHeight / 2)
    })
  }
  return (
    <div
      className="atlas"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && picked) {
          e.preventDefault()
          dismiss()
        }
      }}
    >
      <small className="swipe">Swipe across the map • tap a marker</small>
      <div
        ref={box}
        className="scroll"
        data-zoom={zoom}
        tabIndex={0}
        role="region"
        aria-label="Scrollable park map"
      >
        <div
          onClick={(e) => {
            if ((e.target as Element).closest('svg')) set('')
          }}
          style={{ width: zoom * 100 + '%', minWidth: zoom * 730, position: 'relative' }}
        >
          <svg
            viewBox="0 0 1020 650"
            width="100%"
            aria-label="US park atlas with territory insets"
            role="img"
          >
            <defs>
              <pattern id="lines" width="35" height="35" patternUnits="userSpaceOnUse">
                <path d="M0 0H35V35" stroke="#fff" opacity=".4" fill="none" />
              </pattern>
            </defs>
            <rect fill="url(#lines)" width="100%" height="100%" />
            {areas.map(
              ({ d, xy, name }, i) =>
                d && (
                  <g key={i}>
                    <path
                      d={d}
                      fill={['#dfdec2', '#eae4ca', '#c7d4b3', '#d8dcb9'][i % 4]}
                      stroke="#fff9ea"
                    />
                    <text x={xy[0]} y={xy[1]} textAnchor="middle" fontSize="12" fill="#475f53">
                      {Object.keys(states).find((k) => states[k] === name) || ''}
                    </text>
                  </g>
                ),
            )}
            <g fill="#355454" fontSize="12" textAnchor="middle">
              <text x="565" y="634">
                American Samoa
              </text>
              <text x="694" y="634">
                Virgin Islands
              </text>
              <text transform="translate(941 400) rotate(-65)" letterSpacing="4">
                ATLANTIC
              </text>
              <text transform="translate(50 345) rotate(65)" letterSpacing="4">
                PACIFIC
              </text>
              <text x="960" y="70" fontSize="29">
                ↑
              </text>
              <text x="960" y="43">
                N
              </text>
            </g>
            {route && (
              <polyline
                points={items.map((p) => xy(p).join(',')).join(' ')}
                stroke="#a23d1d"
                strokeDasharray="6 5"
                strokeWidth="3"
                fill="none"
              />
            )}
          </svg>
          {groups.map(({ x, y, parks }) => {
            const p = parks[0]
            return (
              <button
                key={p.id}
                className="marker"
                aria-label={parks
                  .map(
                    (p) =>
                      p.name + (entry(p.id).visited ? ' visited' : entry(p.id).saved ? ' saved' : ''),
                  )
                  .join(', ')}
                title={parks.map((p) => p.name).join(', ')}
                aria-expanded={cluster?.parks === parks}
                style={{
                  left: x / 10.2 + '%',
                  top: y / 6.5 + '%',
                  background: parks.some((p) => p.id === active)
                    ? '#111'
                    : parks.some((p) => entry(p.id).visited)
                      ? '#174936'
                      : parks.some((p) => entry(p.id).saved)
                        ? '#285480'
                        : '#b5431d',
                }}
                onClick={(e) => {
                  if (cluster?.parks === parks) {
                    set('')
                    return
                  }
                  trigger.current = e.currentTarget
                  const bounds = box.current!.getBoundingClientRect()
                  dockRight(
                    e.currentTarget.getBoundingClientRect().left < bounds.left + bounds.width / 2,
                  )
                  set(p.id)
                  requestAnimationFrame(() => {
                    panel.current?.querySelector('button')?.focus({ preventScroll: true })
                    panel.current?.scrollIntoView({ block: 'nearest' })
                  })
                }}
              >
                {parks.length > 1 ? parks.length : route ? items.indexOf(p) + 1 : '•'}
              </button>
            )
          })}
        </div>
      </div>
      <div className="between mapbar">
        <div className="row">
          <button aria-label="Zoom out" disabled={zoom === 1} onClick={() => scale(zoom / 2)}>
            <Minus />
          </button>
          <button aria-label="Zoom in" disabled={zoom === 8} onClick={() => scale(zoom * 2)}>
            <Plus />
          </button>
          <button
            onClick={() => {
              set('')
              z(1)
              box.current?.scrollTo(0, 0)
            }}
          >
            Reset
          </button>
        </div>
        <div className="legend">
          <span>Visited</span>
          <span>Saved</span>
          <span>{route ? 'Stop or group' : 'Grouped parks'}</span>
        </div>
      </div>
      {picked && cluster && (
        <div
          className={'preview' + (right ? ' onRight' : '')}
          role="region"
          aria-label="Park preview"
          ref={panel}
        >
          <ParkPreview p={picked} group={cluster.parks} select={set} close={dismiss} />
        </div>
      )}
    </div>
  )
}
