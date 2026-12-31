import { test, expect } from '@playwright/test'
import parks from '../src/parks.json' with { type: 'json' }
test('every destination and print opens at mobile width', async ({ page: p }) => {
  await p.setViewportSize({ width: 360, height: 800 })
  const errors: string[] = []
  p.on('pageerror', (e) => errors.push(e.message))
  p.on('response', (r) => {
    if (r.status() >= 400) errors.push(r.url())
  })
  for (const park of parks) {
    for (const kind of ['park', 'poster']) {
      await p.goto('./#/' + kind + '/' + park.id)
      await expect(p.locator('h1')).toHaveText(park.name, { useInnerText: false })
      const img = p.locator(kind === 'park' ? '.destination img' : '.poster img')
      await img.evaluate(async (im: HTMLImageElement) => {
        im.loading = 'eager'
        await im.decode()
      })
      if (await p.evaluate(() => document.body.scrollWidth > innerWidth + 1))
        errors.push(park.name + ' ' + kind + ' overflow')
    }
  }
  expect(errors).toEqual([])
})
test('keyboard and month explorer', async ({ page: p }) => {
  await p.goto('./#/parks')
  await p.getByRole('button', { name: 'Filters' }).click()
  await p.getByRole('button', { name: 'Season', exact: true }).focus()
  for (const key of ['Enter', 'ArrowDown', 'ArrowDown', 'Enter']) await p.keyboard.press(key)
  await expect(p).toHaveURL(/Season=Spring/)
  await p.goto('./#/seasons')
  await p.getByRole('button', { name: 'Jan', exact: true }).click()
  await p.getByRole('button', { name: 'Lower historical visits' }).click()
  await expect(p.locator('.cards article')).toHaveCount(49)
})
