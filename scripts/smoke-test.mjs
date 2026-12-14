// Smoke-Test für den Produktions-Build (dist/).
// Startet einen kleinen Static-Server mit SPA-Fallback und prüft,
// dass die wichtigsten Routen und Assets ausgeliefert werden.
// Voraussetzung: `npm run build` wurde vorher ausgeführt.
import { createServer } from 'node:http'
import { readFile, stat } from 'node:fs/promises'
import { extname, join, normalize } from 'node:path'

const distDir = join(process.cwd(), 'dist')

const mimeTypes = {
  '.html': 'text/html; charset=utf-8',
  '.js': 'text/javascript; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.json': 'application/json',
  '.webmanifest': 'application/manifest+json',
  '.png': 'image/png',
  '.svg': 'image/svg+xml',
  '.woff2': 'font/woff2',
}

async function fileExists(path) {
  try {
    return (await stat(path)).isFile()
  } catch {
    return false
  }
}

const server = createServer(async (req, res) => {
  try {
    const url = new URL(req.url, 'http://localhost')
    const safePath = normalize(decodeURIComponent(url.pathname)).replace(/^(\.\.[/\\])+/, '')
    let filePath = join(distDir, safePath)

    if (!(await fileExists(filePath))) {
      // SPA-Fallback wie auf GitHub Pages (404.html = index.html)
      filePath = join(distDir, 'index.html')
    }

    const body = await readFile(filePath)
    res.writeHead(200, { 'content-type': mimeTypes[extname(filePath)] ?? 'application/octet-stream' })
    res.end(body)
  } catch {
    res.writeHead(500)
    res.end('error')
  }
})

await new Promise((resolve) => server.listen(0, '127.0.0.1', resolve))
const base = `http://127.0.0.1:${server.address().port}`

let failures = 0
function check(name, ok) {
  console.log(`${ok ? '✓' : '✗'} ${name}`)
  if (!ok) failures++
}

try {
  if (!(await fileExists(join(distDir, 'index.html')))) {
    console.error('dist/index.html fehlt – bitte zuerst `npm run build` ausführen.')
    process.exit(1)
  }

  // Wichtige Routen müssen die App-Shell ausliefern
  const routes = ['/', '/willkommen', '/anmelden', '/rezepte', '/plan', '/verlauf']
  let indexHtml = ''
  for (const route of routes) {
    const res = await fetch(`${base}${route}`)
    const text = await res.text()
    if (route === '/') indexHtml = text
    check(`Route ${route} liefert App-Shell`, res.status === 200 && text.includes('<div id="root">'))
  }

  check('Titel ist Nellicious', indexHtml.includes('<title>Nellicious</title>'))

  // Alle in index.html referenzierten lokalen Assets müssen erreichbar sein
  const assetRefs = [...indexHtml.matchAll(/(?:src|href)="(\/[^"]+)"/g)].map((m) => m[1])
  check('index.html referenziert Assets', assetRefs.length > 0)
  for (const ref of assetRefs) {
    const res = await fetch(`${base}${ref}`)
    check(`Asset ${ref} erreichbar`, res.status === 200)
    await res.arrayBuffer()
  }
} finally {
  server.close()
}

if (failures > 0) {
  console.error(`\nSmoke-Test fehlgeschlagen: ${failures} Prüfung(en) nicht bestanden.`)
  process.exit(1)
}
console.log('\nSmoke-Test bestanden.')
