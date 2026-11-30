// Después del deploy: pide cada artículo y su og.jpg por la URL pública, en los
// dos hosts (con y sin www), para dos cosas:
//   1. CALENTAR el caché de Cloudflare: así, cuando alguien pega el enlace en
//      WhatsApp, el crawler recibe la página y la imagen desde el borde y no
//      espera al servidor (la vista previa se arma en el momento de pegar y
//      WhatsApp espera poco: si tarda, el mensaje sale sin tarjeta).
//   2. VERIFICAR que cada og.jpg responde 200, es image/jpeg y pesa <= 300 KB, y
//      que la página trae og:image. Si algo falla, sale con código 1 y el
//      deploy queda en rojo en vez de descubrirse cuando alguien comparte.
//
// Uso: node scripts/calentar-og.mjs            (lee dist/blog/*/)
// Env: HOSTS="https://a.com,https://www.a.com"  REINTENTOS=5

import { readdirSync, existsSync } from 'node:fs'

const HOSTS = (process.env.HOSTS || 'https://roberthestratega.com,https://www.roberthestratega.com')
  .split(',').map((h) => h.trim().replace(/\/+$/, '')).filter(Boolean)
const REINTENTOS = Number(process.env.REINTENTOS || 5)
const MAX_BYTES = 300 * 1024
const UA = 'facebookexternalhit/1.1 (+http://www.facebook.com/externalhit_uatext.php)'

const slugs = existsSync('dist/blog')
  ? readdirSync('dist/blog', { withFileTypes: true }).filter((d) => d.isDirectory() && existsSync(`dist/blog/${d.name}/index.html`)).map((d) => d.name)
  : []
if (!slugs.length) { console.error('::error::no hay dist/blog/*/index.html: corré el build antes'); process.exit(1) }

const dormir = (ms) => new Promise((r) => setTimeout(r, ms))

async function pedir(url, esperaMs = 15000) {
  const c = new AbortController()
  const t = setTimeout(() => c.abort(), esperaMs)
  try {
    const r = await fetch(url, { headers: { 'user-agent': UA }, signal: c.signal })
    const buf = Buffer.from(await r.arrayBuffer())
    return { r, buf }
  } finally { clearTimeout(t) }
}

async function revisar(host, slug) {
  const base = `${host}/blog/${slug}/`
  const errores = []
  for (let i = 1; i <= REINTENTOS; i++) {
    errores.length = 0
    try {
      const p = await pedir(base)
      if (p.r.status !== 200) errores.push(`página ${p.r.status}`)
      else if (!/property="og:image"/.test(p.buf.toString('utf8'))) errores.push('la página no trae og:image')
      const im = await pedir(`${base}og.jpg`)
      if (im.r.status !== 200) errores.push(`og.jpg ${im.r.status}`)
      else {
        const tipo = im.r.headers.get('content-type') || ''
        if (!tipo.startsWith('image/jpeg')) errores.push(`og.jpg content-type ${tipo}`)
        if (im.buf.length > MAX_BYTES) errores.push(`og.jpg pesa ${im.buf.length} B (> ${MAX_BYTES})`)
      }
    } catch (e) { errores.push(`red: ${e.name === 'AbortError' ? 'timeout' : e.message}`) }
    if (!errores.length) return null
    if (i < REINTENTOS) await dormir(2000 * i)
  }
  return `${base} -> ${errores.join('; ')}`
}

const tareas = HOSTS.flatMap((h) => slugs.map((s) => [h, s]))
const fallos = []
let hechas = 0
async function trabajador() {
  while (tareas.length) {
    const [h, s] = tareas.shift()
    const f = await revisar(h, s)
    if (f) fallos.push(f)
    hechas++
  }
}
await Promise.all(Array.from({ length: 4 }, trabajador))

console.log(`og: ${hechas} URLs revisadas (${slugs.length} artículos x ${HOSTS.length} hosts), ${fallos.length} con problema`)
if (fallos.length) {
  for (const f of fallos) console.error(`::error::${f}`)
  process.exit(1)
}
