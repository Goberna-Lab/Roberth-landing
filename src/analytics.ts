import { SERVICES_CONFIG } from './config.ts'

type Gtag = (...args: unknown[]) => void

declare global {
  interface Window {
    dataLayer?: unknown[]
    gtag?: Gtag
    clarity?: (...args: unknown[]) => void
  }
}

const { gaMeasurementId: GA_ID, clarityProjectId: CLARITY_ID } = SERVICES_CONFIG

function loadScript(src: string) {
  const s = document.createElement('script')
  s.async = true
  s.src = src
  document.head.appendChild(s)
}

/** Evento de GA4 (no hace nada si GA no está configurado). */
export function track(name: string, params: Record<string, unknown> = {}) {
  window.gtag?.('event', name, params)
}

/**
 * "Página" que se ve: /blog/<slug>/ en un artículo, / en la landing. Los
 * artículos se abren con #/blog/<slug> y useArticleRoute deja la URL limpia
 * con replaceState (que no dispara eventos), así que se mira también el hash;
 * un ancla de la landing (#blog, #conversemos…) manda sobre la ruta.
 */
function currentPage() {
  const { hash, pathname } = location
  if (hash.startsWith('#/blog/')) return `/blog/${hash.slice(7)}/`
  if (hash.length >= 2) return '/'
  const m = /^\/blog\/([a-z0-9-]+)\/?$/.exec(pathname)
  return m ? `/blog/${m[1]}/` : '/'
}

/** Vista de página manual: GA4 no ve los cambios de artículo por sí solo. */
function trackPageView(page: string) {
  window.gtag?.('event', 'page_view', {
    page_location: `${location.origin}${page}`,
    page_title: document.title,
  })
}

/** Clics importantes: WhatsApp, Amazon (libros/audiolibros) y redes sociales. */
function trackClicks(e: MouseEvent) {
  const link = (e.target as Element).closest?.('a[href]') as HTMLAnchorElement | null
  if (!link) return
  const href = link.href
  const label = (link.textContent ?? '').trim().slice(0, 80)
  if (href.includes('wa.me/')) track('whatsapp_click', { link_url: href, link_text: label })
  else if (href.includes('amazon.')) track('book_click', { link_url: href, link_text: label })
  else if (/facebook\.com|instagram\.com|linkedin\.com|x\.com|twitter\.com/.test(href))
    track('social_click', { link_url: href })
}

export function initAnalytics() {
  if (GA_ID) {
    window.dataLayer = window.dataLayer || []
    // gtag necesita recibir el objeto `arguments`, no un array.
    window.gtag = function gtag() {
      // eslint-disable-next-line prefer-rest-params
      window.dataLayer!.push(arguments)
    }
    window.gtag('js', new Date())
    window.gtag('config', GA_ID, { send_page_view: false })
    loadScript(`https://www.googletagmanager.com/gtag/js?id=${GA_ID}`)

    // Solo cuenta una vista nueva al cambiar de "página" (artículo ↔ landing);
    // los saltos a secciones (#blog, #conversemos…) no. Espera a que React
    // ponga el título del artículo antes de enviarla.
    let current = currentPage()
    setTimeout(() => trackPageView(current), 300)
    const onChange = () => {
      const page = currentPage()
      if (page === current) return
      current = page
      setTimeout(() => trackPageView(page), 300)
    }
    window.addEventListener('hashchange', onChange)
    window.addEventListener('popstate', onChange)
    document.addEventListener('click', trackClicks, true)
  }

  if (CLARITY_ID) {
    // Cola oficial de Clarity: guarda las llamadas hasta que carga el script.
    type Queued = { (...args: unknown[]): void; q?: unknown[] }
    const clarity: Queued =
      window.clarity ||
      function queue() {
        // eslint-disable-next-line prefer-rest-params
        ;(clarity.q = clarity.q || []).push(arguments)
      }
    window.clarity = clarity
    loadScript(`https://www.clarity.ms/tag/${CLARITY_ID}`)
  }
}
