import { useEffect, useState } from 'react'
import { ARTICLE_PREFIX } from '../blog.ts'
import { useArticles } from '../bravo.ts'
import { clearAnchorHash } from './cleanAnchors.ts'

const PATH_RE = /^\/blog\/([a-z0-9-]+)\/?$/
const INDEX_RE = /^\/blog\/?$/
const INDEX = '/blog/'

/**
 * Lo que pide la URL: un slug (esa nota), '' (el índice del blog) o null (la landing):
 *  - /blog/<slug>/   la URL limpia (la que se comparte; cada nota tiene su página con su vista previa)
 *  - /blog/          el índice con todas las notas
 *  - #/blog/<slug>   enlaces viejos y los de la propia landing (se convierten a la limpia); #/blog/ = índice
 *  - #blog, #inicio… un ancla de la landing: manda sobre la ruta (así el logo o el menú salen de la nota)
 */
function slugFromLocation() {
  const { hash, pathname } = location
  if (hash.startsWith(ARTICLE_PREFIX)) return hash.slice(ARTICLE_PREFIX.length)
  if (hash === '#/blog') return ''
  if (hash.length >= 2) return null
  if (INDEX_RE.test(pathname)) return ''
  return PATH_RE.exec(pathname)?.[1] ?? null
}

/**
 * Artículo abierto según la URL (null = ninguno) y si se está en el índice /blog/; sin
 * ninguno de los dos, la landing. La barra del navegador muestra siempre la URL limpia
 * (/blog/<slug>/ o /blog/, con `replaceState`, sin agregar entradas al historial) para que
 * copiar el enlace de la barra funcione al pegarlo en WhatsApp y las redes: ellas no leen el `#`.
 * El sitio es estático: build genera dist/blog/<slug>/index.html y dist/blog/index.html
 * (scripts/paginas-articulos.mjs).
 *
 * Al abrir un artículo o el índice sube al inicio; al volver a la landing con un ancla
 * (p. ej. #roberth del menú) baja hasta ella una vez montada.
 */
export function useArticleRoute() {
  const articles = useArticles()
  const [slug, setSlug] = useState(slugFromLocation)
  // Derivado de la lista vigente: un enlace directo a una nota de Bravo funciona
  // en cuanto la lista llega (y antes de eso muestra la landing).
  const article = slug ? (articles.find((a) => a.slug === slug) ?? null) : null
  const blogIndex = slug === ''

  useEffect(() => {
    const onChange = () => setSlug(slugFromLocation())
    window.addEventListener('hashchange', onChange)
    window.addEventListener('popstate', onChange)
    return () => {
      window.removeEventListener('hashchange', onChange)
      window.removeEventListener('popstate', onChange)
    }
  }, [])

  // Deja en la barra la URL que corresponde a lo que se ve.
  useEffect(() => {
    if (article) {
      const limpia = `/blog/${article.slug}/`
      if (location.pathname !== limpia || location.hash) history.replaceState(null, '', `${limpia}${location.search}`)
    } else if (blogIndex) {
      if (location.pathname !== INDEX || location.hash) history.replaceState(null, '', `${INDEX}${location.search}`)
    } else if (slug === null && (PATH_RE.test(location.pathname) || INDEX_RE.test(location.pathname))) {
      // Salió de una nota o del índice hacia un ancla de la landing (/blog/x/#roberth → /#roberth).
      history.replaceState(null, '', `/${location.search}${location.hash}`)
    }
  }, [article, blogIndex, slug])

  useEffect(() => {
    if (article || blogIndex) {
      window.scrollTo({ top: 0, behavior: 'instant' })
      return
    }
    const hash = location.hash
    if (hash.length < 2 || hash.startsWith('#/')) return
    // Baja hasta el ancla y la quita de la barra (la URL queda roberthestratega.com, sin #).
    const raf = requestAnimationFrame(() => {
      document.querySelector(hash)?.scrollIntoView({ behavior: 'instant' })
      clearAnchorHash()
    })
    return () => cancelAnimationFrame(raf)
  }, [article, blogIndex])

  return { article, blogIndex }
}
