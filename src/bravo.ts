// Conexión con Bravo (plataforma de contenido de Goberna-Lab): artículos y leads.
//
// `tenant` tiene que coincidir EXACTO con el slug dado de alta en Bravo
// (`bravo-ctl.sh onboard-tenant roberth ...`). No se usa el SDK `@goberna-lab/bravo`
// (vive en GitHub Packages y exigiría un token en el `npm ci`); los endpoints públicos
// responden CORS abierto, así que esto funciona desde cualquier dominio.

import { useSyncExternalStore } from 'react'
import { ARTICLES as LOCAL_ARTICLES, type Article } from './blog.ts'

export const BRAVO = {
  tenant: 'roberth',
  // `VITE_BRAVO_API` solo en desarrollo: para probar contra un Bravo local en vez de la base real del cliente.
  apiUrl: (import.meta.env.VITE_BRAVO_API as string | undefined) ?? 'https://bravo.goberna.us',
}

const TIMEOUT_MS = 8000

// ---------------------------------------------------------------- artículos

/** Columnas de GET /v1/public/articles que usa el sitio (el snapshot publicado). */
type BravoArticle = {
  slug: string
  title: string
  excerpt: string | null
  body_html: string | null
  cover_image_url: string | null
  card_image_url?: string | null
  /** Encuadre de las imágenes (object-position "X% Y%"); la API omite la clave si no hay. */
  cover_position?: string | null
  card_position?: string | null
  published_at: string
}

/** Sanitizador mínimo del HTML que viene de Bravo (mismo criterio que Barrionuevo). */
export function sanitizeHtml(html: string): string {
  return html
    .replace(/<\s*(script|style)\b[^>]*>[\s\S]*?<\s*\/\s*\1\s*>/gi, '')
    .replace(/[\s/]on\w+\s*=\s*"[^"]*"/gi, '')
    .replace(/[\s/]on\w+\s*=\s*'[^']*'/gi, '')
    .replace(/[\s/]on\w+\s*=\s*[^\s>]+/gi, '')
    .replace(/(href|src|srcset|xlink:href)\s*=\s*"(?:javascript|data):[^"]*"/gi, '$1="#"')
    .replace(/(href|src|srcset|xlink:href)\s*=\s*'(?:javascript|data):[^']*'/gi, "$1='#'")
}

const MONTHS = ['enero', 'febrero', 'marzo', 'abril', 'mayo', 'junio', 'julio', 'agosto', 'septiembre', 'octubre', 'noviembre', 'diciembre']

const toArticle = (post: BravoArticle): Article => {
  const d = new Date(post.published_at)
  const day = d.getUTCDate()
  const month = MONTHS[d.getUTCMonth()]
  const html = sanitizeHtml(post.body_html ?? '')
  const words = html.replace(/<[^>]*>/g, ' ').split(/\s+/).filter(Boolean).length
  // Los títulos del sitio van en dos líneas, cortados tras los dos puntos.
  const cut = post.title.indexOf(': ')
  const title: [string, string] = cut > 0 ? [post.title.slice(0, cut + 1), post.title.slice(cut + 2)] : [post.title, '']
  const image = post.cover_image_url ?? ''
  return {
    slug: post.slug,
    title,
    lead: post.excerpt ?? '',
    date: `${String(day).padStart(2, '0')}-${month.slice(0, 3).toUpperCase()}-${d.getUTCFullYear()}`,
    day: `${day} ${month.toUpperCase()}`,
    dateLong: `${day} de ${month}, ${d.getUTCFullYear()}`,
    excerpt: post.excerpt ?? '',
    minutes: Math.max(1, Math.round(words / 220)),
    image,
    // Móvil: la cabecera del artículo usa la portada (16:9); la tarjeta, su imagen propia.
    imageMobile: image,
    card: post.card_image_url ?? image,
    // Las fotos de Bravo van enteras en todas las vistas (shared/ArticleImage.tsx): el encuadre no se aplica.
    imagePosition: post.cover_position ?? 'center 15%',
    cardPosition: post.card_position ?? 'center',
    frame: { cover: post.cover_position ?? undefined, card: post.card_position ?? undefined },
    blocks: [],
    html,
  }
}

// Los artículos locales (blog.ts) son el respaldo: si Bravo no responde o no tiene
// notas, el sitio se ve exactamente igual que antes. Las notas de Bravo van primero.
let current: Article[] = LOCAL_ARTICLES
const listeners = new Set<() => void>()
const subscribe = (fn: () => void) => {
  listeners.add(fn)
  return () => listeners.delete(fn)
}

/** Artículos vigentes (Bravo + locales). Re-renderiza cuando llegan los de Bravo. */
export const useArticles = () => useSyncExternalStore(subscribe, () => current)

/**
 * Regla de orden: de la más nueva a la más antigua (en el lienzo, de izquierda a derecha).
 * No se confía en el orden de la API: se ordena aquí por `published_at`. Bravo primero y,
 * sin repetir slug, los locales (que son anteriores).
 */
export const byNewest = (a: BravoArticle, b: BravoArticle) =>
  new Date(b.published_at).getTime() - new Date(a.published_at).getTime()

const merge = (remote: Article[]) => {
  const slugs = new Set(remote.map((a) => a.slug))
  return [...remote, ...LOCAL_ARTICLES.filter((a) => !slugs.has(a.slug))]
}

export async function loadBravoArticles() {
  const controller = new AbortController()
  const timer = setTimeout(() => controller.abort(), TIMEOUT_MS)
  try {
    const response = await fetch(`${BRAVO.apiUrl}/v1/public/articles?tenant=${BRAVO.tenant}`, { signal: controller.signal })
    if (!response.ok) return
    const data: unknown = await response.json()
    if (!Array.isArray(data) || data.length === 0) return
    current = merge([...(data as BravoArticle[])].sort(byNewest).map(toArticle))
    listeners.forEach((fn) => fn())
  } catch {
    // Sin red o Bravo caído: se quedan los artículos locales.
  } finally {
    clearTimeout(timer)
  }
}

// -------------------------------------------------------------------- leads

/**
 * Guarda el lead en Bravo (POST /v1/public/contact). `name` es obligatorio y hace falta
 * correo o teléfono. Las demás claves caen en `extra`. Es fire-and-forget con `keepalive`:
 * el visitante pasa a WhatsApp sin esperar y el envío sobrevive a la navegación.
 */
export function sendLead(fields: Record<string, string>) {
  void postContact(fields).catch(() => {})
}

/**
 * Mismo POST /v1/public/contact, pero esperando la respuesta: lo usa el formulario
 * de comentarios del blog para avisar si el envío falló. true = Bravo lo guardó.
 */
export async function sendComment(fields: Record<string, string>): Promise<boolean> {
  try {
    const res = await postContact(fields)
    return res.ok
  } catch {
    return false
  }
}

/**
 * Suscripción al blog: el mismo POST /v1/public/contact, esperando la respuesta. Queda en el
 * panel de Bravo como un lead con `origen: 'Suscripción al blog'` y `acepta_contenido: 'si'`
 * (las dos claves caen en `extra`). true = Bravo lo guardó.
 */
export async function subscribeToBlog(fields: { email: string; name?: string; articulo?: string; articulo_url?: string }): Promise<boolean> {
  const extra: Record<string, string> = {}
  if (fields.articulo) extra.articulo = fields.articulo
  if (fields.articulo_url) extra.articulo_url = fields.articulo_url
  try {
    const res = await postContact({
      // Bravo exige `name`: quien no lo escribe entra con uno neutro.
      name: fields.name?.trim() || 'Suscriptor del blog',
      email: fields.email,
      origen: 'Suscripción al blog',
      acepta_contenido: 'si',
      ...extra,
    })
    return res.ok
  } catch {
    return false
  }
}

function postContact(fields: Record<string, string>) {
  return fetch(`${BRAVO.apiUrl}/v1/public/contact`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ tenant: BRAVO.tenant, ...fields }),
    keepalive: true,
  })
}
