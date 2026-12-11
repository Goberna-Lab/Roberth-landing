import { useEffect, useMemo, useRef, useState } from 'react'
import { createPortal } from 'react-dom'
import {
  BOOKS,
  CATEGORIES,
  COLECCION_HREF,
  FORMAT_LABEL,
  HERO_SLIDES,
  UPCOMING,
  bookHref,
  findBook,
  img,
  money,
  priceLabel,
  whatsapp,
  type Book,
  type Category,
  type Format,
} from './data.ts'
import { AuthorBand, CourseBand, Link } from './Layout.tsx'
import { FormatPicker, Price, ShareButton } from './Product.tsx'
import { Chat, Chevron, Heart, Search } from './icons.tsx'
import { cart, toggleSaved, useSaved } from './cart.ts'

/* ---------- Hero ---------- */

function Hero() {
  const [i, setI] = useState(0)
  const n = HERO_SLIDES.length
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => setI((v) => (v + 1) % n), 7000)
    return () => clearInterval(t)
  }, [i, n])
  const s = HERO_SLIDES[i]
  return (
    <section className="lb-hero" aria-roledescription="carrusel" aria-label="Destacados">
      <div className="lb-hero__bg" style={{ backgroundImage: `url(${img('hero-fondo')})` }} aria-hidden="true" />
      <img className="lb-hero__img" src={s.image} alt="" width={1288} height={930} />
      <div className="lb-hero__in">
        <div key={i} className="lb-hero__copy">
          <p className="lb-eyebrow lb-eyebrow--gold">{s.eyebrow}</p>
          <h1>{s.title}</h1>
          <p>{s.text}</p>
          <Link className="lb-btn lb-btn--gold" href={s.href}>
            {s.cta}
          </Link>
        </div>
        <div className="lb-hero__ctrl">
          <button type="button" aria-label="Anterior" onClick={() => setI((i - 1 + n) % n)}>
            <Chevron dir="left" />
          </button>
          <div className="lb-hero__dots">
            {HERO_SLIDES.map((_, k) => (
              <button key={k} type="button" aria-label={`Ir al destacado ${k + 1}`} aria-current={k === i} className={k === i ? 'is-active' : undefined} onClick={() => setI(k)} />
            ))}
          </div>
          <button type="button" aria-label="Siguiente" onClick={() => setI((i + 1) % n)}>
            <Chevron />
          </button>
        </div>
      </div>
    </section>
  )
}

/* ---------- 01 / Lanzamientos ---------- */

function Upcoming() {
  return (
    <section className="lb-wrap lb-upcoming-band" aria-labelledby="lb-upcoming">
      <p className="lb-eyebrow">01 / Lanzamientos</p>
      <h2 id="lb-upcoming" className="lb-h2">Próximas lecturas</h2>
      <p className="lb-lead">Nuevas publicaciones y ediciones especiales.</p>
      <div className="lb-upcoming">
        {UPCOMING.map((u) => {
          const b = findBook(u.slug)!
          return (
            <article key={u.slug} className="lb-upcoming__card">
              <div>
                <p className="lb-eyebrow lb-eyebrow--amber">{u.tag}</p>
                <h3>{b.title}</h3>
                <p>{u.text}</p>
                <Link className="lb-btn lb-btn--white" href={bookHref(b.slug)}>
                  Conocer obra
                </Link>
              </div>
              <img src={b.cover3d} alt={`Portada de ${b.title}`} width={119} height={171} loading="lazy" />
            </article>
          )
        })}
      </div>
    </section>
  )
}

/* ---------- Librería especializada ---------- */

const PAGE = 4
const norm = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase()

type Match = { book: Book; format: Format; title: string; price: string }

function BookCard({ book, active, onQuick }: { book: Book; active: boolean; onQuick: () => void }) {
  return (
    <article className={`lb-card${active ? ' is-active' : ''}`}>
      <button type="button" className="lb-card__cover" onClick={onQuick} aria-label={`Vista rápida de ${book.title}`}>
        {book.badge && <span className="lb-chip lb-chip--navy">{book.badge}</span>}
        <img src={book.card} alt="" loading="lazy" />
      </button>
      <p className="lb-card__cat">{book.category}</p>
      <h3 className="lb-card__title">
        <Link href={bookHref(book.slug)}>{book.title}</Link>
      </h3>
      <Price book={book} />
      <button type="button" className="lb-btn lb-btn--navy" onClick={onQuick} aria-haspopup="dialog">
        Vista rápida
      </button>
    </article>
  )
}

/** Vista rápida en ventana emergente (pantallas "Vista rápida" del XD). */
function QuickView({ book, format, onFormat, onClose }: { book: Book; format: Format; onFormat: (f: Format) => void; onClose: () => void }) {
  const panel = useRef<HTMLDivElement>(null)
  useEffect(() => {
    const prev = document.activeElement as HTMLElement | null
    panel.current?.focus()
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose()
      if (e.key !== 'Tab' || !panel.current) return
      const f = panel.current.querySelectorAll<HTMLElement>('a[href], button:not(:disabled), input')
      if (!f.length) return
      const first = f[0], last = f[f.length - 1]
      if (e.shiftKey && document.activeElement === first) { e.preventDefault(); last.focus() }
      else if (!e.shiftKey && document.activeElement === last) { e.preventDefault(); first.focus() }
    }
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
      prev?.focus()
    }
  }, [onClose])

  const saved = useSaved().includes(book.slug)
  const audio = format === 'audio' && book.audio
  const ebook = format === 'ebook' && book.kindle
  const cover = audio ? book.audio!.cover : book.gallery[0].src
  const first = book.description.split('. ')[0].replace(/\.?$/, '.')

  return createPortal(
    <div className="lb lb-modal" onMouseDown={(e) => e.target === e.currentTarget && onClose()}>
      <div ref={panel} className="lb-qv" role="dialog" aria-modal="true" aria-labelledby="lb-quick-title" tabIndex={-1}>
        <p className="lb-qv__label">Vista rápida</p>
        <button type="button" className="lb-qv__close" aria-label="Cerrar vista rápida" onClick={onClose}>
          ×
        </button>
        <div className="lb-qv__media">
          {audio && <span className="lb-chip lb-chip--green">Gratuito</span>}
          <img src={cover} alt={`Portada de ${book.title}`} />
        </div>
        <div className="lb-qv__info">
          <p className="lb-qv__cat">{book.category}</p>
          <h3 id="lb-quick-title" className="lb-qv__title">{book.title}</h3>
          <p className="lb-qv__ed">{book.edition}</p>
          <p className="lb-qv__desc">{first}</p>
          <FormatPicker book={book} format={format} onChange={onFormat} />
          {audio ? (
            <div className="lb-qv__buy">
              <p className="lb-qv__free">Acceso gratuito disponible</p>
              <p className="lb-qv__hint">Escúchalo gratis en Audible. Consulta las condiciones de acceso en la plataforma.</p>
              <a className="lb-qv__primary" href={book.audio!.url} target="_blank" rel="noopener noreferrer">Ver opciones para escuchar →</a>
              <p className="lb-qv__center">Audible</p>
            </div>
          ) : ebook ? (
            <div className="lb-qv__buy">
              <p className="lb-qv__digital">Disponible en Amazon Kindle · {money(book.kindle!.price)}</p>
              <p className="lb-qv__hint">El precio y la moneda pueden variar según el país.</p>
              <a className="lb-qv__primary" href={book.kindle!.url} target="_blank" rel="noopener noreferrer">Comprar en Kindle →</a>
            </div>
          ) : (
            <div className="lb-qv__buy">
              <p className="lb-qv__price">{priceLabel(book)}</p>
              <Link className="lb-qv__primary" href={bookHref(book.slug)}>Ver ficha completa →</Link>
              {book.price !== null ? (
                <button type="button" className="lb-qv__secondary" onClick={() => cart.add(book.slug)}>Añadir a la bolsa</button>
              ) : (
                <a className="lb-qv__secondary" href={whatsapp(`Hola, quiero información sobre la disponibilidad de "${book.title}".`)} target="_blank" rel="noopener noreferrer">Consultar disponibilidad</a>
              )}
              <p className="lb-qv__note">Consulta costos y plazos de entrega.</p>
            </div>
          )}
          <div className="lb-qv__foot">
            <button type="button" onClick={() => toggleSaved(book.slug)} aria-pressed={saved}>
              <Heart filled={saved} /> {saved ? 'Guardado' : 'Guardar'}
            </button>
            <ShareButton book={book} />
            {audio && (
              <Link className="lb-qv__landing" href={bookHref(book.slug, 'audio')}>
                Abrir landing del audiolibro <Chevron size={14} />
              </Link>
            )}
          </div>
        </div>
      </div>
    </div>,
    document.body,
  )
}

function Catalog() {
  const [cat, setCat] = useState<Category | null>(null)
  const [q, setQ] = useState('')
  const [focus, setFocus] = useState(false)
  const [page, setPage] = useState(0)
  const [quick, setQuick] = useState<{ slug: string; format: Format } | null>(null)

  const list = useMemo(() => {
    const t = norm(q.trim())
    return BOOKS.filter((b) => (!cat || b.category === cat) && (!t || norm(`${b.title} ${b.category}`).includes(t)))
  }, [cat, q])

  const matches = useMemo<Match[]>(() => {
    const t = norm(q.trim())
    if (t.length < 2) return []
    const out: Match[] = []
    for (const b of BOOKS) {
      if (!norm(`${b.title} ${b.category}`).includes(t)) continue
      out.push({ book: b, format: 'fisico', title: b.title, price: b.price === null ? 'Por confirmar' : money(b.price) })
      if (b.audio) out.push({ book: b, format: 'audio', title: `Audiolibro ${b.title}`, price: 'Gratis' })
    }
    return out
  }, [q])

  const pages = Math.max(1, Math.ceil(list.length / PAGE))
  const p = Math.min(page, pages - 1)
  const visible = list.slice(p * PAGE, p * PAGE + PAGE)
  const sel = quick ? findBook(quick.slug) : null

  const openQuick = (slug: string, format: Format = 'fisico') => {
    setQuick({ slug, format })
  }

  return (
    <section id="libros" className="lb-catalog-band" aria-labelledby="lb-catalog">
      <div>
        <div className="lb-catalog">
          <p className="lb-eyebrow lb-eyebrow--blue">Librería especializada</p>
          <h2 id="lb-catalog" className="lb-h2">Los libros de R. J. Bazan</h2>
          <p className="lb-lead">¿Qué te gustaría comprender mejor? Explora nuestras publicaciones por área de interés.</p>

          <div className="lb-tabs" role="tablist" aria-label="Áreas de interés">
            {CATEGORIES.map((c) => (
              <button
                key={c}
                type="button"
                role="tab"
                aria-selected={cat === c}
                className={cat === c ? 'is-active' : undefined}
                onClick={() => {
                  setCat(cat === c ? null : c)
                  setPage(0)
                }}
              >
                {c}
              </button>
            ))}
          </div>

          <div className="lb-catalog__bar">
            <div className="lb-search">
              <input
                id="lb-search"
                type="search"
                value={q}
                placeholder="Buscar tu próxima lectura…"
                aria-label="Buscar tu próxima lectura"
                autoComplete="off"
                onChange={(e) => {
                  setQ(e.target.value)
                  setPage(0)
                }}
                onFocus={() => setFocus(true)}
                onBlur={() => setTimeout(() => setFocus(false), 150)}
                onKeyDown={(e) => e.key === 'Escape' && setQ('')}
              />
              <Search size={16} />
              {focus && matches.length > 0 && (
                <div className="lb-search__drop">
                  <p>Coincidencias de búsqueda</p>
                  <ul>
                    {matches.slice(0, 4).map((m) => (
                      <li key={m.title}>
                        <button type="button" onMouseDown={(e) => e.preventDefault()} onClick={() => { openQuick(m.book.slug, m.format); setFocus(false) }}>
                          <img src={m.format === 'audio' ? m.book.audio!.cover : m.book.card} alt="" />
                          <span>
                            <strong>{m.title}</strong>
                            <small>{FORMAT_LABEL[m.format]} · {m.book.category}</small>
                          </span>
                          <b>{m.price}</b>
                          <Chevron size={14} />
                        </button>
                      </li>
                    ))}
                  </ul>
                  <button type="button" className="lb-search__all" onClick={() => setFocus(false)}>
                    Ver todos los resultados ({list.length}) →
                  </button>
                </div>
              )}
            </div>
            <p className="lb-catalog__count">
              <span>{list.length} publicaciones</span>
              {list.length > 0 && <span>{p * PAGE + 1}–{p * PAGE + visible.length} de {list.length}</span>}
              {(cat || q) && (
                <button type="button" onClick={() => { setCat(null); setQ(''); setPage(0) }}>
                  Mostrar todas
                </button>
              )}
            </p>
          </div>

          {list.length === 0 ? (
            <p className="lb-empty">
              No encontramos publicaciones para tu búsqueda.{' '}
              <a href={whatsapp(`Hola, busco un libro sobre: ${q}`)} target="_blank" rel="noopener noreferrer">Pregúntale a un asesor</a>.
            </p>
          ) : (
            <div className="lb-carousel">
              <button type="button" className="lb-arrow" aria-label="Anteriores" disabled={p === 0} onClick={() => setPage(p - 1)}>
                <Chevron dir="left" />
              </button>
              <div className="lb-grid">
                {visible.map((b) => (
                  <BookCard key={b.slug} book={b} active={quick?.slug === b.slug} onQuick={() => openQuick(b.slug)} />
                ))}
              </div>
              <button type="button" className="lb-arrow" aria-label="Siguientes" disabled={p >= pages - 1} onClick={() => setPage(p + 1)}>
                <Chevron />
              </button>
            </div>
          )}
        </div>
      </div>

      {sel && quick && (
        <QuickView book={sel} format={quick.format} onFormat={(f) => setQuick({ slug: sel.slug, format: f })} onClose={() => setQuick(null)} />
      )}
    </section>
  )
}

/* ---------- Colecciones, caja, orientación ---------- */

function Collections() {
  return (
    <section className="lb-collections-band" aria-labelledby="lb-colecciones">
      <div className="lb-wrap">
        <p className="lb-eyebrow">04 / Colecciones</p>
        <h2 id="lb-colecciones" className="lb-h2">Más de una forma de construir conocimiento</h2>
        <div className="lb-collections">
          <article>
            <img src={img('coleccion-estrategica')} alt="Selección de libros de Goberna Editorial sobre un pedestal" loading="lazy" />
            <div>
              <h3>Colecciones estratégicas</h3>
              <p>Selecciones de Goberna por objetivos de lectura.</p>
              <a className="lb-btn lb-btn--navy" href={whatsapp('Hola, quiero conocer las colecciones estratégicas de Goberna Editorial.')} target="_blank" rel="noopener noreferrer">
                Explorar ediciones
              </a>
            </div>
          </article>
          <article>
            <img src={img('coleccion-personalizada')} alt="Libros Lawfare y War Room" loading="lazy" />
            <div>
              <h3>Tu colección personalizada</h3>
              <p>Elige tus libros según tus propios intereses.</p>
              <Link className="lb-btn lb-btn--green" href={COLECCION_HREF}>
                Crear mi colección
              </Link>
            </div>
          </article>
        </div>
      </div>
    </section>
  )
}

function Box() {
  return (
    <section className="lb-wrap lb-box-wrap">
      <div className="lb-box" style={{ backgroundImage: `url(${img('caja-fondo')})` }}>
        <div>
          <p className="lb-eyebrow lb-eyebrow--amber">05 / Experiencia premium</p>
          <h2>Caja exclusiva Goberna</h2>
          <p>Una presentación especial para conservar, coleccionar o regalar tus publicaciones.</p>
          <p className="lb-box__note">Complemento opcional · Precio adicional</p>
          <a className="lb-btn lb-btn--gold" href={whatsapp('Hola, quiero información sobre la caja exclusiva Goberna.')} target="_blank" rel="noopener noreferrer">
            Conocer caja exclusiva
          </a>
        </div>
        <img src={img('caja-goberna')} alt="Caja exclusiva Goberna con seis libros" loading="lazy" />
      </div>
    </section>
  )
}

function Guidance() {
  return (
    <section className="lb-guide-band">
      <div className="lb-wrap lb-guide">
        <article>
          <div>
            <p className="lb-eyebrow">05 / Orientación editorial</p>
            <h2>¿No sabes por dónde empezar?</h2>
            <p>Te ayudamos a elegir según tus intereses y formato preferido.</p>
            <a className="lb-btn lb-btn--navy" href={whatsapp('Hola, quiero que me ayuden a elegir un libro de Goberna Editorial.')} target="_blank" rel="noopener noreferrer">
              Contacta un asesor →
            </a>
          </div>
          <span className="lb-guide__bubble">
            <Chat />
          </span>
        </article>
        <article>
          <div>
            <p className="lb-eyebrow">05 / Audiolibros</p>
            <h2>El conocimiento también se escucha.</h2>
            <p>Descubre los audiolibros y sus opciones de acceso.</p>
            <p className="lb-guide__free">Acceso gratuito disponible*</p>
            <Link className="lb-guide__link" href={bookHref('manual-de-inteligencia-y-contrainteligencia', 'audio')}>
              Elegir mi audiolibro →
            </Link>
          </div>
          <div className="lb-guide__audios">
            <img src={img('audio-inteligencia-mini')} alt="Audiolibro Manual de inteligencia y contrainteligencia" loading="lazy" />
            <img src={img('audio-oratoria-mini')} alt="Audiolibro El poder de la oratoria e imagen política" loading="lazy" />
          </div>
        </article>
      </div>
    </section>
  )
}

export default function Tienda() {
  return (
    <>
      <Hero />
      <Upcoming />
      <Catalog />
      <Collections />
      <Box />
      <Guidance />
      <AuthorBand />
      <CourseBand />
    </>
  )
}
