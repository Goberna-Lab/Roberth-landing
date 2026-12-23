// Genera, DESPUÉS de `vite build`, lo que necesitan los buscadores y las vistas previas:
//   - una página real por artículo: dist/blog/<slug>/index.html
//   - el índice del blog con todas las notas: dist/blog/index.html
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

// BRAVO_API permite apuntar a otra API (pruebas con un Bravo simulado); en producción no se define.
const BRAVO_API = process.env.BRAVO_API ?? 'https://bravo.goberna.us'
const TENANT = 'roberth'
const API = `${BRAVO_API}/v1/public/articles?tenant=${TENANT}`
const AUTOR = 'R.J. Bazan'

// Valores por defecto del sitio. Ajustes → SEO y medición de Bravo los puede reemplazar
// (ver deSitio y la sección "SEO de sitio" más abajo); si Bravo no responde o no tiene nada
// guardado, el sitio queda exactamente como estaba.
const SITE_POR_DEFECTO = 'https://roberthestratega.com'
let SITE = SITE_POR_DEFECTO
let SITE_NAME = 'Roberth Estratega'
let LOCALE = 'es_PE'
let OG_POR_DEFECTO = ''

const crudo = readFileSync('dist/index.html', 'utf8')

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

/* ------------------------------------------------------------------- SEO de sitio (Bravo) */
// Ajustes → SEO y medición de Bravo (ADR 0012): GET /v1/public/site-seo. Se lee AL CONSTRUIR
// (sin borrador: lo guardado sale con el próximo «Publicar sitio»). Todo puede venir null y
// entonces el sitio queda como estaba. Bravo ya valida cada campo; aquí se valida de nuevo y se
// escapa al escribir en el HTML, porque son datos, no código.

const GA4_RE = /^G-[A-Z0-9]{4,14}$/
const GTM_RE = /^GTM-[A-Z0-9]{4,10}$/
const PIXEL_RE = /^[0-9]{8,20}$/
const GSC_RE = /^[A-Za-z0-9_-]{10,128}$/
const LOCALE_RE = /^[a-z]{2}(_[A-Z]{2})?$/
const HTTPS_URL_RE = /^https:\/\/[^\s"'<>\\]{1,480}$/
const TEXTO_SEGURO_RE = /^[^<>"'\\\u0000-\u001f\u007f\u2028\u2029]{1,80}$/

const SEO_VACIO = {
  site_name: null,
  locale: null,
  default_og_image_url: null,
  org_logo_url: null,
  same_as: [],
  ga4_id: null,
  gtm_id: null,
  meta_pixel_id: null,
  canonical_base: null,
  gsc: null,
}

async function deSitio() {
  try {
    const r = await fetch(`${BRAVO_API}/v1/public/site-seo?tenant=${TENANT}`, { signal: AbortSignal.timeout(15000) })
    if (!r.ok) throw new Error(`HTTP ${r.status}`)
    const d = await r.json()
    const solo = (v, re) => (typeof v === 'string' && re.test(v) ? v : null)
    return {
      site_name: solo(d.site_name, TEXTO_SEGURO_RE),
      locale: solo(d.locale, LOCALE_RE),
      default_og_image_url: solo(d.default_og_image_url, HTTPS_URL_RE),
      org_logo_url: solo(d.org_logo_url, HTTPS_URL_RE),
      same_as: (Array.isArray(d.same_as) ? d.same_as : []).filter((u) => typeof u === 'string' && HTTPS_URL_RE.test(u)).slice(0, 10),
      ga4_id: solo(d.ga4_id, GA4_RE),
      gtm_id: solo(d.gtm_id, GTM_RE),
      meta_pixel_id: solo(d.meta_pixel_id, PIXEL_RE),
      canonical_base: solo(d.canonical_base, HTTPS_URL_RE),
      gsc: solo(d.gsc_site_verification, GSC_RE),
    }
  } catch (e) {
    console.warn(`[paginas-articulos] site-seo de Bravo no respondió (${e.message}): se usan los valores del repo`)
    return SEO_VACIO
  }
}

const seo = await deSitio()
if (seo.canonical_base) SITE = seo.canonical_base.replace(/\/+$/, '')
if (seo.site_name) SITE_NAME = seo.site_name
if (seo.locale) LOCALE = seo.locale
if (seo.default_og_image_url) OG_POR_DEFECTO = seo.default_og_image_url

/** index.html con lo que Bravo define: dominio, nombre, idioma, verificación de Search Console y el ID de GA4. */
function prepararBase(html) {
  // Dominio: si Bravo (site_base_url del sitio) es otro, todo el HTML lo sigue.
  let h = SITE === SITE_POR_DEFECTO ? html : html.replaceAll(SITE_POR_DEFECTO, SITE)
  h = h
    .replace(/(<meta\s+property="og:site_name"\s+content=")[^"]*(")/i, `$1${esc(SITE_NAME)}$2`)
    .replace(/(<meta\s+property="og:locale"\s+content=")[^"]*(")/i, `$1${esc(LOCALE)}$2`)
  const extras = [
    seo.gsc ? `<meta name="google-site-verification" content="${esc(seo.gsc)}" />` : '',
    // El ID de GA4 de Bravo lo lee src/analytics.ts en tiempo de ejecución (si no hay, usa el de config.ts).
    seo.ga4_id ? `<script id="site-seo" type="application/json">${JSON.stringify({ ga4_id: seo.ga4_id }).replace(/</g, '\\u003c')}</script>` : '',
  ].filter(Boolean)
  return extras.length ? h.replace(/<head>/i, `<head>\n    ${extras.join('\n    ')}`) : h
}

const base = prepararBase(crudo)

/**
 * Datos estructurados de la portada: el sitio, la página de perfil, R.J. Bazan y sus libros
 * (de src/libreria/data.ts, con ISBN y enlace a Amazon). Las redes salen de Bravo; si Bravo no
 * tiene ninguna, las del pie de la landing (SOCIALS en src/data.ts). El JSON-LD de La Orden del
 * Susurro (preventa) sigue en index.html.
 */
function grafoSitio(data, libros, descripcion) {
  const persona = {
    '@type': 'Person',
    '@id': `${SITE}/#persona`,
    name: AUTOR,
    alternateName: 'Roberto Bazan Ferrer',
    url: `${SITE}/`,
    image: `${SITE}/img/roberto-retrato.webp`,
    jobTitle: 'Consultor político y asesor legal',
    description: descripcion,
    worksFor: { '@type': 'Organization', name: 'Grupo Goberna', url: 'https://grupogoberna.com/' },
    knowsAbout: ['Estrategia política', 'Campañas electorales', 'Inteligencia y contrainteligencia', 'Operaciones psicológicas', 'Oratoria política', 'Lawfare'],
    sameAs: seo.same_as.length ? seo.same_as : data.SOCIALS.map((s) => s.href),
  }
  const web = { '@type': 'WebSite', '@id': `${SITE}/#sitio`, url: `${SITE}/`, name: SITE_NAME, inLanguage: 'es', publisher: { '@id': persona['@id'] } }
  const perfil = { '@type': 'ProfilePage', '@id': `${SITE}/#perfil`, url: `${SITE}/`, isPartOf: { '@id': web['@id'] }, mainEntity: { '@id': persona['@id'] }, inLanguage: 'es' }
  const dato = (b, k) => b.specs.find(([n]) => n === k)?.[1]
  const obras = libros
    .filter((b) => b.slug !== 'la-orden-del-susurro')
    .map((b) => {
      const isbn = dato(b, 'ISBN-13')
      const paginas = Number(dato(b, 'Páginas'))
      const anio = dato(b, 'Año de publicación')
      const comprar = b.amazon?.url ?? b.reserve?.kindle
      return {
        '@type': 'Book',
        '@id': `${SITE}/libreria/${b.slug}/#libro`,
        name: b.title,
        url: `${SITE}/libreria/${b.slug}/`,
        image: absoluta(b.cover3d),
        description: b.description,
        author: { '@id': persona['@id'] },
        publisher: { '@type': 'Organization', name: 'Goberna Editorial' },
        inLanguage: 'es',
        ...(isbn ? { isbn } : {}),
        ...(paginas ? { numberOfPages: paginas } : {}),
        ...(anio ? { datePublished: anio } : {}),
        ...(comprar ? { sameAs: comprar } : {}),
      }
    })
  const grafo = { '@context': 'https://schema.org', '@graph': [web, perfil, persona, ...obras] }
  return `<script type="application/ld+json">${JSON.stringify(grafo).replace(/</g, '\\u003c')}</script>`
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
<nav aria-label="Principal"><a href="/">${esc(SITE_NAME)}</a> · <a href="/blog/">Blog</a></nav>
<article>
<h1>${esc(a.titulo || a.title)}</h1>
${f}
${a.lead ? `<p><em>${esc(a.lead)}</em></p>` : ''}
${cuerpo(a)}
</article>
<p><a href="/blog/">Más artículos de ${esc(SITE_NAME)}</a></p>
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

function textoIndice(articulos, blog) {
  return `<div id="seo-fallback" style="${OCULTO}">
<nav aria-label="Principal"><a href="/">${esc(SITE_NAME)}</a></nav>
<h1>${esc(blog.titleGold)} ${esc(blog.title)}</h1>
<p>${esc(blog.text)}</p>
<ul>
${articulos.map((a) => `<li><a href="/blog/${a.slug}/">${esc(a.titulo || a.title)}</a> — ${esc(a.description)}</li>`).join('\n')}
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
  const imagen = liviana || (a.image ? absoluta(a.image) : OG_POR_DEFECTO || `${SITE}/og-image.jpg`)
  const propias = a.image
  const tags = [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(a.description)}" />`,
    a.noindex ? `<meta name="robots" content="noindex, follow" />` : '',
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="article" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${esc(LOCALE)}" />`,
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

/** Índice del blog (/blog/): la vista previa de la portada, con título, descripción y canonical propios. */
function paginaIndice(articulos, blog) {
  const url = `${SITE}/blog/`
  const titulo = `Blog | ${SITE_NAME}`
  const imagen = OG_POR_DEFECTO || `${SITE}/og-image.jpg`
  const datos = {
    '@context': 'https://schema.org',
    '@type': 'Blog',
    '@id': `${url}#blog`,
    url,
    name: titulo,
    description: blog.text,
    inLanguage: 'es',
    author: { '@type': 'Person', name: AUTOR, url: `${SITE}/` },
    blogPost: articulos.slice(0, 20).map((a) => ({ '@type': 'BlogPosting', headline: (a.titulo || a.title).slice(0, 110), url: `${SITE}/blog/${a.slug}/` })),
  }
  const tags = [
    `<title>${esc(titulo)}</title>`,
    `<meta name="description" content="${esc(blog.text)}" />`,
    `<link rel="canonical" href="${esc(url)}" />`,
    `<meta property="og:type" content="website" />`,
    `<meta property="og:site_name" content="${esc(SITE_NAME)}" />`,
    `<meta property="og:locale" content="${esc(LOCALE)}" />`,
    `<meta property="og:url" content="${esc(url)}" />`,
    `<meta property="og:title" content="${esc(titulo)}" />`,
    `<meta property="og:description" content="${esc(blog.text)}" />`,
    `<meta property="og:image" content="${esc(imagen)}" />`,
    `<meta name="twitter:card" content="summary_large_image" />`,
    `<meta name="twitter:title" content="${esc(titulo)}" />`,
    `<meta name="twitter:description" content="${esc(blog.text)}" />`,
    `<meta name="twitter:image" content="${esc(imagen)}" />`,
    `<script type="application/ld+json">${JSON.stringify(datos).replace(/</g, '\\u003c')}</script>`,
  ]
  const conMeta = sinVistaPrevia.replace(/<head>/i, `<head>\n    <meta charset="UTF-8" />\n    ${tags.join('\n    ')}`)
  return enRoot(conMeta, textoIndice(articulos, blog))
}

/* ------------------------------------------------------------------- sitemap y robots */

const dia = (iso) => (iso ? String(iso).slice(0, 10) : '')

function sitemap(articulos, libros) {
  const urls = [`  <url><loc>${SITE}/</loc></url>`, `  <url><loc>${SITE}/blog/</loc></url>`, `  <url><loc>${SITE}/libreria/</loc></url>`]
  for (const b of libros) urls.push(`  <url><loc>${SITE}/libreria/${b.slug}/</loc></url>`)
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

// Índice del blog: todas las notas que se indexan (las de noindex no se listan).
const blog = (await cargar('src/blog.ts')).BLOG
writeFileSync('dist/blog/index.html', paginaIndice(todas.filter((a) => !a.noindex), blog))

// Portada: mismo index.html, con el texto de respaldo (las páginas de nota ya salieron de `base`).
const descripcion = /<meta\s+name="description"\s+content="([^"]*)"/i.exec(base)?.[1] ?? ''
const data = await cargar('src/data.ts')
const libros = (await cargar('src/libreria/data.ts')).BOOKS
const portada = base.replace(/<\/head>/i, `    ${grafoSitio(data, libros, descripcion.replace(/&amp;/g, '&'))}\n  </head>`)
writeFileSync('dist/index.html', enRoot(portada, textoPortada(todas, data, descripcion.replace(/&amp;/g, '&'))))

writeFileSync('dist/sitemap.xml', sitemap(todas, libros))
writeFileSync('dist/robots.txt', ROBOTS)

const deBravoUsado = Object.entries({
  site_name: seo.site_name,
  locale: seo.locale,
  default_og_image_url: seo.default_og_image_url,
  org_logo_url: seo.org_logo_url,
  same_as: seo.same_as.length ? seo.same_as : null,
  ga4_id: seo.ga4_id,
  gsc_site_verification: seo.gsc,
  canonical_base: seo.canonical_base,
})
  .filter(([, v]) => v)
  .map(([k]) => k)
console.log(`[paginas-articulos] SEO de sitio de Bravo en uso: ${deBravoUsado.length ? deBravoUsado.join(', ') : 'nada guardado (valores del repo)'}`)
// El sitio todavía no carga estos dos: se avisa para que nadie crea que ya funcionan.
for (const k of ['gtm_id', 'meta_pixel_id']) {
  if (seo[k]) console.warn(`[paginas-articulos] Bravo tiene ${k} pero este sitio aún no lo usa`)
}
console.log(
  `[paginas-articulos] ${total} páginas (${remotos.length} de Bravo, ${total - remotos.length} locales) + índice /blog/, ` +
    `sitemap con ${todas.filter((a) => !a.noindex).length + 3 + libros.length} URLs y robots.txt`,
)
