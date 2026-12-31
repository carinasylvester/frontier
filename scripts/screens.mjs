import { chromium } from 'playwright'
import { writeFile } from 'node:fs/promises'
import sharp from 'sharp'
const browser = await chromium.launch()
const results = []
for (const [name, route, width, height] of [
  ['desktop', '', 1440, 900],
  ['tablet', '', 820, 1100],
  ['mobile', '', 390, 844],
  ['map', 'parks?view=Map', 1340, 1320],
  ['yosemite', 'park/yose', 1440, 1080],
  ['prints', 'parks?view=Posters', 1440, 1160],
  ['guide', 'guide', 1366, 1150],
]) {
  const p = await browser.newPage({ viewport: { width, height }, reducedMotion: 'reduce' })
  await p.addInitScript(() => {
    window.metrics = { cls: 0 }
    for (const type of ['largest-contentful-paint', 'layout-shift'])
      new PerformanceObserver((list) => {
        for (const e of list.getEntries()) {
          if (type === 'layout-shift') {
            if (!e.hadRecentInput) window.metrics.cls += e.value
          } else window.metrics.lcp = e.startTime
        }
      }).observe({ type, buffered: true })
  })
  await p.goto('http://127.0.0.1:4268/frontier/#/' + route)
  await p.waitForLoadState('networkidle')
  await p.evaluate(() => document.fonts.ready)
  await p.waitForTimeout(420)
  await sharp(await p.screenshot())
    .jpeg({ quality: 91 })
    .toFile('docs/' + name + '.jpg')
  results.push({
    name,
    width,
    height,
    ...(await p.evaluate(() => ({
      ...window.metrics,
      resources: performance.getEntriesByType('resource').length,
      bytes: performance.getEntriesByType('resource').reduce((a, b) => a + b.transferSize, 0),
    }))),
  })
  await p.close()
}
await browser.close()
await writeFile('docs/metrics.json', JSON.stringify(results, null, 2) + '\n')
