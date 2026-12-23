// Genera, DESPUÉS de `vite build`, una página real por cada ruta de la librería:
//   dist/libreria/index.html, dist/libreria/coleccion/index.html y dist/libreria/<slug>/index.html
//
// Por qué: el sitio es estático. Sin estos archivos, abrir /libreria/... directamente (o
// recargar) daría 404. Cada página es el MISMO index.html con su título, descripción,
// canonical y etiquetas og:/twitter: propias; main.tsx ve la ruta /libreria/ y monta la tienda.
//
// Corre ANTES de paginas-articulos.mjs, que agrega el texto de la landing dentro de #root
// de dist/index.html: así las páginas de la librería no llevan ese texto.

import { readFileSync, mkdirSync, writeFileSync } from 'node:fs'
import { resolve } from 'node:path'
import { runnerImport } from 'vite'

const SITE = 'https://roberthestratega.com'
const html = readFileSync('dist/index.html', 'utf8')
const { module } = await runnerImport(resolve(process.cwd(), 'src/libreria/data.ts'))
const { BOOKS } = module

const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;')
const corto = (s, n = 155) => (s.length <= n ? s : s.slice(0, s.lastIndexOf(' ', n)) + '…')

// index.html precarga las imágenes del hero de la portada; la librería no las usa. En su lugar,
// la tienda precarga las de su propio hero (fondo y foto del autor) y las fichas no precargan nada.
const PRECARGA_PORTADA = /\s*<link rel="preload" as="image" href="\/img\/hero-[^"]*"[^>]*>/g
const PRECARGA_TIENDA = ['hero-fondo', 'hero-autor']
  .map((n) => `  <link rel="preload" as="image" href="/libreria/${n}.webp" fetchpriority="high" />\n  `)
  .join('')

// index.html trae el JSON-LD de La Orden del Susurro (preventa de la portada): en la librería
// se quita, y cada ficha lleva el de su propio libro.
const JSON_LD = /\s*<!--[^>]*?-->\s*<script type="application\/ld\+json">[\s\S]*?<\/script>|\s*<script type="application\/ld\+json">[\s\S]*?<\/script>/g

const dato = (b, k) => b.specs.find(([n]) => n === k)?.[1]
const absoluta = (u) => (/^https?:\/\//i.test(u) ? u : `${SITE}/${String(u).replace(/^\//, '')}`)

/** Datos estructurados (schema.org Book) de la ficha: autor, ISBN, portada y enlace a Amazon. */
function libroLd(b) {
  const isbn = dato(b, 'ISBN-13')
  const paginas = Number(dato(b, 'Páginas'))
  const anio = dato(b, 'Año de publicación')
  const comprar = b.amazon?.url ?? b.reserve?.kindle
  const ld = {
    '@context': 'https://schema.org',
    '@type': 'Book',
    '@id': `${SITE}/libreria/${b.slug}/#libro`,
    name: b.title,
    url: `${SITE}/libreria/${b.slug}/`,
    image: absoluta(b.cover3d),
    description: b.description,
    author: { '@type': 'Person', '@id': `${SITE}/#persona`, name: 'R.J. Bazan', url: `${SITE}/` },
    publisher: { '@type': 'Organization', name: 'Goberna Editorial' },
    inLanguage: 'es',
    ...(isbn ? { isbn } : {}),
    ...(paginas ? { numberOfPages: paginas } : {}),
    ...(anio ? { datePublished: anio } : {}),
    ...(comprar ? { sameAs: comprar } : {}),
  }
  return `  <script type="application/ld+json">${JSON.stringify(ld).replace(/</g, '\\u003c')}</script>\n  `
}

function pagina({ path, title, description, book }) {
  const url = `${SITE}${path}`
  const t = esc(title)
  const d = esc(corto(description))
  return html
    .replace(JSON_LD, '')
    .replace('</head>', `${book ? libroLd(book) : ''}</head>`)
    .replace(PRECARGA_PORTADA, '')
    .replace('</head>', `${path === '/libreria/' ? PRECARGA_TIENDA : ''}</head>`)
    .replace(/<title>[^<]*<\/title>/, `<title>${t}</title>`)
    .replace(/(<link rel="canonical" href=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:url" content=")[^"]*"/, `$1${url}"`)
    .replace(/(<meta property="og:title" content=")[^"]*"/, `$1${t}"`)
    .replace(/(<meta name="twitter:title" content=")[^"]*"/, `$1${t}"`)
    .replace(/(name="description"\s+content=")[^"]*"/, `$1${d}"`)
    .replace(/(property="og:description"\s+content=")[^"]*"/, `$1${d}"`)
    .replace(/(name="twitter:description"\s+content=")[^"]*"/, `$1${d}"`)
}

const paginas = [
  {
    path: '/libreria/',
    title: 'Librería | Goberna Editorial',
    description: 'Los libros de R. J. Bazan: inteligencia, estrategia, comunicación política y Lawfare. En físico, digital y audiolibro.',
  },
  {
    path: '/libreria/coleccion/',
    title: 'Construye tu biblioteca estratégica | Goberna Editorial',
    description: 'Elige la cantidad de libros y personaliza tu colección de Goberna Editorial.',
  },
  ...BOOKS.map((b) => ({
    path: `/libreria/${b.slug}/`,
    title: `${b.title} | Goberna Editorial`,
    description: b.description,
    book: b,
  })),
]

for (const p of paginas) {
  const dir = resolve('dist', p.path.replace(/^\//, ''))
  mkdirSync(dir, { recursive: true })
  writeFileSync(resolve(dir, 'index.html'), pagina(p))
}
console.log(`librería: ${paginas.length} páginas en dist/libreria/`)
