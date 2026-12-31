import { createServer } from 'node:http'
import { readFile } from 'node:fs/promises'
const types = {
  html: 'text/html',
  css: 'text/css',
  js: 'text/javascript',
  webp: 'image/webp',
  png: 'image/png',
  svg: 'image/svg+xml',
  woff2: 'font/woff2',
}
createServer(async (req, res) => {
  const file = req.url.split('?')[0]
  if (!file.startsWith('/frontier/') || file.includes('..')) return res.writeHead(404).end()
  const path = file.slice(10) || 'index.html'
  try {
    const bytes = await readFile('dist/' + path)
    res
      .writeHead(200, { 'Content-Type': types[path.split('.').pop()] || 'application/octet-stream' })
      .end(bytes)
  } catch {
    res.writeHead(404).end()
  }
}).listen(4268, '127.0.0.1')
