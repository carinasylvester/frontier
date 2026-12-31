import { ArrowRight, ArrowUpRight, Bookmark, BookOpen, Check, Scale, X } from 'lucide-react'
import { Link } from 'react-router-dom'
import { type Park, photo, place, fmt } from './core'
import { useBook } from './shared'

type Props = { p: Park; group: Park[]; select: (id: string) => void; close: () => void }

export default function ParkPreview({ p, group, select, close }: Props) {
  const { entry, update, toggle, data } = useBook()
  const saved = !!entry(p.id).saved,
    trip = data.trip.includes(p.id),
    compared = data.compare.includes(p.id)
  const limit = !compared && data.compare.length === 4
  return (
    <>
      <div className="peekPhoto">
        <img src={photo(p)} alt={p.pics[0].altText} />
        <button className="peekClose" aria-label="Close park preview" onClick={close}>
          <X size={20} />
        </button>
        <Link to={'/park/' + p.id} aria-label={'Explore ' + p.name}>
          <small>{place(p)}</small>
          <span>
            {p.name}
            <ArrowUpRight size={23} />
          </span>
        </Link>
      </div>
      {group.length > 1 && (
        <div role="group" aria-label="Nearby parks" className="nearby">
          {group.map((item) => (
            <button key={item.id} aria-pressed={item === p} onClick={() => select(item.id)}>
              {item.name}
            </button>
          ))}
        </div>
      )}
      <div className="peekFacts">
        <span>Est. {p.date.slice(-4)}</span>
        <i />
        {fmt(Math.round(p.acres))} acres
      </div>
      <div className="peekActions">
        <button
          aria-pressed={saved}
          aria-label={'Save ' + p.name + ' to passport'}
          onClick={() => update(p.id, { saved: !saved })}
        >
          <Bookmark fill={saved ? 'currentColor' : 'none'} />
          {saved ? 'Saved' : 'Save'}
        </button>
        <button
          aria-pressed={trip}
          aria-label={'Add ' + p.name + ' to roadbook'}
          onClick={() => toggle('trip', p.id)}
        >
          {trip ? <Check /> : <BookOpen />}
          {trip ? 'In roadbook' : 'Roadbook'}
        </button>
        <button aria-pressed={compared} disabled={limit} onClick={() => toggle('compare', p.id)}>
          {compared ? <Check /> : <Scale />}
          {compared ? 'Added' : limit ? 'Limit of 4' : 'Compare'}
        </button>
      </div>
      {(trip || saved || data.compare.length > 0) && (
        <div className="row peekLinks">
          {saved && (
            <Link to="/passport">
              Passport <ArrowRight />
            </Link>
          )}
          {trip && (
            <Link to="/roadbook">
              Roadbook <ArrowRight />
            </Link>
          )}
          {!!data.compare.length && (
            <Link to="/compare">
              Compare ({data.compare.length}) <ArrowRight />
            </Link>
          )}
        </div>
      )}
    </>
  )
}
