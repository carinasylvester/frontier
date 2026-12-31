import { readFileSync, writeFileSync, readdirSync } from 'node:fs'
const pkg = JSON.parse(readFileSync('package.json', 'utf8'))
const seen = new Set()
const text = []
function include(name) {
  if (seen.has(name)) return
  seen.add(name)
  const path = 'node_modules/' + name + '/'
  const file = readdirSync(path).find((s) => /^licen[cs]e(\.(md|txt))?$/i.test(s))
  if (file) text.push(name + '\n' + readFileSync(path + file, 'utf8'))
  const meta = JSON.parse(readFileSync(path + 'package.json', 'utf8'))
  Object.keys(meta.dependencies || {}).forEach(include)
}
Object.keys(pkg.dependencies).forEach(include)
writeFileSync('public/licenses/libraries.txt', text.join('\n\n'))
