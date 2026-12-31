import { it, expect } from 'vitest'
import { park, parks, empty, parse, season, photo, art } from './core'
import { recommend } from './recommend'
import { existsSync } from 'node:fs'
it('has 65 individual records with resolvable photos, prints and access metadata', () => {
  expect(new Set(parks.map((p) => p.id)).size).toBe(65)
  for (const p of parks) {
    expect(p.coord[0]).toBeLessThan(0)
    expect(p.states.length).toBeGreaterThan(0)
    expect(p.stops).toHaveLength(3)
    expect(p.date).toMatch(/\d{4}$/)
    expect(p.activities.length).toBeGreaterThan(0)
    expect(existsSync('public/' + art(p))).toBeTruthy()
    p.pics.forEach((pic, i) => {
      expect(pic.credit).toMatch(/NPS|National Park Service|Adavyd/)
      for (const big of [true, false]) expect(existsSync('public/' + photo(p, big, i))).toBeTruthy()
    })
  }
  expect(park('ocmu').date).toBe('December 30, 2026')
})
it('recommends relevant unique parks deterministically', () => {
  const answers = ['Deserts', 'Winter', 'Stargazing', 'Either', 'Bighorn sheep', 'No preference']
  const r = recommend(answers)
  expect(recommend(answers)).toEqual(r)
  expect(new Set(r.map((i) => i.p.id)).size).toBe(3)
  expect(r[0].reasons).toContain('Deserts')
})
it('handles seasonal boundaries', () =>
  expect([0, 2, 5, 8, 11].map(season)).toEqual(['Winter', 'Spring', 'Summer', 'Fall', 'Winter']))
it('rejects damaged or oversized comparison imports', () => {
  expect(parse(JSON.stringify(empty))).toEqual(empty)
  for (const bad of [
    { trip: ['oops'] },
    { compare: parks.slice(0, 5).map((p) => p.id) },
    { entries: { yose: { note: 34 } } },
    { entries: { yose: { stops: ['x'] } } },
    { entries: { unknown: {} } },
  ])
    expect(() => parse(JSON.stringify({ ...empty, ...bad }))).toThrow()
})
import history from '../data/monthly.json'
it('covers every month of 2021–2025 and matches 65 NPS annual recreation totals', () => {
  expect(Object.keys(history)).toHaveLength(parks.length)
  for (const p of parks) {
    const series = history[p.id as keyof typeof history]
    expect(Object.keys(series)).toEqual(['2021', '2022', '2023', '2024', '2025'])
    for (const values of Object.values(series)) {
      expect(values).toHaveLength(12)
      expect(values.every((n) => Number.isInteger(n) && n >= 0)).toBe(true)
    }
    expect(series[2025].reduce((a, b) => a + b)).toBe(p.visits)
  }
})
