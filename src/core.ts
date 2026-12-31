import parks from './parks.json'
export { parks }
export type Park = (typeof parks)[number]
export const park = (id: string) => parks.find((p) => p.id === id)!
export const states = Object.fromEntries(
  'AK Alaska|AR Arkansas|AS American Samoa|AZ Arizona|CA California|CO Colorado|FL Florida|GA Georgia|HI Hawaiʻi|ID Idaho|IL Illinois|IN Indiana|KY Kentucky|ME Maine|MI Michigan|MN Minnesota|MO Missouri|MT Montana|NC North Carolina|ND North Dakota|NM New Mexico|NV Nevada|OH Ohio|OR Oregon|SC South Carolina|SD South Dakota|TN Tennessee|TX Texas|UT Utah|VA Virginia|VI Virgin Islands|WA Washington|WV West Virginia|WY Wyoming'
    .split('|')
    .map((s) => [s.slice(0, 2), s.slice(3)]),
)
export const place = (p: Park) => p.states.map((s) => states[s]).join(', ')
export const coordinates = (p: Park) =>
  Math.abs(p.coord[1]).toFixed(4) +
  '° ' +
  (p.coord[1] < 0 ? 'S' : 'N') +
  '  ' +
  Math.abs(p.coord[0]).toFixed(4) +
  '° W'
export const photo = (p: Park, big = false, n = 0) =>
  'img/' + p.pics[n].key + '-' + (big ? 1920 : 640) + '.webp'
export const art = (p: Park) => 'img/' + p.id + '.webp'
export const official = (p: Park, path = 'index') => {
  const usePlan =
    (path === 'permitsandreservations' &&
      'acad badl blca cong dena deva gaar havo katm kefj kova lavo npsa redw seki'
        .split(' ')
        .includes(p.code)) ||
    (path === 'safety' && ['jeff', 'olym', 'sagu'].includes(p.code))
  return (
    'https://www.nps.gov/' +
    p.code +
    '/' +
    (path === 'index' ? '' : 'planyourvisit/') +
    (usePlan ? 'index' : path) +
    '.htm'
  )
}
export const fmt = (n: number) => n.toLocaleString('en-US')
export const months = 'Jan Feb Mar Apr May Jun Jul Aug Sep Oct Nov Dec'.split(' ')
export const seasons = ['Spring', 'Summer', 'Fall', 'Winter']
export const season = (m: number) => seasons[Math.floor(((m + 10) % 12) / 3)]
export type Entry = {
  saved?: boolean
  visited?: boolean
  date?: string
  note?: string
  favorite?: string
  art?: boolean
  plan?: string
  start?: string
  end?: string
  stops?: string[]
}
export type Journal = { entries: Record<string, Entry>; trip: string[]; compare: string[] }
export const empty: Journal = { entries: {}, trip: [], compare: [] }
export function parse(raw: string): Journal {
  const { entries, trip, compare } = JSON.parse(raw)
  if (
    !entries ||
    typeof entries !== 'object' ||
    Array.isArray(entries) ||
    ![trip, compare].every(
      (a) => Array.isArray(a) && a.every((k) => park(k)) && new Set(a).size === a.length,
    ) ||
    compare.length > 4
  )
    throw Error()
  for (const [k, e] of Object.entries(entries)) {
    if (!park(k) || !e || typeof e !== 'object' || Array.isArray(e)) throw Error()
    for (const [f, v] of Object.entries(e))
      if (
        f === 'stops'
          ? !Array.isArray(v) || !v.every((s) => park(k).stops.includes(s))
          : typeof v !== (['saved', 'visited', 'art'].includes(f) ? 'boolean' : 'string')
      )
        throw Error()
  }
  return { entries, trip, compare }
}
export function download(name: string, data: Blob) {
  const a = document.createElement('a')
  a.href = URL.createObjectURL(data)
  a.download = name
  a.click()
  setTimeout(() => URL.revokeObjectURL(a.href), 5000)
}
export const sources = (p: Park, n = 0) =>
  [640, 1152, 1920].map((w) => 'img/' + p.pics[n].key + '-' + w + '.webp ' + w + 'w').join(', ')
