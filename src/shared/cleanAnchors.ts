import { useEffect } from 'react'

/** La URL de la landing sin ancla: `/` (más la query, si la hay). */
export function cleanUrl() {
  return `${location.pathname}${location.search}`
}

/** Quita el `#ancla` de la barra sin recargar ni agregar entradas al historial. */
export function clearAnchorHash() {
  if (location.hash.length > 1 && !location.hash.startsWith('#/')) history.replaceState(null, '', cleanUrl())
}

/**
 * Los enlaces internos de la landing (#roberth, #publicaciones, #conversemos…) bajan hasta su
 * sección sin escribir el `#` en la barra: así la URL que se ve y se copia es siempre
 * roberthestratega.com. Si el ancla no está en pantalla (p. ej. dentro de una nota del blog)
 * se deja al navegador: el hash lleva a la landing y useArticleRoute baja hasta ella y lo limpia.
 *
 * Va en `document` y respeta `defaultPrevented`, así que los que ya manejan su enlace
 * (QuoteModal con #cotizar, el menú mobile) siguen igual.
 */
export function useCleanAnchors() {
  useEffect(() => {
    const onClick = (e: MouseEvent) => {
      if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
      const link = (e.target as Element).closest?.('a[href^="#"]')
      const href = link?.getAttribute('href')
      if (!href || href.length < 2 || href.startsWith('#/')) return
      const target = document.getElementById(decodeURIComponent(href.slice(1)))
      if (!target) return
      e.preventDefault()
      target.scrollIntoView({ behavior: 'smooth', block: 'start' })
      clearAnchorHash()
    }
    // Un #ancla escrito en la barra estando ya en la landing: el navegador ya bajó, solo se limpia.
    const onHashChange = () => {
      const id = location.hash.slice(1)
      if (id && !id.startsWith('/') && document.getElementById(decodeURIComponent(id))) clearAnchorHash()
    }
    document.addEventListener('click', onClick)
    window.addEventListener('hashchange', onHashChange)
    return () => {
      document.removeEventListener('click', onClick)
      window.removeEventListener('hashchange', onHashChange)
    }
  }, [])
}
