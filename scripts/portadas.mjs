// Genera las portadas 3D de la librería en public/libreria/portadas/<slug>-400.webp y -800.webp.
//
//   node scripts/portadas.mjs                        (todos)
//   node scripts/portadas.mjs la-orden-del-susurro   (solo esos slugs)
//
// Todas salen con el mismo lienzo 4:5 y el libro con el mismo alto y centrado igual, para que se
// vean alineadas en el catálogo, en "Próximas lecturas" y en la vista rápida.
//
// Fuentes: los mockups de grupogoberna.com (fondo blanco, se descargan a tmp/portadas-originales/,
// que no se versiona) y, para PSYOPS II y La Orden del Susurro, las portadas del hero de la librería
// (ya traen transparencia). El fondo blanco se quita en quitarFondo(): la sombra queda como negro
// semitransparente, así se ve bien sobre el gris de las tarjetas y sobre el azul de "Próximas lecturas".

import { existsSync, mkdirSync, readFileSync, writeFileSync } from 'node:fs'
import sharp from 'sharp'

sharp.cache(false)

const WP = 'https://grupogoberna.com/wp-content/uploads/'
const TMP = 'tmp/portadas-originales'
const OUT = 'public/libreria/portadas'

const FUENTES = {
  'manual-de-inteligencia-y-contrainteligencia': { url: WP + '2025/07/mockup-manual-inteligencia-2.jpg' },
  'el-poder-de-la-oratoria-e-imagen-politica': { url: WP + '2023/02/PORTADA-LIBRO-MODIFICADA-BLANCO-1.png' },
  'war-room-en-campanas-electorales': { url: WP + '2023/02/Mockup-War-Room.jpg' },
  'guerra-electoral-el-poder-en-las-sombras': { url: WP + '2023/02/Mockup-Guerra-Electoral.jpg' },
  'lawfare-guerra-juridica-en-la-politica': { url: WP + '2023/02/Mockup-Lawfare.jpg' },
  'maquina-electoral': { url: WP + '2023/02/Mockup-Maquina-Electoral.jpg' },
  'manual-del-consultor-politico': { url: WP + '2023/02/PORTADA-LIBRO-MODIFICADA-2-BLANCO-1.png' },
  // El mockup de la web es la 1.ª edición (sin el "II"): se usa la portada del hero.
  'psyops-ii-edicion': { file: 'public/libreria/hero-psyops.webp' },
  'la-orden-del-susurro': { file: 'public/libreria/hero-susurro.webp' },
  // Tapa dura de PSYOPS II para «Elige tu audiolibro» (PNG con transparencia, en tmp/, no se versiona).
  'psyops-audio': { file: `${TMP}/psyops-audio.png` },
}

const W = 800
const H = 1000
const ALTO_LIBRO = 0.86 // alto del libro sobre el alto del lienzo
const ARRIBA = 0.05 // margen superior; debajo queda lugar para la sombra
const OSCURO = 60 // 255 - min(r,g,b) a partir del cual un píxel puede ser libro
const SAT_SOMBRA = 14 // diferencia máxima entre canales para que un píxel cuente como gris (fondo o sombra)
const SALTO = 18 // cambio de luminancia máximo entre vecinos dentro del fondo; el borde del libro lo supera
const SOMBRA_HERO = 0.5 // opacidad que conserva la sombra de las portadas del hero
const MAX_KB = { 800: 88, 400: 34 }

async function original(slug, { url, file }) {
  if (file) return readFileSync(file)
  const local = `${TMP}/${slug}${url.slice(url.lastIndexOf('.'))}`
  if (!existsSync(local)) {
    const res = await fetch(url)
    if (!res.ok) throw new Error(`${url}: ${res.status}`)
    mkdirSync(TMP, { recursive: true })
    writeFileSync(local, Buffer.from(await res.arrayBuffer()))
  }
  return readFileSync(local)
}

/**
 * Recibe RGBA con fondo blanco y devuelve RGBA con el fondo transparente y la caja del libro.
 *
 * 1. Sombra: se rellena desde los bordes de la imagen avanzando solo por gris neutro que cambia de a
 *    poco. Eso cubre el blanco y la sombra, que es un degradado suave aunque junto al libro llegue a
 *    ser casi tan oscura como una tapa negra.
 * 2. Libro: la envolvente convexa (el libro en perspectiva es convexo) de los píxeles oscuros que el
 *    relleno no alcanzó. Dentro queda opaco, con las páginas blancas incluidas.
 * 3. Fuera de la envolvente se aplica "color a alfa" contra blanco: la sombra queda como negro
 *    semitransparente y el borde antialiasado del libro, suave.
 */
function quitarFondo(px, w, h) {
  const lum = (i) => (px[i] * 299 + px[i + 1] * 587 + px[i + 2] * 114) / 1000
  const neutro = (i) => Math.max(px[i], px[i + 1], px[i + 2]) - Math.min(px[i], px[i + 1], px[i + 2]) <= SAT_SOMBRA
  const sombra = new Uint8Array(w * h)
  const pila = []
  const sembrar = (p) => { if (!sombra[p] && neutro(p * 4)) { sombra[p] = 1; pila.push(p) } }
  for (let x = 0; x < w; x++) { sembrar(x); sembrar((h - 1) * w + x) }
  for (let y = 0; y < h; y++) { sembrar(y * w); sembrar(y * w + w - 1) }
  while (pila.length) {
    const p = pila.pop(), x = p % w, l = lum(p * 4)
    for (const q of [x > 0 ? p - 1 : -1, x < w - 1 ? p + 1 : -1, p - w, p + w]) {
      if (q < 0 || q >= w * h || sombra[q]) continue
      if (neutro(q * 4) && Math.abs(lum(q * 4) - l) <= SALTO) { sombra[q] = 1; pila.push(q) }
    }
  }

  const libro = (p) => !sombra[p] && px[p * 4 + 3] > 200 && 255 - Math.min(px[p * 4], px[p * 4 + 1], px[p * 4 + 2]) > OSCURO
  const pts = []
  let y0 = h, y1 = -1
  for (let y = 0; y < h; y++) {
    let a = -1, b = -1
    for (let x = 0; x < w; x++) if (libro(y * w + x)) { if (a < 0) a = x; b = x }
    if (a >= 0) { pts.push([a, y], [b, y]); y0 = Math.min(y0, y); y1 = y }
  }
  // Tramo [desde, hasta] de cada fila dentro de la envolvente.
  const casco = envolvente(pts)
  const desde = new Float64Array(h).fill(Infinity)
  const hasta = new Float64Array(h).fill(-Infinity)
  for (let k = 0; k < casco.length; k++) {
    const [ax, ay] = casco[k], [bx, by] = casco[(k + 1) % casco.length]
    for (let y = Math.ceil(Math.min(ay, by)); y <= Math.floor(Math.max(ay, by)); y++) {
      const xa = ay === by ? Math.min(ax, bx) : ax + ((y - ay) * (bx - ax)) / (by - ay)
      const xb = ay === by ? Math.max(ax, bx) : xa
      desde[y] = Math.min(desde[y], xa)
      hasta[y] = Math.max(hasta[y], xb)
    }
  }

  let x0 = w, x1 = -1
  const out = Buffer.from(px)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++) {
      const i = (y * w + x) * 4
      // 1px hacia adentro de la envolvente también pasa por "color a alfa", para suavizar el borde.
      if (y > y0 && y < y1 && x > desde[y] + 1 && x < hasta[y] - 1) {
        out[i + 3] = 255
        x0 = Math.min(x0, x); x1 = Math.max(x1, x)
        continue
      }
      const a = Math.max(255 - px[i], 255 - px[i + 1], 255 - px[i + 2]) / 255
      if (a < 0.03) { out[i] = out[i + 1] = out[i + 2] = out[i + 3] = 0; continue }
      for (let c = 0; c < 3; c++) out[i + c] = Math.round(255 - (255 - px[i + c]) / a)
      out[i + 3] = Math.round(a * px[i + 3])
    }
  return { px: out, caja: { x0, y0, x1, y1 } }
}

function envolvente(p) {
  p.sort((a, b) => a[0] - b[0] || a[1] - b[1])
  const cruz = (o, a, b) => (a[0] - o[0]) * (b[1] - o[1]) - (a[1] - o[1]) * (b[0] - o[0])
  const lo = [], hi = []
  for (const q of p) {
    while (lo.length >= 2 && cruz(lo[lo.length - 2], lo[lo.length - 1], q) <= 0) lo.pop()
    lo.push(q)
  }
  for (const q of [...p].reverse()) {
    while (hi.length >= 2 && cruz(hi[hi.length - 2], hi[hi.length - 1], q) <= 0) hi.pop()
    hi.push(q)
  }
  return lo.slice(0, -1).concat(hi.slice(0, -1))
}

/**
 * Imagen que ya trae transparencia (portadas del hero): caja del libro (sin la sombra) y la sombra
 * aclarada, porque la del hero es más dura que la de los mockups de la web.
 */
function conAlfa(px, w, h) {
  let x0 = w, y0 = h, x1 = -1, y1 = -1
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (px[(y * w + x) * 4 + 3] > 200) { x0 = Math.min(x0, x); x1 = Math.max(x1, x); y0 = Math.min(y0, y); y1 = Math.max(y1, y) }
  const out = Buffer.from(px)
  for (let y = 0; y < h; y++)
    for (let x = 0; x < w; x++)
      if (x > x1 || y > y1) out[(y * w + x) * 4 + 3] = Math.round(px[(y * w + x) * 4 + 3] * SOMBRA_HERO)
  return { px: out, caja: { x0, y0, x1, y1 } }
}

async function webp(img, size) {
  for (let q = 86; q >= 50; q -= 4) {
    const buf = await img.clone().webp({ quality: q, alphaQuality: 90, effort: 6, smartSubsample: true }).toBuffer()
    if (buf.length <= MAX_KB[size] * 1024 || q === 50) return { buf, q }
  }
}

mkdirSync(OUT, { recursive: true })
// `node scripts/portadas.mjs <slug> [<slug>…]` regenera solo esos libros; sin argumentos, todos.
const SOLO = process.argv.slice(2)
for (const slug of SOLO) if (!FUENTES[slug]) throw new Error(`slug desconocido: ${slug}`)
for (const [slug, fuente] of Object.entries(FUENTES)) {
  if (SOLO.length && !SOLO.includes(slug)) continue
  const { data, info } = await sharp(await original(slug, fuente)).ensureAlpha().raw().toBuffer({ resolveWithObject: true })
  const { px, caja } = fuente.file ? conAlfa(data, info.width, info.height) : quitarFondo(data, info.width, info.height)

  // Escala y posición comunes: libro de ALTO_LIBRO del lienzo, centrado en horizontal, a ARRIBA del borde.
  const s = (ALTO_LIBRO * H) / (caja.y1 - caja.y0 + 1)
  const rw = Math.round(info.width * s), rh = Math.round(info.height * s)
  const left = Math.round(W / 2 - ((caja.x0 + caja.x1 + 1) / 2) * s)
  const top = Math.round(ARRIBA * H - caja.y0 * s)
  const escalada = await sharp(px, { raw: info }).resize(rw, rh, { kernel: 'lanczos3' }).raw().toBuffer()
  // Recorte al lienzo (lo que cae fuera es fondo transparente o sombra muy tenue).
  const lienzo = Buffer.alloc(W * H * 4)
  for (let y = 0; y < rh; y++) {
    const ty = y + top
    if (ty < 0 || ty >= H) continue
    for (let x = 0; x < rw; x++) {
      const tx = x + left
      if (tx < 0 || tx >= W) continue
      escalada.copy(lienzo, (ty * W + tx) * 4, (y * rw + x) * 4, (y * rw + x) * 4 + 4)
    }
  }
  const base = sharp(lienzo, { raw: { width: W, height: H, channels: 4 } })
  const g = await webp(base, 800)
  const c = await webp(sharp(await base.clone().resize(400, 500, { kernel: 'lanczos3' }).png().toBuffer()), 400)
  writeFileSync(`${OUT}/${slug}-800.webp`, g.buf)
  writeFileSync(`${OUT}/${slug}-400.webp`, c.buf)
  console.log(`${slug.padEnd(46)} 800: ${(g.buf.length / 1024).toFixed(1)} KB (q${g.q})  400: ${(c.buf.length / 1024).toFixed(1)} KB (q${c.q})`)
}
