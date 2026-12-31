import { readFileSync, writeFileSync } from 'node:fs'
import sources from '../data/sources.json' with { type: 'json' }
import inks from '../data/inks.json' with { type: 'json' }
const regions = {
  West: 'CA OR WA NV HI AS',
  Southwest: 'TX AZ NM UT',
  Rockies: 'CO WY ID MT',
  Alaska: 'AK',
  Midwest: 'MO MI MN OH IN ND SD',
  Southeast: 'VA WV GA NC TN KY AR SC FL VI',
  Northeast: 'ME',
}
const terrain = {
  c: 'Coastlines',
  m: 'Mountains',
  g: 'Glaciers',
  w: 'Wetlands',
  v: 'Volcanoes',
  f: 'Forests',
  p: 'Plains',
  k: 'Caves',
  d: 'Deserts',
}
const activities = {
  'Water activities': /Boating|Paddling|Swimming|Snorkeling|Kayak/,
  Hiking: /Hiking/,
  Camping: /Camping/,
  Stargazing: /Astronomy|Star/,
  'Scenic driving': /Scenic Driving/,
  'Wildlife watching': /Wildlife|Birdwatching/,
}
const rows = readFileSync('data/notes.txt', 'utf8').trim().split('\n')
const colors = {
  c: '125569',
  d: '934725',
  v: '733f37',
  m: '305465',
  p: '795329',
  w: '285e54',
  f: '225440',
  k: '594338',
  g: '26556d',
}
const special = {
  yose: '254e42',
  glac: '245671',
  grte: '4d4a60',
  grsm: '365665',
  jotr: '77482d',
  bibe: '20354b',
  yell: '17625d',
  grca: '94391c',
  zion: '783622',
  olym: '2e5231',
  acad: '324963',
  romo: '3c5660',
}
const data = rows.map((line, i) => {
  const [id, t, s, life, stops, intro] = line.split('|'),
    { acts, ...p } = sources[i]
  if (p.id !== id || !intro || !p.acres || !p.visits || !p.pics.length) throw Error(id)
  return {
    ...p,
    name: p.name.replace('St.Elias', 'St. Elias'),
    weather: p.weather
      .replace(/^Today's Weather: .*?CLIMATE /, '')
      .replace(/ (For more information visit|Visit http|For detailed weather information, visit).*/, ''),
    region: Object.keys(regions).find((r) => regions[r].split(' ').includes(p.states[0])),
    color: '#' + (special[id] || inks[id] || colors[t[0]]),
    land: [...t].map((k) => terrain[k]),
    seasons: [...s].map((k) => ({ p: 'Spring', s: 'Summer', w: 'Winter', f: 'Fall' })[k]),
    life,
    stops: stops.split(','),
    intro,
    activities: Object.keys(activities).filter((a) => activities[a].test(acts)),
  }
})
if (data.length !== 65 || data.some((p) => !p.region)) throw Error('Inventory mismatch')
writeFileSync('src/parks.json', JSON.stringify(data, null, 1) + '\n')
