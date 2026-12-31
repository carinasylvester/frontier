import { test, expect } from '@playwright/test'
import AxeBuilder from '@axe-core/playwright'
import { readFile } from 'node:fs/promises'
test('navigation, filters, sharing and map', async ({ page: p }) => {
  await p.goto('./')
  await p.getByLabel('Next landscape').click()
  await expect(p.locator('.location')).toContainText('Yosemite')
  await p.getByText('Explore the Parks', { exact: true }).click()
  await p.getByRole('searchbox').fill('Yose')
  await p.reload()
  await expect(p.locator('.cards article')).toHaveCount(1)
  await p.getByText('Clear all').click()
  await p.getByRole('button', { name: 'Filters' }).click()
  await p.getByRole('button', { name: 'State', exact: true }).click()
  await p.getByRole('button', { name: 'California', exact: true }).click()
  await expect(p.locator('.cards article')).toHaveCount(9)
  await p.getByRole('button', { name: 'Map', exact: true }).click()
  await p.getByLabel('Zoom in').click()
  await p.locator('.marker').first().click()
  await expect(p.locator('.preview img')).toBeVisible()
  await p.locator('.preview').getByText('Compare', { exact: true }).click()
  await p.locator('.preview .row a').filter({ hasText: 'Compare' }).click()
  await expect(p.locator('thead img')).toHaveCount(1)
})
test('passport and backup', async ({ page: p }) => {
  await p.goto('./#/park/yose')
  await p.getByLabel('Save Yosemite to passport').click()
  await p.getByLabel('My Passport').click()
  await p.getByLabel('Visited', { exact: true }).check()
  await p.getByLabel('Journal notes').fill('Merced')
  await p.reload()
  await expect(p.locator('.stamp')).toHaveCount(1)
  await expect(p.getByLabel('Journal notes')).toHaveValue('Merced')
  let dl = p.waitForEvent('download')
  await p.getByText('Export backup').click()
  const path = await (await dl).path()
  p.on('dialog', (d) => d.accept())
  await p.getByText('Delete local data').click()
  await expect(p.locator('.stamp')).toHaveCount(0)
  await p
    .locator('input[type=file]')
    .setInputFiles({ name: 'backup.json', mimeType: 'application/json', buffer: await readFile(path) })
  await expect(p.locator('.stamp')).toHaveCount(1)
})
test('recommendations and comparison', async ({ page: p }) => {
  await p.goto('./#/discover')
  for (const name of ['Mountains', 'Summer', 'Hiking', 'Big icons', 'Moose', 'No preference'])
    await p.getByRole('button', { name, exact: true }).click()
  await p.getByText('Compare these parks').click()
  await expect(p.locator('thead img')).toHaveCount(3)
})
test('artwork and itinerary downloads', async ({ page: p }) => {
  await p.goto('./#/poster/yose')
  await p.getByText('Save artwork').click()
  for (const name of ['Desktop', 'Mobile', 'Poster •']) {
    let dl = p.waitForEvent('download')
    await p.locator('.file').filter({ hasText: name }).click()
    expect((await readFile(await (await dl).path())).length).toBeGreaterThan(2e5)
  }
  await p.goto('./#/roadbook?route=utah')
  await p.getByText('Append journey').click()
  await p.getByLabel('Move Zion down').click()
  await p.getByLabel('Trip notes').first().fill('<b>Sunset</b>')
  await p.reload()
  await expect(p.locator('.entry').first()).toContainText('Bryce Canyon')
  let dl = p.waitForEvent('download')
  await p.getByText('Download HTML').click()
  expect(await readFile(await (await dl).path(), 'utf8')).toContain('&lt;b&gt;Sunset&lt;/b&gt;')
})
test('mobile menu and posters', async ({ page: p }) => {
  await p.setViewportSize({ width: 375, height: 800 })
  await p.goto('./')
  await p.getByRole('button', { name: 'Navigation' }).click()
  await p.getByLabel('Explore Parks menu').click()
  await p.getByText('Poster Collection').click()
  await expect(p.locator('.poster')).toHaveCount(65)
  await p.locator('.poster').first().click()
  await expect(p.locator('.shop')).toBeVisible()
})
for (const width of [390, 1440])
  test('responsive and axe ' + width, async ({ page: p }) => {
    await p.setViewportSize({ width, height: 900 })
    const errors: string[] = []
    p.on('pageerror', (e) => errors.push(e.message))
    p.on('response', (r) => {
      if (r.status() >= 400) errors.push(r.url())
    })
    for (const s of [
      '',
      'parks',
      'parks?view=Posters',
      'parks?view=Map',
      'park/yose',
      'guide',
      'passport',
      'discover',
      'seasons',
      'numbers',
      'roadbook',
      'compare',
      'poster/yose',
    ]) {
      await p.goto('./#/' + s)
      await p.waitForTimeout(380)
      await p.locator('h1').first().waitFor()
      const overflow = await p.evaluate(() => document.body.scrollWidth - innerWidth)
      if (overflow > 1) errors.push(s + ' overflow ' + overflow)
      const a = await new AxeBuilder({ page: p })
        .withTags(['wcag2a', 'wcag2aa', 'wcag21aa', 'wcag22aa'])
        .analyze()
      for (const v of a.violations)
        errors.push(s + ' ' + v.id + ' ' + v.nodes[0].target + ' ' + v.nodes[0].failureSummary)
    }
    expect(errors).toEqual([])
  })
test('season changes, field plates and saved artwork', async ({ page: p }) => {
  await p.goto('./#/guide')
  await p.getByRole('button', { name: 'Joshua tree', exact: true }).click()
  await expect(p.locator('.plate h2')).toHaveText('Joshua tree')
  await p.goto('./#/poster/bibe')
  await p.getByText('Save artwork').click()
  await p.goto('./#/passport')
  await expect(p.locator('.poster')).toContainText('Big Bend')
  await p.goto('./#/parks')
  await p.getByRole('searchbox').fill('Hawaii Volcanoes')
  await expect(p.locator('.cards article')).toHaveCount(1)
  await p.getByRole('button', { name: 'List', exact: true }).click()
  await expect(p.locator('.List article')).toContainText('Volcanoes')
})
