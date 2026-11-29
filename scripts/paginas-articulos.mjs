// Genera, DESPUÉS de `vite build`, lo que necesitan los buscadores y las vistas previas:
//   - una página real por artículo: dist/blog/<slug>/index.html
//   - dist/sitemap.xml y dist/robots.txt
//   - texto real (h1, resumen, cuerpo, enlaces) dentro del HTML de la portada y de cada nota
//
// Por qué: el sitio es una SPA y los artículos viven en el hash (#/blog/<slug>). Los
// rastreadores de vista previa (WhatsApp, Facebook, LinkedIn, X) no ejecutan JavaScript ni
// leen lo que va después del `#`: siempre ven el index.html de la portada y muestran su
// imagen. Cada página generada es el MISMO index.html con las etiquetas og:/twitter:/canonical
// de ESA nota. La SPA (useArticleRoute) reconoce la ruta /blog/<slug>/ y abre la nota: no hay redirect.
//
// El HTML de cada página también lleva el contenido de la nota dentro de #root, en un bloque
// visualmente oculto (#seo-fallback): quien no ejecuta JavaScript (rastreadores, buscadores de IA)
// lee el texto y sigue los enlaces; en cuanto la SPA monta, React reemplaza ese bloque por la
// página real, que muestra el mismo contenido.
//
// Las notas salen de Bravo (/v1/public/articles) y de los artículos locales de src/blog.ts
// (respaldo). Si Bravo no responde, se generan solo las locales y el build NO falla: una nota
// nueva aparece en la próxima publicación (Bravo reconstruye el sitio al publicar).
// De Bravo se respetan los campos SEO de cada nota: título y descripción SEO, imagen social,
// canonical_url y noindex (una nota con noindex no entra al sitemap y lleva robots noindex).

import { readFileSync, mkdirSync, writeFileSync, existsSync } from 'node:fs'
import { resolve } from 'node:path'
import { runnerImport } from 'vite'
import sharp from 'sharp'

const SITE = 'https://roberthestratega.com'
const API = 'https://bravo.goberna.us/v1/public/articles?tenant=roberth'
const SITE_NAME = 'Roberth Estratega'
const AUTOR = 'R.J. Bazan'

const base = readFileSync('dist/index.html', 'utf8')

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const limpio = (s) => String(s ?? '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim()
const absoluta = (u) => (/^https?:\/\//i.test(u) ? u : `${SITE}/${String(u).replace(/^\//, '')}`)
const mime = (u) => (/\.png(\?|$)/i.test(u) ? 'image/png' : /\.webp(\?|$)/i.test(u) ? 'image/webp' : 'image/jpeg')

/** Mismo criterio que sanitizeHtml de src/bravo.ts: el cuerpo de Bravo se limpia antes de usarlo. */
const sanea = (html) =>
  String(html ?? '')
    .replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/[\s/]on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/[\s/]on\w+\s*=\s*'[^']*'/gi, '')
    .replace(/[\s/]on\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/(href|src|srcset|xlink:href)\s*=\s*"(?:javascript|data):[^"]*"/gi, '$1="#"')
    .replace(/(href|src|srcset|xlink:href)\s*=\s*'(?:javascript|data):[^']*'/gi, "$1='#'")

const MESES = { ENE: 1, FEB: 2, MAR: 3, ABR: 4, MAY: 5, JUN: 6, JUL: 7, AGO: 8, SEP: 9, OCT: 10, NOV: 11, DIC: 12 }
/** "23-OCT-2026" (formato de las notas locales) → "2026-10-23". */
const aISO = (s) => {
  const m = /^(\d{2})-([A-Z]{3})-(\d{4})$/.exec(s ?? '')
  return m && MESES[m[2]] ? `${m[3]}-${String(MESES[m[2]]).padStart(2, '0')}-${m[1]}` : null
}

/** Carga un módulo TS del sitio (src/blog.ts, src/data.ts) tal como lo ve Vite. */
async function cargar(ruta) {
  const { module } = await runnerImport(resolve(process.cwd(), ruta))
  return module
}

/** Artículos locales (src/blog.ts): texto completo, sin parsear el archivo con regex. */
async function locales() {
  const blog = await cargar('src/blog.ts')
  return blog.ARTICLES.map((x) => ({
    slug: x.slug,
    title: `${x.title[0]} ${x.title[1]}`.trim(),
    description: x.excerpt,
    image: absoluta(x.image),
    // Archivo local (public/…): se lee de disco, sin red.
    archivo: `public${x.image.startsWith('/') ? '' : '/'}${x.image}`,
    posicion: x.imagePosition,
    lead: x.lead,
    blocks: x.blocks,
    fecha: aISO(x.date),
  }))
}

/** Artículos de Bravo; vacío si la API no responde (no rompe el build). */
async function deBravo() {
  try {
    const r = await fetch(API, { signal: AbortSignal.timeout(15000) })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const data = await r.json()
    if (!Array.isArray(data)) return []
    return data
      .filter((a) => /^[a-z0-9-]+$/.test(a.slug ?? ''))
      .map((a) => ({
        slug: a.slug,
        title: limpio(a.seo_title || a.title),
        // Título visible de la nota (el SEO puede ser distinto): va en el h1 del texto de respaldo.
        titulo: limpio(a.title),
        description: limpio(a.seo_description || a.excerpt) || limpio(a.body_html).slice(0, 200),
        image: a.og_image_url || a.cover_image_url || '',
        posicion: a.cover_position || '',
        lead: limpio(a.excerpt),
        html: a.body_html,
        fecha: a.published_at || null,
        noindex: a.noindex === true,
        canonical: /^https?:\/\//i.test(a.canonical_url ?? '') ? a.canonical_url : '',
      }))
  } catch (e) {
    console.warn(`[paginas-articulos] Bravo no respondió (${e.message}): solo artículos locales`)
    return []
  }
}

/** El index.html de la portada, sin sus etiquetas de vista previa. */
const sinVistaPrevia = base
  .replace(/<meta\s+charset="[^"]*"\s*\/?>/i, '')
  .replace(/<title>[\s\S]*?<\/title>/i, '')
  .replace(/<link\s[^>]*rel="canonical"[^>]*>/gi, '')
  .replace(/<meta\s[^>]*?(?:property|name)="(?:og:[^"]*|twitter:[^"]*|description)"[^>]*>/gi, '')

const OG_W = 1200
const OG_H = 630

/**
 * Imagen de vista previa liviana, alojada en el propio sitio. WhatsApp descarta las imágenes
 * de más o menos 300–600 KB (la portada de una nota fácilmente pesa 800 KB+) y entonces muestra
 * el título sin foto. Se recorta a 1200×630 respetando el encuadre elegido en el panel
 * ("X% Y%") y se guarda como JPG de calidad media: ~100–150 KB. Si algo falla, se devuelve
 * null y la página usa la imagen original.
 */
async function imagenLiviana(a) {
  try {
    let entrada
    if (a.archivo && existsSync(a.archivo)) {
      entrada = readFileSync(a.archivo)
    } else if (/^https?:\/\//i.test(a.image)) {
      const r = await fetch(a.image, { signal: AbortSignal.timeout(20000) })
      if (!r.ok) throw new Error(`HTTP ${r.status}`)
      entrada = Buffer.from(await r.arrayBuffer())
    } else {
      return null
    }
    const m = /^(\d{1,3}(?:\.\d+)?)% (\d{1,3}(?:\.\d+)?)%$/.exec(a.posicion || '')
    const px = m ? Math.min(100, Number(m[1])) / 100 : 0.5
    const py = m ? Math.min(100, Number(m[2])) / 100 : 0.3
    const redimensionada = await sharp(entrada)
      .rotate()
      .resize(OG_W, OG_H, { fit: 'outside' })
      .toBuffer({ resolveWithObject: true })
    const { width, height } = redimensionada.info
    const salida = await sharp(redimensionada.data)
      .extract({
        left: Math.round((width - OG_W) * px),
        top: Math.round((height - OG_H) * py),
        width: OG_W,
        height: OG_H,
      })
      .jpeg({ quality: 80, mozjpeg: true })
      .toBuffer()
    writeFileSync(`dist/blog/${a.slug}/og.jpg`, salida)
    return `${SITE}/blog/${a.slug}/og.jpg`
  } catch (e) {
    console.warn(`[paginas-articulos] sin imagen liviana para ${a.slug} (${e.message}): se usa la original`)
    return null
  }
}

/* ------------------------------------------------------- texto para quien no ejecuta JS */

/** Bloque oculto a la vista: el texto sigue en el HTML para los rastreadores sin JavaScript. */
const OCULTO =
  'position:absolute;width:1px;height:1px;margin:-1px;padding:0;border:0;overflow:hidden;clip:rect(0,0,0,0);white-space:nowrap'

const negritas = (t) => t.replace(/\*\*(.+?)\*\*/g, '<strong>$1</strong>')

/** Cuerpo de la nota en HTML: el de Bravo (limpio) o los bloques de src/blog.ts. */
const cuerpo = (a) =>
  a.html !== undefined
    ? sanea(a.html)
    : a.blocks
        .map((b) => (b.type === 'h2' ? `<h2>${esc(b.text)}</h2>` : `<p>${negritas(esc(b.text))}</p>`))
        .join('\n')

const fechaLegible = (iso) => (iso ? new Date(iso).toLocaleDateString('es-PE', { day: 'numeric', month: 'long', year: 'numeric', timeZone: 'UTC' }) : '')

function textoArticulo(a) {
  const f = a.fecha ? `<p><time datetime="${esc(String(a.fecha).slice(0, 10))}">${esc(fechaLegible(a.fecha))}</time></p>` : ''
  return `<div id="seo-fallback" style="${OCULTO}">
<nav aria-label="Principal"><a href="/">${SITE_NAME}</a> · <a href="/#blog">Blog</a></nav>
<article>
<h1>${esc(a.titulo || a.title)}</h1>
${f}
${a.lead ? `<p><em>${esc(a.lead)}</em></p>` : ''}
${cuerpo(a)}
</article>
<p><a href="/#blog">Más artículos de ${SITE_NAME}</a></p>
</div>`
}

function textoPortada(articulos, data, descripcion) {
  const li = (arr) => arr.map((x) => `<li>${x}</li>`).join('\n')
  const lead = data.ABOUT.lead.map((t) => t.text).join('')
  return `<div id="seo-fallback" style="${OCULTO}">
<h1>${esc(data.HERO.name)} — ${esc(data.HERO.roles.join(', '))}</h1>
<p>${esc(descripcion)}</p>
<h2>${esc(data.ABOUT.titleTop)} ${esc(data.ABOUT.titleBottom)}</h2>
<p>${esc(lead)}. ${esc(data.ABOUT.text)}</p>
<h2>Servicios</h2>
<ul>
${li(data.SERVICES.map((s) => esc(s)))}
</ul>
<h2>Libros</h2>
<ul>
${li(data.BOOKS.map((b) => `<a href="${esc(b.url)}">${esc(b.title.replace(/\s*\n\s*/g, ' '))}</a>`))}
</ul>
<h2>Blog</h2>
<ul>
${li(articulos.map((a) => `<a href="/blog/${a.slug}/">${esc(a.titulo || a.title)}</a> — ${esc(a.description)}`))}
</ul>
</div>`
}

/** Mete el texto de respaldo en <div id="root">; React lo reemplaza al montar. */
const enRoot = (html, texto) => html.replace(/<div id="root">\s*<\/div>/i, `<div id="root">\n${texto}\n</div>`)

/* ------------------------------------------------------------------- datos estructurados */

/** BlogPosting de la nota (el JSON-LD del libro de la portada se deja tal cual). */
function jsonLdArticulo(a, url, imagen) {
  const datos = {
    '@context': 'https://schema.org',
    '@type': 'BlogPosting',
    '@id': `${url}#articulo`,
    mainEntityOfPage: { '@type': 'WebPage', '@id': url },
    headline: (a.titulo || a.title).slice(0, 110),
    description: a.description,
    image: [imagen],
    inLanguage: 'es',
    ...(a.fecha ? { datePublished: a.fecha, dateModified: a.fecha } : {}),
    author: { '@type': 'Person', name: AUTOR, url: `${SITE}/` },
  }
  return `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`
}

function pagina(a, liviana) {
  const url = a.canonical || `${SITE}/blog/${a.slug}/`
  const urlPropia = `${SITE}/blog/${a.slug}/`
  const titulo = `${a.title} | ${SITE_NAME}`
  const imagen = liviana || (a.image ? absoluta(a.image) : `${SITE}/og-image.jpg`)
  const propias = a.image
  const tags = [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(a.description)}" />`,
    a.noindex ? `<meta name="robots" content="noindex, follow" />` : '',
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="${SITE_NAME}" />`,
    `<meta property="og:locale" content="es_PE" />`,
    `<meta property="og:url" content="${esc(urlPropia)}" />`,
    `<meta property="og:title" content="${esc(titulo)}" />`,
    `<meta property="og:description" content="${esc(a.description)}" />`,
    `<meta property="og:image" content="${esc(imagen)}" />`,
    propias ? `<meta property="og:image:type" content="${liviana ? 'image/jpeg' : mime(imagen)}" />` : '',
    liviana ? `<meta property="og:image:width" content="${OG_W}" />` : '',
    liviana ? `<meta property="og:image:height" content="${OG_H}" />` : '',
    `<meta property="og:image:alt" content="${esc(a.title)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(titulo)}" />`,
    `<meta name="twitter:description" content="${esc(a.description)}" />`,
    `<meta name="twitter:image" content="${esc(imagen)}" />`,
    jsonLdArticulo(a, urlPropia, imagen),
  ].filter(Boolean)
  const conMeta = sinVistaPrevia.replace(/<head>/i, `<head>\n    <meta charset="UTF-8" />\n    ${tags.join('\n    ')}`)
  return enRoot(conMeta, textoArticulo(a))
}

/* ------------------------------------------------------------------- sitemap y robots */

const dia = (iso) => (iso ? String(iso).slice(0, 10) : '')

function sitemap(articulos) {
  const urls = [`  <url><loc>${SITE}/</loc></url>`]
  for (const a of articulos) {
    if (a.noindex) continue
    const lm = dia(a.fecha)
    urls.push(`  <url><loc>${SITE}/blog/${a.slug}/</loc>${lm ? `<lastmod>${lm}</lastmod>` : ''}</url>`)
  }
  return `<?xml version="1.0" encoding="UTF-8"?>\n<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9">\n${urls.join('\n')}\n</urlset>\n`
}

const ROBOTS = `User-agent: *
Allow: /
Disallow: /panel/

Sitemap: ${SITE}/sitemap.xml
`

/* ------------------------------------------------------------------------------ main */

const remotos = await deBravo()
const todas = []
const vistos = new Set()
// Bravo primero: si una nota existe en los dos lados, gana la de Bravo (igual que en el sitio).
for (const a of [...remotos, ...(await locales())]) {
  if (vistos.has(a.slug)) continue
  vistos.add(a.slug)
  todas.push(a)
}

let total = 0
for (const a of todas) {
  mkdirSync(`dist/blog/${a.slug}`, { recursive: true })
  const liviana = a.image ? await imagenLiviana(a) : null
  writeFileSync(`dist/blog/${a.slug}/index.html`, pagina(a, liviana))
  total++
}

// Portada: mismo index.html, con el texto de respaldo (las páginas de nota ya salieron de `base`).
const descripcion = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(base)?.[1] ?? ''
const data = await cargar('src/data.ts')
writeFileSync('dist/index.html', enRoot(base, textoPortada(todas, data, descripcion.replace(/&amp;/g, '&'))))

writeFileSync('dist/sitemap.xml', sitemap(todas))
writeFileSync('dist/robots.txt', ROBOTS)

console.log(
  `[paginas-articulos] ${total} páginas (${remotos.length} de Bravo, ${total - remotos.length} locales), ` +
    `sitemap con ${todas.filter((a) => !a.noindex).length + 1} URLs y robots.txt`,
)
