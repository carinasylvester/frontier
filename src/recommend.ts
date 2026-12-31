import { parks } from './core'
export const questions = [
  [
    'Which landscape calls to you?',
    'Mountains',
    'Forests',
    'Deserts',
    'Coastlines',
    'Wetlands',
    'Volcanoes',
    'Caves',
    'Glaciers',
  ],
  ['When will you travel?', 'Spring', 'Summer', 'Fall', 'Winter'],
  [
    'How will you explore?',
    'Hiking',
    'Scenic driving',
    'Water activities',
    'Camping',
    'Stargazing',
    'Wildlife watching',
  ],
  ['Which pace suits you?', 'Fewer visits', 'Big icons', 'Either'],
  [
    'Who would you love to see?',
    'Bison',
    'Moose',
    'Black bear',
    'Bighorn sheep',
    'Birds',
    'Surprise me',
  ],
  [
    'Prioritize access resources?',
    'Wheelchair',
    'Audio description',
    'Braille',
    'Captioning',
    'No preference',
  ],
]
export function recommend(a: string[]) {
  return parks
    .map((p) => {
      const matches = [
        p.land.includes(a[0]),
        p.seasons.includes(a[1]),
        p.activities.includes(a[2]),
        a[3] === 'Fewer visits' ? p.visits < 500000 : a[3] === 'Big icons' && p.visits >= 2000000,
        a[4] === 'Birds'
          ? /hawk|eagle|falcon|bird|owl|loon|condor|woodpecker|nutcracker|nēnē/i.test(p.life)
          : p.life.startsWith(a[4]),
        p.access.includes(a[5]),
      ]
      return {
        p,
        weight: matches.reduce((v, yes, i) => v + (yes ? [4, 3, 3, 1, 2, 5][i] : 0), 0),
        reasons: a.filter((_, i) => matches[i]),
      }
    })
    .sort((x, y) => y.weight - x.weight || x.p.name.localeCompare(y.p.name, 'en'))
    .slice(0, 3)
}
