import type { MouseEvent } from 'react'

/**
 * Clic en el logo (<a href="/">). Vuelve al inicio de la landing dejando la URL limpia
 * (sin `#inicio`): en la landing sube con scroll suave; desde una nota o el índice del blog
 * navega a `/` sin recargar (pushState + `popstate`, como onArticleLinkClick).
 *
 * Con Ctrl/⌘/Shift/Alt o botón medio se deja al navegador (abrir en pestaña nueva, etc.).
 */
export function onHomeLinkClick(e: MouseEvent<HTMLAnchorElement>) {
  if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
  e.preventDefault()
  const home = `/${location.search}`
  if (document.getElementById('inicio')) {
    window.scrollTo({ top: 0, behavior: 'smooth' })
    if (location.pathname !== '/' || location.hash) history.replaceState(null, '', home)
    return
  }
  window.scrollTo({ top: 0, behavior: 'instant' })
  history.pushState(null, '', home)
  window.dispatchEvent(new PopStateEvent('popstate'))
}
