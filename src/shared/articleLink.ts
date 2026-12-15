import type { MouseEvent } from 'react'

/** Una nota (/blog/<slug>/) o el índice del blog (/blog/). */
const BLOG_PATH = /^\/blog(?:\/[a-z0-9-]*)?\/?$/

/**
 * Clic en un enlace del blog (<a href="/blog/<slug>/"> o <a href="/blog/">). El href es una
 * URL real y rastreable (cada nota y el índice tienen su página, ver scripts/paginas-articulos.mjs),
 * pero con un clic normal no hace falta recargar: la SPA ya está cargada, así que se navega con
 * `pushState` y se avisa a useArticleRoute con un `popstate`.
 *
 * Con Ctrl/⌘/Shift/Alt o botón medio se deja al navegador (abrir en pestaña nueva, etc.).
 */
export function onArticleLinkClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const url = new URL(e.currentTarget.href, location.href)
  // Con ancla (#roberth del menú, que dentro de /blog/ se resuelve a /blog/#roberth) va a la landing: no es del blog.
  if (url.origin !== location.origin || url.hash || !BLOG_PATH.test(url.pathname)) return
  e.preventDefault()
  history.pushState(null, '', `${url.pathname}${url.search}`)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
