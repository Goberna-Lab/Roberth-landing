import type { MouseEvent } from 'react'

const ARTICLE_PATH = /^\/blog\/[a-z0-9-]+\/?$/

/**
 * Clic en un enlace de artículo (<a href="/blog/<slug>/">). El href es una URL real y
 * rastreable (cada nota tiene su página, ver scripts/paginas-articulos.mjs), pero con un
 * clic normal no hace falta recargar: la SPA ya está cargada, así que se navega con
 * `pushState` y se avisa a useArticleRoute con un `popstate`.
 *
 * Con Ctrl/⌘/Shift/Alt o botón medio se deja al navegador (abrir en pestaña nueva, etc.).
 */
export function onArticleLinkClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  const url = new URL(e.currentTarget.href, location.href)
  if (url.origin !== location.origin || !ARTICLE_PATH.test(url.pathname)) return
  e.preventDefault()
  history.pushState(null, '', `${url.pathname}${url.search}`)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
