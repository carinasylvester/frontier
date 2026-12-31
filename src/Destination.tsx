import { Link, useParams } from 'react-router-dom'
import { useState } from 'react'
import { scaleLinear } from 'd3'
import { ArrowUpRight, Download, Heart } from 'lucide-react'
import {
  park,
  parks,
  sources,
  photo,
  art,
  place,
  coordinates,
  official,
  fmt,
  months,
  download,
  type Park,
} from './core'
import { Cards, Tools, Poster, useBook, Heading } from './shared'
import { byPark, source } from './Visits'
import { trails } from './trails'
export const elevation: Record<string, string> = {
  yose: '≈2,000–13,000 ft',
  grsm: '≈875–6,643 ft',
  grca: '≈2,500–8,400 ft (river to North Rim)',
  romo: '7,800 to over 14,000 ft',
  chir: '5,124–7,310 ft (entrance to Sugarloaf)',
  havo: '≈4,000 ft at Kīlauea summit',
  grsa: '≈8,000 ft (dunes area)',
}
const essays: Record<string, string> = {
  yose: 'Stand where you can see both the river and the rim. The Merced has a gentle slope through the valley, yet the tributaries arriving from above have to fall hundreds of feet to meet it. A much larger glacier once deepened this main valley, leaving its side valleys hanging. Come back to the same bend in spring and autumn to see how closely the falls follow the snowpack.',
  glac: 'The mountains are part of the story of an ancient sea. Find a slab of sedimentary rock with ripple marks and imagine the shallow water that shaped it. Compare that fine texture with the enormous U-shaped valleys visible along Going-to-the-Sun Road. Moving water made both marks, one under the sea and the other frozen into rivers of ice.',
  yell: 'Try dividing a day between a thermal basin and the grasslands. At Old Faithful, time is measured in eruptions. In Lamar Valley the slower clock is the movement of grazing animals. A pair of binoculars reveals details invisible from the road, from the dark curve of a horn to the birds following the herd.',
  grca: 'Start by finding a single band of pale rock and tracing it around a side canyon. Across the gap it appears again at almost the same height. You are rebuilding, by eye, the immense plateau that the Colorado and its tributaries have cut apart. Return later to see side canyons emerge in shadow.',
  grte: 'Look for the low wooded ridges along the margins of Jenny Lake. These moraines are piles of rubble pushed aside or left behind by moving ice. Their curves make a gentle counterpoint to the steep eastern face of the range, where movement along the Teton fault lifted the mountains relative to Jackson Hole.',
  zion: 'Look high on a sunlit wall for pale lines that sweep diagonally across the cliff. The tilted beds preserve the slip faces of dunes from an ancient sand sea. Now turn to the river. Every flood carries a little more of that sand downstream, past the green fringe of Fremont cottonwoods.',
  olym: 'Move from the Hoh to the coast and keep an eye on the trees. In one place they stand draped in moss, in another they lie stripped and silver above the tide line. Rivers carry these giants out of the forest. Waves turn them into part of the beach.',
  acad: 'On the summit, look for long scratches in the granite. Ice dragged stones across the bedrock as it moved toward the sea. Down on the coast the work continues on a smaller scale as waves turn fragments of that same stone over and over on cobble beaches.',
  jotr: 'A Joshua tree records its history in branches. Flowering can send a stem off in a new direction, as can damage to the growing tip. Look across a stand at dusk, when the smallest forks show clearly against the sky. Each silhouette is a record of a different sequence of events.',
  grsm: 'A spring walk begins on the forest floor. Trilliums and other woodland flowers take advantage of the brief interval before the canopy fills in. As the season advances, the same change travels up the slopes. A drive toward Newfound Gap can feel like turning back the calendar.',
  romo: 'From the shore of Bear Lake, pick out the dark line where spruce and fir begin to give way to open ground. At the edge of the tundra, wind prunes trees into low, weathered forms. Above them, summer flowers grow close to the soil in the shelter of rocks.',
  bibe: 'Read the Chisos from the basin upward. As the slopes climb into cooler air, desert scrub yields to woodland. These isolated mountain forests shelter animals far from similar habitat. After dark, the same ring of peaks makes a jagged frame around the stars.',
}
const accessLinks = [
  ['Official park site', 'index'],
  ['Alerts & conditions', 'conditions'],
  ['Fees & passes', 'fees'],
  ['Permits & reservations', 'permitsandreservations'],
  ['Accessibility', 'accessibility'],
  ['Safety', 'safety'],
  ['Plan your visit', 'indexplan'],
]
export const monthly: Record<string, [string, number[], string]> = {
  yose: [
    '2010–2024',
    [120827, 134729, 160225, 250943, 372595, 526209, 624559, 607000, 511200, 388581, 196374, 154033],
    'visitation',
  ],
  yell: [
    '2014–2018',
    [28837, 33088, 22266, 44027, 401449, 780652, 947688, 839787, 663651, 223777, 14323, 20434],
    'visitationstats',
  ],
}
export function Chart({
  p,
  annual = false,
  highlight,
}: {
  p: Park
  annual?: boolean
  highlight?: number
}) {
  const [period, a, path]: [string, number[], string] =
      annual || !monthly[p.id] ? ['2025', byPark[p.id]['2025'], source] : monthly[p.id],
    scale = scaleLinear([0, Math.max(...a)], [0, 100])
  return (
    <div className="chart">
      <h4>{p.name} • monthly visits</h4>
      <small>
        {path === source ? 'Recreation visits' : 'Mean recreation visits'} •{' '}
        <a href={path === source ? source : official(p, path)}>NPS {period} ↗</a>
      </small>
      {highlight !== undefined && (
        <p className="monthValue">
          <strong>
            {months[highlight]} {period}
          </strong>{' '}
          · {fmt(a[highlight])} visits
        </p>
      )}
      <div className="bars" aria-hidden>
        {a.map((n, i) => (
          <div key={i} title={fmt(n)}>
            <div
              style={{
                height: scale(n) + '%',
                background: i === highlight ? 'var(--orange)' : p.color,
                opacity: highlight === undefined || i === highlight ? 1 : 0.58,
              }}
            />
            {months[i][0]}
          </div>
        ))}
      </div>
      <details>
        <summary>Monthly data</summary>
        <table>
          <tbody>
            {a.map((n, i) => (
              <tr key={i}>
                <th>{months[i]}</th>
                <td>{fmt(n)}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </details>
    </div>
  )
}
export function facts(p: Park) {
  return {
    Location: place(p),
    'National park date': p.date,
    'Gross acres · Sep 2026': fmt(p.acres),
    'Recreation visits · 2025':
      fmt(p.visits) + (['chir', 'ocmu'].includes(p.id) ? ' (prior designation)' : ''),
    'Elevation notes': elevation[p.id] || 'Not tabulated',
    Landscape: p.land.join(', '),
    'Season picks': p.seasons.join(', '),
    'Wildlife & plants': p.life,
    Activities: p.activities.join(', ') || 'See NPS',
    'Access topics': p.access.join(', ') || 'See NPS',
  }
}
export function Facts({ p }: { p: Park }) {
  return (
    <dl>
      {Object.entries(facts(p)).map(([k, v]) => (
        <div key={k}>
          <dt>{k}</dt>
          <dd>{v}</dd>
        </div>
      ))}
    </dl>
  )
}
export function Planning({ p }: { p: Park }) {
  return (
    <div className="links">
      {accessLinks.map(([k, path]) => (
        <a
          key={k}
          href={
            path === 'indexplan'
              ? official(p).replace('index.htm', 'planyourvisit/index.htm')
              : official(p, path)
          }
        >
          {k}
          <ArrowUpRight size={16} />
        </a>
      ))}
    </div>
  )
}
function Profile() {
  return (
    <div className="panel">
      <h3>Mist Trail ascent</h3>
      <small>Yosemite • distance out / elevation gain</small>
      <svg viewBox="0 0 480 180" role="img" aria-label="Cumulative ascent to Nevada Fall via Mist Trail">
        <path d="M5 170L142 142 214 100 475 30V170H5" fill="#d3ddbf" />
        <path d="M5 170L142 142 214 100 475 30" fill="none" stroke="#32614c" strokeWidth="4" />
        {[
          [142, 142],
          [214, 100],
          [475, 30],
        ].map(([x, y]) => (
          <circle key={x} cx={x} cy={y} r={5} fill="#bb4112" />
        ))}
        <g fontSize="14">
          <text x="8" y="126">
            Footbridge
          </text>
          <text x="104" y="87">
            Vernal Fall
          </text>
          <text x="382" y="17">
            Nevada Fall
          </text>
        </g>
      </svg>
      <table>
        <tbody>
          {['Footbridge', 'Vernal Fall', 'Nevada Fall'].map((s, i) => (
            <tr key={s}>
              <th>{s}</th>
              <td>{[0.8, 1.2, 2.7][i]} mi</td>
              <td>+{[400, 1000, 2000][i]} ft</td>
            </tr>
          ))}
        </tbody>
      </table>
      <p>
        Checkpoints joined schematically, using half the{' '}
        <a href={official(park('yose'), 'vernalnevadatrail')}>NPS round-trip distances ↗</a>. Check
        current detours.
      </p>
    </div>
  )
}
export function Destination({ poster = false }: { poster?: boolean }) {
  const p = park(useParams().id || '')
  if (!p)
    return (
      <section className="wrap">
        <Heading k="Off the trail" title="Park not found" />
        <Link to="/parks">Browse all parks →</Link>
      </section>
    )
  if (poster) return <PrintShop key={p.id} p={p} />
  const related = parks
    .filter((v) => v !== p)
    .sort((a, b) => score(b) - score(a))
    .slice(0, 3)
  function score(a: Park) {
    return a.land.filter((l) => p.land.includes(l)).length * 2 + Number(a.region === p.region)
  }
  return (
    <div style={{ '--accent': p.color } as React.CSSProperties}>
      <section className="destination" style={{ background: p.color }}>
        <img
          srcSet={sources(p)}
          sizes="(max-width:720px) 850px, 100vw"
          src={photo(p, true)}
          alt={p.pics[0].altText}
        />
        <div>
          <small>
            {place(p)}　 /　 {coordinates(p)}
          </small>
          <h1>{p.name}</h1>
          <div className="eyebrow">National Park　 •　 Est. {p.date.slice(-4)}</div>
        </div>
      </section>
      <section className="wrap detail">
        <Tools p={p} />
        <div className="columns">
          <article>
            <p className="lead">{p.intro}</p>
            <div className="eyebrow">
              <i />
              On the ground
            </div>
            <h2>Places to explore</h2>
            {p.stops.map((s, i) => (
              <div className="stop" key={s}>
                <small>
                  0{i + 1} / {i === 2 ? 'On foot' : 'Landmark'}
                </small>
                <h3>{s}</h3>
              </div>
            ))}
            <p>
              Add these stops to your roadbook. Confirm access, trail status and reservations with the
              park before traveling.
            </p>
            {essays[p.id] && (
              <>
                <figure>
                  <img
                    srcSet={sources(p, 1)}
                    sizes="(max-width:720px) 100vw, 50vw"
                    src={photo(p, true, 1)}
                    loading="lazy"
                    alt={p.pics[1].altText}
                  />
                  <figcaption>
                    {p.pics[1].title} • {p.pics[1].credit}
                  </figcaption>
                </figure>
                <h3>A closer look</h3>
                <p>{essays[p.id]}</p>
              </>
            )}
            {trails[p.id] && (
              <div className="panel">
                <small>Trail journal</small>
                <h3>{trails[p.id][0]}</h3>
                <p>{trails[p.id][1]}</p>
                <a
                  href={
                    'https://www.nps.gov/' +
                    trails[p.id][2] +
                    (trails[p.id][2].endsWith('.pdf') ? '' : '.htm')
                  }
                >
                  Official trail notes ↗
                </a>
              </div>
            )}
            {p.id === 'yose' && <Profile />}
            <h3>When to go</h3>
            <p>{p.seasons.join(' and ')} are our picks. Typical conditions from the NPS follow below.</p>
            <p>{p.weather}</p>
            <div className="panels">
              <div>
                <small>Wildlife & vegetation</small>
                <p>{p.life}</p>
                <Link to="/guide">Field guide →</Link>
              </div>
              <div>
                <small>Ways to explore</small>
                <p>{p.activities.join(' · ')}</p>
                <Link to="/seasons">Seasonal calendar →</Link>
              </div>
            </div>
            <Chart p={p} annual />
            <h3>Plan with the park</h3>
            <Planning p={p} />
          </article>
          <aside>
            <h3>Field notes</h3>
            <Facts p={p} />
            <Link to="/credits">Sources & photo credits ↗</Link>
            <Link className="collect" to={'/poster/' + p.id}>
              <Poster p={p} />
              Collect the poster →
            </Link>
          </aside>
        </div>
        <h2>Further afield</h2>
        <Cards items={related} />
      </section>
    </div>
  )
}
async function renderPrint(p: Park, format: string) {
  const c = document.createElement('canvas'),
    ctx = c.getContext('2d')!,
    img = new Image()
  img.src = art(p)
  await img.decode()
  await document.fonts.load('100px Anton')
  const wide = format === 'Desktop',
    mobile = format === 'Mobile',
    w = (c.width = wide ? 2560 : mobile ? 1440 : 1800),
    h = (c.height = wide ? 1440 : mobile ? 2880 : 2400)
  ctx.fillStyle = p.color
  ctx.fillRect(0, 0, w, h)
  const side = wide ? h * 0.9 : w * 0.92,
    x = wide ? h * 0.05 : w * 0.04,
    y = wide ? h * 0.05 : mobile ? 600 : x
  ctx.imageSmoothingQuality = 'high'
  ctx.fillStyle = '#fff3d4'
  ctx.fillRect(x - 10, y - 10, side + 20, side + 20)
  ctx.drawImage(img, x, y, side, side)
  const center = wide ? 1960 : w / 2,
    base = wide ? 775 : y + side + 270
  ctx.textAlign = 'center'
  ctx.font = '210px Anton'
  ctx.fillText(p.name.toUpperCase(), center, base, wide ? 1060 : w * 0.9)
  ctx.font = 'bold 48px monospace'
  ctx.fillText(
    'NATIONAL PARK    /    ' + p.states.join(' + '),
    center,
    base + 106,
    wide ? 1030 : w * 0.88,
  )
  ctx.font = 'bold 36px monospace'
  ctx.fillText('F R O N T I E R    ✦    ' + p.date.slice(-4), center, base + 207)
  const file = await new Promise<Blob>((resolve, reject) =>
    c.toBlob((blob) => (blob ? resolve(blob) : reject(Error('Unable to create image')))),
  )
  download(p.id + '-' + format + '.png', file)
}
function PrintShop({ p }: { p: Park }) {
  const { entry, update } = useBook(),
    on = !!entry(p.id).art,
    [busy, set] = useState(false),
    [message, notify] = useState('')
  return (
    <section className="wrap duo shop">
      <Poster p={p} />
      <div>
        <Heading k={'Frontier print series / ' + (parks.indexOf(p) + 1)} title={p.name} />
        <p>{p.intro}</p>
        <button className="btn" aria-pressed={on} onClick={() => update(p.id, { art: !on })}>
          <Heart fill={on ? 'currentColor' : 'none'} />
          {on ? 'Saved in passport' : 'Save artwork'}
        </button>
        <h4>Download artwork</h4>
        {['Poster', 'Desktop', 'Mobile'].map((s, i) => (
          <button
            className="file"
            key={s}
            disabled={busy}
            onClick={async () => {
              set(true)
              try {
                notify('Preparing ' + s.toLowerCase() + '…')
                await renderPrint(p, s)
                notify(s + ' download started.')
              } catch {
                notify('Download failed. Check your connection and try again.')
              } finally {
                set(false)
              }
            }}
          >
            <Download />
            {s} • {['1800 × 2400', '2560 × 1440', '1440 × 2880'][i]} PNG
          </button>
        ))}
        <p>
          <span role="status" className="fileStatus">
            {message}
          </span>
          <Link to={'/park/' + p.id}>Explore {p.name} →</Link>
        </p>
        <Link to="/parks?view=Posters">← All posters</Link>
      </div>
    </section>
  )
}
