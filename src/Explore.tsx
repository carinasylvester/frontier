import { useState, lazy } from 'react'
import { Link, useNavigate, useSearchParams } from 'react-router-dom'
import { ArrowRight } from 'lucide-react'
import { parks, park, photo, place, fmt, months, season, official } from './core'
import { recommend, questions } from './recommend'
import { Heading, Cards, useBook, Select } from './shared'
import { byPark } from './Visits'
import { Chart } from './Destination'
const Atlas = lazy(() => import('./Atlas'))
const choices = [
  'grte olym bibe acad cong havo cave glba',
  'yose glac grsm romo',
  'grte zion npsa dena voya katm',
  'gaar grca acad',
  'yell grte grsm jotr ever bibe',
  'yose yell acad crla zion',
]
export function Discover() {
  const [params, change] = useSearchParams()
  const a: string[] = []
  for (const [i, value] of Array.from(params.get('answers') || '')
    .slice(0, questions.length)
    .entries()) {
    const answer = questions[i][Number(value)]
    if (!answer || !Number(value)) break
    a.push(answer)
  }
  const index = Number(params.get('step') ?? a.length)
  const step = Number.isInteger(index) && index >= 0 && index <= a.length ? index : a.length
  function go(next: number, answers = a) {
    change(
      { answers: answers.map((v, i) => questions[i].indexOf(v)).join(''), step: String(next) },
      { replace: true },
    )
    requestAnimationFrame(() => {
      document.querySelector<HTMLElement>('#main')?.focus({ preventScroll: true })
      window.scrollTo(0, 0)
    })
  }
  const results = recommend(a),
    nav = useNavigate(),
    { data, set: save } = useBook()
  return (
    <section className="wrap">
      {step === questions.length ? (
        <>
          <Heading k="Your three matches" title="Into the wild" />
          <div className="grid">
            {results.map(({ p, reasons }) => (
              <article key={p.id}>
                <Link to={'/park/' + p.id}>
                  <div className="crop">
                    <img src={photo(p)} alt={p.pics[0].altText} />
                  </div>
                  <small>{place(p)}</small>
                  <h3>{p.name} ↗</h3>
                </Link>
                <strong>Matches • {reasons.join(' / ') || 'A different perspective'}</strong>
                <p>{p.intro}</p>
              </article>
            ))}
          </div>
          <div className="row">
            <button
              className="btn"
              onClick={() => {
                save({ ...data, compare: results.map((r) => r.p.id) })
                nav('/compare')
              }}
            >
              Compare these parks
            </button>
            <button onClick={() => go(0)}>Adjust answers</button>
          </div>
          <details>
            <summary>How matches work</summary>
            <p>
              We add five points for the requested accessibility topic on the NPS page, four for
              landscape, three each for season and activity, two for wildlife and one for visitation
              preference. Fewer visits means under 500,000 in 2025 and big icons means at least two
              million. Ties go alphabetically. Confirm access with each park.
            </p>
          </details>
        </>
      ) : (
        <>
          <Heading k={'Discover your park • 0' + (step + 1) + ' / 06'} title={questions[step][0]} />
          <div className="grid quiz" key={step}>
            {questions[step].slice(1).map((s, i) => {
              const p = park(choices[step].split(' ')[i])
              return (
                <button
                  aria-pressed={s === a[step]}
                  key={s}
                  onClick={() => {
                    const next = [...a]
                    next[step] = s
                    go(step + 1, next)
                  }}
                >
                  <img src={photo(p, false, step === 4 && [0, 1, 3].includes(i) ? 1 : 0)} alt="" />
                  <span>
                    {s} <ArrowRight />
                  </span>
                </button>
              )
            })}
          </div>
          <button className="btn light" disabled={!step} onClick={() => go(step - 1)}>
            Back
          </button>
        </>
      )}
    </section>
  )
}
const subjects = [
  [
    'American bison',
    'yell badl thro wica',
    'Powerful shoulder muscles support the head as it sweeps snow from winter grasses. Grazing and wallowing create pockets of different habitats.',
  ],
  [
    'Mountain goat',
    'glac noca mora',
    'Cloven hooves spread over uneven stone. A rubbery pad grips rock while the harder outer edge catches tiny ledges.',
  ],
  [
    'California condor',
    'pinn grca zion',
    'Broad wings carry this scavenger on rising air. Look for white triangles beneath the wings of an adult in flight.',
  ],
  [
    'Bighorn sheep',
    'jotr grca badl arch',
    'Annual growth leaves rings in the horns. Steep escape terrain matters as much to a herd as the plants it eats.',
  ],
  [
    'Giant sequoia',
    'sequ king yose',
    'Thick bark insulates living tissue from heat. Fire can open space in the canopy and expose mineral soil where seedlings take root.',
  ],
  [
    'Joshua tree',
    'jotr deva',
    'This branching yucca relies on tiny moths to carry pollen between flowers. Their larvae feed on some of the developing seeds.',
  ],
  [
    'Saguaro',
    'sagu',
    'Pleats allow the stem to expand after rain. A cavity first excavated by a woodpecker can shelter other birds in later years.',
  ],
  [
    'Geysers',
    'yell',
    'Water trapped in a hot underground plumbing system builds pressure. When some of it flashes to steam the expanding vapor drives an eruption.',
  ],
  [
    'Sandstone arches',
    'arch cany care',
    'Cracks separate rock into fins. Water and weathering widen openings through weaker parts, sometimes leaving a slender bridge of stone.',
  ],
  [
    'Glaciers',
    'glac glba mora kefj wrst',
    'Snow survives the summer and compresses under new layers. Once thick enough the ice flows under its own weight, grinding valleys as it goes.',
  ],
  [
    'Moose',
    'grte isro dena romo',
    'Long legs help the largest deer cross deep snow and wade into ponds for aquatic plants. Bulls grow and shed a set of antlers each year.',
  ],
  [
    'Black bear',
    'grsm yose shen bibe',
    'A black bear can wear a cinnamon coat. A changing diet of shoots, insects, berries and nuts follows the seasons.',
  ],
]
export function Guide() {
  const [params, set] = useSearchParams()
  const requested = Number(params.get('plate')) - 1
  const n = subjects[requested] ? requested : 0,
    wildlife = n < 4 || n >= 10,
    [title, ids, text] = subjects[n],
    items = ids.split(' ').map(park)
  return (
    <section className="wrap">
      <Heading k="Natural history • 12 illustrated plates" title="Field guide" />
      <div className="plates" id="plates" tabIndex={-1}>
        {subjects.map(([name], i) => (
          <button
            key={name}
            aria-pressed={i === n}
            onClick={() => {
              set({ plate: String(i + 1) }, { replace: true })
              requestAnimationFrame(() => {
                const plate = document.getElementById('plate')
                plate?.focus({ preventScroll: true })
                plate?.scrollIntoView({ block: 'start' })
              })
            }}
          >
            <img src={'img/spec' + i + '.webp'} alt="" />
            {name}
          </button>
        ))}
      </div>
      <div className="duo plate" id="plate" tabIndex={-1}>
        <img className="animal" src={'img/spec' + n + '.webp'} alt={title + ' illustration'} />
        <div>
          <small>Plate {n + 1} / 12</small>
          <h2>{title}</h2>
          <p className="lead">{text}</p>
          {wildlife && (
            <p>
              Keep the distance required by each park. Use binoculars, never feed wildlife and back away
              if an animal changes its behavior.{' '}
              <a href="https://www.nps.gov/subjects/watchingwildlife/people.htm">NPS guidance ↗</a>
            </p>
          )}
          <button
            className="btn light"
            onClick={() => {
              document.getElementById('plates')?.focus({ preventScroll: true })
              document.getElementById('plates')?.scrollIntoView()
            }}
          >
            All plates ↑
          </button>
        </div>
      </div>
      <h3>Associated parks</h3>
      {wildlife && <p>These parks offer suitable habitat. Sightings are never guaranteed.</p>}
      <Cards items={items} featured={[0, 1, 3, 10].includes(n) ? items[0].id : undefined} />
      <Atlas items={items} key={n} />
    </section>
  )
}
const themes: [string, number[], string][] = [
  ['Wildflowers', [2, 3, 4], 'grsm jotr sagu pinn'],
  ['Wildflowers', [5, 6, 7], 'mora glac romo'],
  ['Autumn color', [8, 9, 10], 'shen grsm acad grte'],
  ['Migration', [3, 4, 8, 9], 'kova dena indu'],
  ['Waterfalls', [3, 4, 5], 'yose olym cuva'],
  ['Snow', [11, 0, 1, 2], 'romo yell crla'],
  ['Stargazing', [0, 1, 2, 3, 4, 5, 6, 7, 8, 9, 10, 11], 'bibe jotr grba'],
  ['Desert walks', [9, 10, 11, 0, 1, 2, 3], 'deva bibe sagu'],
  ['Milder desert days', [10, 11, 0, 1, 2], 'jotr sagu deva'],
]
export function Seasons() {
  const [params, set] = useSearchParams()
  const index = months.indexOf(params.get('month') || '')
  const m = index === -1 ? new Date().getMonth() : index
  const lower = parks.filter((p) =>
    Object.values(byPark[p.id]).every(
      (year) => year[m] > 0 && year[m] * 12 < year.reduce((sum, count) => sum + count, 0),
    ),
  )
  const rows = themes.filter(([, ms]) => ms.includes(m))
  const groups = new Map(rows.map(([label, , ids]) => [label, ids.split(' ').map(park)]))
  groups.set('Lower historical visits', lower)
  const filter = groups.has(params.get('theme') || '') ? params.get('theme')! : ''
  const items = groups.get(filter) || parks.filter((p) => p.seasons.includes(season(m)))
  return (
    <section className="wrap">
      <Heading k="Seasonal explorer" title="A year outdoors" />
      <div className="months">
        {months.map((s, i) => (
          <button
            key={s}
            aria-pressed={m === i}
            onClick={() => {
              set({ month: s }, { replace: true })
            }}
          >
            {s}
          </button>
        ))}
      </div>
      <div className="row">
        {['', ...groups.keys()].map((s) => (
          <button
            key={s}
            className="btn light"
            aria-pressed={s === filter}
            onClick={() => set({ month: months[m], theme: s }, { replace: true })}
          >
            {s || season(m) + ' picks'}
          </button>
        ))}
      </div>
      <p>
        {filter === 'Lower historical visits'
          ? 'In each year from 2021 to 2025, these parks recorded visits in ' +
            months[m] +
            ' below their own monthly average. Check seasonal access before you travel.'
          : 'Timing varies with elevation, access and weather. The charts highlight ' +
            months[m] +
            ' for two parks from this selection.'}
      </p>
      <div className="duo charts">
        {items.slice(0, 2).map((p) => (
          <Chart key={p.id} p={p} annual highlight={m} />
        ))}
      </div>
      <h3 aria-live="polite">
        {months[m]} · {items.length} parks
      </h3>
      <Cards items={items} />
    </section>
  )
}
export function Numbers() {
  const rankings = ['Most visited', 'Least visited', 'Largest area', 'Smallest area']
  const [params, set] = useSearchParams()
  const sort = rankings.find((r) => r === params.get('rank')) || rankings[0],
    area = sort.includes('area'),
    a = area ? 'acres' : 'visits',
    ordered = [...parks].sort((p, q) => (q[a] - p[a]) * (/Least|Smallest/.test(sort) ? -1 : 1)),
    items = ordered.slice(0, 10)
  return (
    <section className="wrap">
      <Heading k="America in numbers" title={fmt(items[0][a]) + (area ? ' acres' : ' visits')}>
        <p>
          {items[0].name} leads this selection of ten parks.{' '}
          {area
            ? 'Areas exclude separately reported preserves.'
            : 'Visits count entries for recreation, including return trips.'}
        </p>
      </Heading>
      <Select
        title="Ranking"
        value={sort}
        options={rankings}
        change={(s) => set(s ? { rank: s } : {}, { replace: true })}
      />
      <table aria-label={sort} className="rank">
        <tbody>
          {items.map((p) => (
            <tr key={p.id}>
              <th>
                <Link to={'/park/' + p.id}>{p.name}</Link>
              </th>
              <td>
                <div
                  style={{
                    width: (p[a] / Math.max(...items.map((p) => p[a]))) * 100 + '%',
                    background: p.color,
                  }}
                />
              </td>
              <td>{fmt(p[a])}</td>
            </tr>
          ))}
        </tbody>
      </table>
      <Link to="/credits">
        {area
          ? 'NPS gross acreage • September 2026'
          : 'NPS • 2025 Statistical Abstract, including prior designations'}{' '}
        ↗
      </Link>
      <h2>Seasonal rhythms</h2>
      <div className="duo">
        <Chart p={park('yose')} />
        <Chart p={park('yell')} />
      </div>
    </section>
  )
}
export function Credits() {
  const [query, search] = useState('')
  const normalize = (s: string) =>
    s
      .normalize('NFD')
      .toLowerCase()
      .replace(/[\u0300-\u036fʻ’']/g, '')
  const credits = parks.filter((p) =>
    normalize(p.name + ' ' + place(p) + ' ' + p.pics.map((pic) => pic.credit).join(' ')).includes(
      normalize(query.trim()),
    ),
  )
  return (
    <section className="wrap credits">
      <Heading k="An independent project" title="Sources & credits" />
      <p>
        FRONTIER is independent of the National Park Service. This static edition reflects the{' '}
        <a href="https://www.nps.gov/aboutus/national-park-system.htm">NPS inventory</a> on December 31,
        2026. Always check current conditions directly with the park.
      </p>
      <p>
        <a href="https://irma.nps.gov/DataStore/DownloadFile/759491">NPS 2025 Statistical Abstract</a> •
        <a href="https://catalog.data.gov/dataset/nps-visitor-use-statistics-data-package-2025">
          Monthly NPS recreation visits, 2021–2025
        </a>
        . Recreation visits include the earlier monument and historical park designations of Chiricahua
        and Ocmulgee Mounds. Gross areas come from the{' '}
        <a href="https://www.nps.gov/subjects/lwcf/acreagereports.htm">
          NPS September 2026 acreage report
        </a>
        . The report predates both redesignations and includes the preserve at New River Gorge. National
        park dates use the{' '}
        <a href="https://en.wikipedia.org/wiki/List_of_national_parks_of_the_United_States">
          compiled park table
        </a>{' '}
        . Dates may differ from earlier protection, authorization or opening dates.
      </p>
      <p>
        Climate passages and activities come from the{' '}
        <a href="https://www.nps.gov/subjects/developer/index.htm">NPS API</a>. Access topics reflect
        mentions on NPS accessibility pages. Regional groups, season picks, essays and suggested stops
        are editorial. Map boundaries use Census geography via US Atlas. Posters and field plates use
        AI-assisted illustration and are interpretive.
      </p>
      <p>
        Photography courtesy of the US National Park Service except Santa Cruz Island by Adavyd, resized
        and converted under <a href="https://creativecommons.org/licenses/by-sa/4.0/">CC BY-SA 4.0</a>.
        NPS credits do not imply endorsement.
      </p>
      <h2>Photography</h2>
      <label className="query">
        <input
          aria-label="Search photo credits"
          type="search"
          placeholder="Park, state or photographer"
          value={query}
          onChange={(e) => search(e.target.value)}
        />
      </label>
      {!credits.length && <p role="status">No matching photo credits. Try another name.</p>}
      {credits.map((p) => (
        <div className="stop" key={p.id}>
          <h4>
            <a href={official(p)}>{p.name} ↗</a>
          </h4>
          {p.pics.map((i) => (
            <a key={i.key} href={i.url}>
              {i.title} • {i.credit} ↗<br />
            </a>
          ))}
        </div>
      ))}
    </section>
  )
}
