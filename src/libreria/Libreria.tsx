import { useEffect, useState } from 'react'
import '@fontsource/open-sans/400.css'
import '@fontsource/open-sans/600.css'
import '@fontsource/open-sans/700.css'
import '@fontsource/open-sans/400-italic.css'
import '@fontsource/open-sans/700-italic.css'
import { WHATSAPP_ICON, WHATSAPP_URL } from '../data.ts'
import { LIBRERIA_BASE, findBook, reserveHref } from './data.ts'
import { Footer, Header, Link } from './Layout.tsx'
import Tienda from './Tienda.tsx'
import Ficha from './Ficha.tsx'
import Coleccion from './Coleccion.tsx'
import './libreria.css'

/** /libreria/ · /libreria/coleccion/ · /libreria/<slug>/ */
function useRoute() {
  const [path, setPath] = useState(location.pathname)
  useEffect(() => {
    const on = () => setPath(location.pathname)
    window.addEventListener('popstate', on)
    return () => window.removeEventListener('popstate', on)
  }, [])
  useEffect(() => {
    if (!location.hash) window.scrollTo({ top: 0, behavior: 'instant' })
    else requestAnimationFrame(() => document.querySelector(location.hash)?.scrollIntoView())
  }, [path])
  return path.slice(LIBRERIA_BASE.length).replace(/\/+$/, '')
}

function Page({ route }: { route: string }) {
  if (!route) return <Tienda />
  if (route === 'coleccion') return <Coleccion />
  const book = findBook(route)
  if (book) return <Ficha key={book.slug} book={book} />
  return (
    <section className="lb-wrap lb-section lb-notfound">
      <h1 className="lb-h2">No encontramos este libro</h1>
      <p className="lb-lead">Puede que el enlace haya cambiado.</p>
      <Link className="lb-btn lb-btn--navy" href={LIBRERIA_BASE}>
        Ver la librería
      </Link>
    </section>
  )
}

/** Entre 1024 y 1439px el lienzo de 1440 (XD) se escala entero, como la landing. */
function useDesignZoom() {
  useEffect(() => {
    const apply = () => {
      const w = document.documentElement.clientWidth
      document.documentElement.style.setProperty('--lb-zoom', String(w >= 1024 && w < 1440 ? w / 1440 : 1))
    }
    apply()
    window.addEventListener('resize', apply)
    return () => window.removeEventListener('resize', apply)
  }, [])
}

export default function Libreria() {
  const route = useRoute()
  useDesignZoom()
  // Las imágenes no se arrastran con el ratón (ni sueltas ni dentro de un enlace). En el documento,
  // para cubrir también la vista rápida; el CSS (-webkit-user-drag) lo hace en Chrome y Safari.
  useEffect(() => {
    const noDrag = (e: DragEvent) => {
      const t = e.target
      if (t instanceof HTMLImageElement || (t instanceof HTMLAnchorElement && t.querySelector('img'))) e.preventDefault()
    }
    document.addEventListener('dragstart', noDrag)
    return () => document.removeEventListener('dragstart', noDrag)
  }, [])
  useEffect(() => {
    if (!route) document.title = 'Librería | Goberna Editorial'
    else if (route !== 'coleccion' && !findBook(route)) document.title = 'Libro no encontrado | Goberna Editorial'
  }, [route])
  return (
    <div className={`lb${route ? ' lb--page' : ''}`}>
      <Header />
      <main>
        <Page route={route} />
      </main>
      <Footer />
      <WhatsAppFloat route={route} />
    </div>
  )
}

/**
 * WhatsApp flotante, como el de la portada; en la ficha de un libro con reserva abre el chat de reservas.
 * Se oculta al llegar al pie para no tapar sus enlaces.
 */
function WhatsAppFloat({ route }: { route: string }) {
  const book = route ? findBook(route) : undefined
  const [hidden, setHidden] = useState(false)
  useEffect(() => {
    const foot = document.querySelector('.lb-footer')
    if (!foot) return
    const io = new IntersectionObserver(([e]) => setHidden(e.isIntersecting))
    io.observe(foot)
    return () => io.disconnect()
  }, [route])
  return (
    <a
      className={`lb-whatsapp${hidden ? ' is-hidden' : ''}`}
      href={book?.reserve ? reserveHref(book) : WHATSAPP_URL}
      target="_blank"
      rel="noopener noreferrer"
      aria-label="Escríbenos por WhatsApp"
      tabIndex={hidden ? -1 : undefined}
      aria-hidden={hidden || undefined}
    >
      <img src={WHATSAPP_ICON} alt="" width={108} height={108} />
    </a>
  )
}
