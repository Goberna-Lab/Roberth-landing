// Comentarios por artículo — cliente de la API pública de Bravo (Contrato 12, ADR 0016).
//
// Regla de degradación: si `GET /config` dice `enabled: false`, o falla, el sitio mantiene su formulario
// de siempre (`shared/Comments.tsx`). Nada de esto se pide hasta que el lector abre un artículo, y los
// scripts de Google y de Cloudflare solo se cargan cuando abre el cuadro de comentar.

import { useEffect, useState } from 'react'
import { BRAVO } from './bravo.ts'
import { COMMENTS_DEMO } from './config.ts'

const BASE = `${BRAVO.apiUrl}/v1/public/comments`
const TIMEOUT_MS = 8000

export type ComentarioApi = {
  id: string
  parent_id: string | null
  display_name: string
  avatar_url: string | null
  is_author: boolean
  /** TEXTO PLANO: se pinta como texto de React (escapado), nunca como HTML. */
  body: string
  featured: boolean
  likes_count: number
  created_at: string
  liked_by_me: boolean
  replies?: ComentarioApi[]
}

export type ConfigComentarios = {
  enabled: boolean
  google_client_id: string | null
  turnstile_site_key: string | null
}

export type HiloApi = {
  enabled: boolean
  comments: ComentarioApi[]
  total: number
  closed: boolean
  next_cursor: number | null
}

/** Códigos de error de la API que el sitio sabe explicar. */
export type ErrorComentario =
  | 'thread_closed' | 'comments_disabled' | 'banned' | 'captcha_failed' | 'rate_limited'
  | 'google_required' | 'invalid_body' | 'name_required' | 'network' | 'unknown'

export class ComentarioError extends Error {
  readonly codigo: ErrorComentario
  constructor(codigo: ErrorComentario) {
    super(codigo)
    this.codigo = codigo
  }
}

/** Lo que se le dice al lector por cada error. Nada de códigos crudos en pantalla. */
export const MENSAJE_DE_ERROR: Record<ErrorComentario, string> = {
  thread_closed: 'Este debate ya está cerrado: no admite más comentarios.',
  comments_disabled: 'Los comentarios están en pausa por ahora.',
  banned: 'No puedes comentar con esta cuenta.',
  captcha_failed: 'No pudimos verificar que eres una persona. Inténtalo de nuevo.',
  rate_limited: 'Estás enviando muy rápido. Espera unos minutos e inténtalo de nuevo.',
  google_required: 'Entra con Google para dar «Me aporta».',
  invalid_body: 'Revisa tu comentario: debe tener entre 3 y 3000 caracteres.',
  name_required: 'Escribe tu nombre.',
  network: 'No pudimos conectar. Revisa tu conexión e inténtalo de nuevo.',
  unknown: 'Algo salió mal. Inténtalo de nuevo.',
}

// ---------------------------------------------------------------- sesión (token de comentarista)

const TOKEN_KEY = 'rb:comentarista'

export type Sesion = { token: string; name: string; avatarUrl: string | null }

/** `localStorage` puede lanzar (modo privado, datos bloqueados): la sesión simplemente no persiste. */
export function leerSesion(): Sesion | null {
  try {
    const raw = localStorage.getItem(TOKEN_KEY)
    if (!raw) return null
    const s = JSON.parse(raw) as Sesion
    return typeof s.token === 'string' && typeof s.name === 'string' ? s : null
  } catch {
    return null
  }
}

export function guardarSesion(s: Sesion | null): void {
  try {
    if (s) localStorage.setItem(TOKEN_KEY, JSON.stringify(s))
    else localStorage.removeItem(TOKEN_KEY)
  } catch {
    /* sin almacenamiento: la sesión dura lo que la página */
  }
}

// ---------------------------------------------------------------- llamadas

async function pedir<T>(path: string, init: RequestInit = {}, token?: string | null): Promise<{ status: number; data: T }> {
  const headers: Record<string, string> = { ...(init.headers as Record<string, string>) }
  if (init.body) headers['Content-Type'] = 'application/json'
  // El token viaja en el encabezado, nunca en la URL (así no queda en los registros).
  if (token) headers.Authorization = `Bearer ${token}`
  let res: Response
  try {
    res = await fetch(`${BASE}${path}`, { ...init, headers, signal: AbortSignal.timeout(TIMEOUT_MS) })
  } catch {
    throw new ComentarioError('network')
  }
  let data = {} as T
  try {
    data = (await res.json()) as T
  } catch {
    /* cuerpo vacío */
  }
  if (!res.ok) {
    const code = (data as { error?: string }).error
    throw new ComentarioError(code && code in MENSAJE_DE_ERROR ? (code as ErrorComentario) : res.status === 429 ? 'rate_limited' : 'unknown')
  }
  return { status: res.status, data }
}

export const q = (o: Record<string, string | number>) =>
  new URLSearchParams(Object.entries(o).map(([k, v]) => [k, String(v)])).toString()

export async function pedirConfig(): Promise<ConfigComentarios> {
  return (await pedir<ConfigComentarios>(`/config?${q({ tenant: BRAVO.tenant })}`)).data
}

export async function pedirHilo(slug: string, sort: 'recientes' | 'votados', token?: string | null): Promise<HiloApi> {
  return (await pedir<HiloApi>(`/?${q({ tenant: BRAVO.tenant, slug, sort, limit: 50 })}`, {}, token)).data
}

export type NuevoComentario = {
  slug: string
  body: string
  parentId?: string
  name?: string
  email?: string
  turnstile?: string
  /** Honeypot: lo llena un bot; el formulario real lo deja vacío. */
  website?: string
}

export async function enviarComentario(c: NuevoComentario, token?: string | null) {
  const { data } = await pedir<{ status: 'approved' | 'pending'; comment?: ComentarioApi }>(
    '/',
    {
      method: 'POST',
      body: JSON.stringify({
        tenant: BRAVO.tenant, slug: c.slug, body: c.body, parent_id: c.parentId,
        name: c.name, email: c.email || undefined, turnstile: c.turnstile, website: c.website ?? '',
      }),
    },
    token,
  )
  return data
}

export async function meAporta(id: string, liked: boolean, token: string): Promise<number> {
  const { data } = await pedir<{ likes_count: number }>(`/${id}/like`, { method: 'POST', body: JSON.stringify({ liked }) }, token)
  return data.likes_count
}

export async function reportar(id: string, token?: string | null): Promise<void> {
  await pedir(`/${id}/report`, { method: 'POST', body: JSON.stringify({ tenant: BRAVO.tenant }) }, token)
}

export async function entrarConGoogle(credential: string): Promise<Sesion> {
  const { data } = await pedir<{ token: string; perfil: { name: string; avatar_url: string | null } }>(
    '/auth/google',
    { method: 'POST', body: JSON.stringify({ tenant: BRAVO.tenant, credential }) },
  )
  return { token: data.token, name: data.perfil.name, avatarUrl: data.perfil.avatar_url }
}

// ---------------------------------------------------------------- ¿hay hilo, o formulario?

export type EstadoHilo = 'cargando' | 'si' | 'no'

let configPromise: Promise<ConfigComentarios | null> | null = null

/** Una sola petición por visita: todos los artículos que se abran reutilizan la respuesta. */
export function configDeComentarios(): Promise<ConfigComentarios | null> {
  configPromise ??= pedirConfig().catch(() => null)
  return configPromise
}

/** `si` → mostrar el hilo; `no` → el formulario de siempre; `cargando` → todavía nada (evita el parpadeo). */
export function useHiloActivo(): EstadoHilo {
  const [estado, setEstado] = useState<EstadoHilo>(COMMENTS_DEMO ? 'si' : 'cargando')
  useEffect(() => {
    if (COMMENTS_DEMO) return
    let vivo = true
    void configDeComentarios().then((c) => vivo && setEstado(c?.enabled ? 'si' : 'no'))
    return () => { vivo = false }
  }, [])
  return estado
}

// ---------------------------------------------------------------- scripts de terceros (solo al abrir el cuadro)

const cargados = new Map<string, Promise<void>>()

function cargarScript(src: string): Promise<void> {
  let p = cargados.get(src)
  if (!p) {
    p = new Promise<void>((resolve, reject) => {
      const s = document.createElement('script')
      s.src = src
      s.async = true
      s.onload = () => resolve()
      s.onerror = () => { cargados.delete(src); reject(new Error('script')) }
      document.head.appendChild(s)
    })
    cargados.set(src, p)
  }
  return p
}

type GoogleId = {
  accounts: { id: { initialize: (o: { client_id: string; callback: (r: { credential: string }) => void }) => void; renderButton: (el: HTMLElement, o: Record<string, unknown>) => void } }
}

/** Dibuja el botón «Continuar con Google» dentro de `el`. Carga GSI recién ahora. */
export async function montarBotonGoogle(el: HTMLElement, clientId: string, alCredencial: (credential: string) => void): Promise<void> {
  await cargarScript('https://accounts.google.com/gsi/client')
  const g = (window as unknown as { google?: GoogleId }).google
  if (!g) throw new Error('gsi')
  g.accounts.id.initialize({ client_id: clientId, callback: (r) => alCredencial(r.credential) })
  g.accounts.id.renderButton(el, { theme: 'outline', size: 'large', text: 'continue_with', shape: 'rectangular', locale: 'es' })
}

type TurnstileApi = {
  render: (el: HTMLElement, o: Record<string, unknown>) => string
  execute: (id: string) => void
  reset: (id: string) => void
}

/** Turnstile invisible: devuelve una función que, al llamarla, resuelve con un token fresco. */
export async function prepararTurnstile(el: HTMLElement, siteKey: string): Promise<() => Promise<string>> {
  await cargarScript('https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit')
  const t = (window as unknown as { turnstile?: TurnstileApi }).turnstile
  if (!t) throw new Error('turnstile')
  let pendiente: { ok: (t: string) => void; fallo: (e: Error) => void } | null = null
  const id = t.render(el, {
    sitekey: siteKey,
    size: 'invisible',
    execution: 'execute',
    callback: (token: string) => pendiente?.ok(token),
    'error-callback': () => pendiente?.fallo(new Error('turnstile')),
    'timeout-callback': () => pendiente?.fallo(new Error('turnstile')),
  })
  return () =>
    new Promise<string>((ok, fallo) => {
      pendiente = { ok, fallo }
      t.reset(id)
      t.execute(id)
    })
}
