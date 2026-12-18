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
  coverSrcSet,
  findBook,
  img,
  listenHref,
  money,
  priceLabel,
  whatsapp,
  type Book,
  type Category,
  type Format,
} from './data.ts'
import { AuthorBand, CourseBand, Link } from './Layout.tsx'
import { AmazonButton, FormatPicker, Price, ShareButton, listenPlaces } from './Product.tsx'
import { Bag, Chat, Chevron, Heart, Search } from './icons.tsx'
import { cart, toggleSaved, useSaved } from './cart.ts'

/* ---------- Hero ---------- */

/** Velo azul sobre la biblioteca, como en la demo (más denso a la izquierda, donde va el texto). */
const HERO_VELO = 'linear-gradient(90deg, rgb(12 29 53 / 0.82) 0%, rgb(12 29 53 / 0.68) 42%, rgb(12 29 53 / 0.5) 72%, rgb(12 29 53 / 0.42) 100%)'

const HERO_EVERY = 7000

function Hero() {
  const n = HERO_SLIDES.length
  const [i, setI] = useState(0)
  // La primera lámina también entra animada: se marca activa un cuadro después de montar.
  const [ready, setReady] = useState(false)
  const root = useRef<HTMLElement>(null)
  const held = useRef(false) // ratón encima o foco dentro
  const visible = useRef(true)
  const touch = useRef<{ x: number; y: number } | null>(null)
  const go = (k: number) => setI(((k % n) + n) % n)

  useEffect(() => {
    const raf = requestAnimationFrame(() => requestAnimationFrame(() => setReady(true)))
    const io = new IntersectionObserver(([e]) => (visible.current = e.isIntersecting))
    if (root.current) io.observe(root.current)
    return () => {
      cancelAnimationFrame(raf)
      io.disconnect()
    }
  }, [])

  // Autoavance como en los carruseles de la landing: se detiene con el ratón encima, con el foco
  // dentro, fuera de pantalla o con la pestaña oculta. Cada cambio manual reinicia la cuenta.
  useEffect(() => {
    if (matchMedia('(prefers-reduced-motion: reduce)').matches) return
    const t = setInterval(() => {
      if (held.current || !visible.current || document.hidden) return
      setI((v) => (v + 1) % n)
    }, HERO_EVERY)
    return () => clearInterval(t)
  }, [i, n])

  const active = ready ? i : -1
  const foto = HERO_SLIDES[i].kind === 'foto'
  return (
    <section
      ref={root}
      className="lb-hero"
      aria-roledescription="carrusel"
      aria-label="Destacados"
      onPointerEnter={(e) => e.pointerType === 'mouse' && (held.current = true)}
      onPointerLeave={(e) => e.pointerType === 'mouse' && (held.current = false)}
      onFocus={() => (held.current = true)}
      onBlur={(e) => !e.currentTarget.contains(e.relatedTarget) && (held.current = false)}
      onKeyDown={(e) => {
        if (e.key === 'ArrowLeft') go(i - 1)
        else if (e.key === 'ArrowRight') go(i + 1)
      }}
      onTouchStart={(e) => (touch.current = { x: e.touches[0].clientX, y: e.touches[0].clientY })}
      onTouchEnd={(e) => {
        if (!touch.current) return
        const dx = e.changedTouches[0].clientX - touch.current.x
        const dy = e.changedTouches[0].clientY - touch.current.y
        touch.current = null
        // Solo un deslizamiento horizontal claro cambia de lámina; el scroll vertical no.
        if (Math.abs(dx) > 48 && Math.abs(dx) > Math.abs(dy)) go(dx < 0 ? i + 1 : i - 1)
      }}
    >
      {/* hero-fondo trae al autor dibujado a la derecha; las láminas de libros van sobre la biblioteca sola. */}
      <div className={`lb-hero__bg lb-hero__bg--autor${ready && foto ? ' is-active' : ''}`} style={{ backgroundImage: `url(${img('hero-fondo')})` }} aria-hidden="true" />
      <div className={`lb-hero__bg lb-hero__bg--libros${ready && !foto ? ' is-active' : ''}`} style={{ backgroundImage: `${HERO_VELO}, url(${img('hero-biblioteca')})` }} aria-hidden="true" />
      <img className={`lb-hero__img${ready && foto ? ' is-active' : ''}`} src={img('hero-autor')} alt="" width={1288} height={930} fetchPriority="high" />
      <div className="lb-hero__in">
        {/* Todas las láminas en la misma celda: el hero toma el alto de la más alta y no salta al cambiar. */}
        <div className="lb-hero__stack">
          {HERO_SLIDES.map((s, k) => {
            const Title = k === 0 ? 'h1' : 'h2'
            return (
              <div
                key={k}
                className={`lb-hero__slide lb-hero__slide--${s.kind}${s.images.length > 1 ? ' lb-hero__slide--dos' : ''}${k === active ? ' is-active' : ''}`}
                role="group"
                aria-roledescription="lámina"
                aria-label={`${k + 1} de ${n}`}
                aria-hidden={k !== i}
                inert={k !== i}
              >
                <div className="lb-hero__copy">
                  {s.kind === 'coleccion' ? (
                    <div className="lb-hero__box">
                      <Title className="lb-hero__boxtitle">
                        <span>{s.titleLead}</span> {s.title}
                      </Title>
                      <Link className="lb-btn lb-btn--gold" href={s.href}>
                        {s.cta}
                      </Link>
                    </div>
                  ) : (
                    <>
                      <p className="lb-eyebrow lb-eyebrow--gold">{s.eyebrow}</p>
                      <Title className="lb-hero__title">{s.title}</Title>
                      <p className="lb-hero__text">{s.text}</p>
                      <div className="lb-hero__actions">
                        <Link className="lb-btn lb-btn--gold" href={s.href}>
                          {s.cta}
                        </Link>
                        {s.price && (
                          <p className="lb-hero__price">
                            {s.price.now && <b>{s.price.now}</b>}
                            {s.price.was && <s>{s.price.was}</s>}
                            {s.price.note}
                          </p>
                        )}
                      </div>
                    </>
                  )}
                </div>
                {s.kind === 'foto' ? (
                  // En celular la foto va en un recuadro junto al título (en pantallas grandes, a sangre).
                  <div className="lb-hero__art lb-hero__art--foto" aria-hidden="true">
                    <img src={s.images[0].src} alt="" decoding="async" />
                  </div>
                ) : (
                  <div className={`lb-hero__art${s.images.length > 1 ? ' lb-hero__art--dos' : ''}`}>
                    {s.images.map((im) => (
                      <img key={im.src} src={im.src} alt={im.alt} decoding="async" />
                    ))}
                  </div>
                )}
              </div>
            )
          })}
        </div>
        <div className="lb-hero__ctrl">
          <button type="button" aria-label="Anterior" onClick={() => go(i - 1)}>
            <Chevron dir="left" />
          </button>
          <div className="lb-hero__dots">
            {HERO_SLIDES.map((_, k) => (
              <button key={k} type="button" aria-label={`Ir al destacado ${k + 1}`} aria-current={k === i} className={k === i ? 'is-active' : undefined} onClick={() => go(k)} />
            ))}
          </div>
          <button type="button" aria-label="Siguiente" onClick={() => go(i + 1)}>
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
              <img src={b.card} srcSet={coverSrcSet(b)} sizes="160px" alt={b.coverAlt} width={400} height={500} loading="lazy" />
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
        <img src={book.card} srcSet={coverSrcSet(book)} sizes="160px" alt={book.coverAlt} width={400} height={500} loading="lazy" />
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
          {audio ? (
            <img src={book.audio!.cover} alt={`Audiolibro de ${book.title}`} />
          ) : (
            <img src={book.cover3d} srcSet={coverSrcSet(book)} sizes="(max-width: 1023.98px) 192px, 300px" alt={book.coverAlt} width={800} height={1000} />
          )}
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
              <p className="lb-qv__hint">Escúchalo gratis en {listenPlaces(book)}. Consulta las condiciones de acceso en la plataforma.</p>
              <Link className="lb-qv__primary" href={listenHref(book.slug)}>Escuchar ahora →</Link>
            </div>
          ) : ebook ? (
            <div className="lb-qv__buy">
              <p className="lb-qv__digital">Disponible en Amazon Kindle · {money(book.kindle!.price)}</p>
              <p className="lb-qv__hint">El precio y la moneda pueden variar según el país.</p>
              <a className="lb-qv__primary" href={book.kindle!.url} target="_blank" rel="noopener noreferrer">Comprar en Kindle →</a>
            </div>
          ) : (
            <div className="lb-qv__buy">
              {book.amazon ? (
                <>
                  <p className="lb-qv__opt">Compra en Amazon {book.amazon.price ? <strong>{money(book.amazon.price)}</strong> : null}</p>
                  <AmazonButton url={book.amazon.url} className="lb-qv__primary lb-qv__amazon" />
                  {book.price !== null && (
                    <>
                      <p className="lb-qv__opt">Pedido directo a Goberna <strong>{money(book.price)}</strong></p>
                      <button type="button" className="lb-qv__secondary" onClick={() => cart.add(book.slug)}>
                        <Bag size={18} /> Añadir a la bolsa
                      </button>
                      <p className="lb-qv__note">Envío y pago del pedido a Goberna se coordinan por WhatsApp.</p>
                    </>
                  )}
                  <Link className="lb-qv__link" href={bookHref(book.slug)}>Ver ficha completa →</Link>
                </>
              ) : (
                <>
                  <p className="lb-qv__price">{priceLabel(book)}</p>
                  {book.preorder ? (
                    <>
                      <a className="lb-qv__primary" href={book.preorder} target="_blank" rel="noopener noreferrer">Reservar en preventa →</a>
                      <Link className="lb-qv__secondary" href={bookHref(book.slug)}>Ver ficha completa</Link>
                    </>
                  ) : (
                    <>
                      <Link className="lb-qv__primary" href={bookHref(book.slug)}>Ver ficha completa →</Link>
                      <button type="button" className="lb-qv__secondary" onClick={() => cart.add(book.slug)}>Añadir a la bolsa</button>
                    </>
                  )}
                  <p className="lb-qv__note">{book.preorder ? 'Reserva tu ejemplar en la preventa.' : book.price === null ? 'Te confirmamos precio, envío y pago por WhatsApp.' : 'Consulta costos y plazos de entrega.'}</p>
                </>
              )}
            </div>
          )}
          <div className="lb-qv__foot">
            <button type="button" onClick={() => toggleSaved(book.slug)} aria-pressed={saved}>
              <Heart filled={saved} /> {saved ? 'Guardado' : 'Guardar'}
            </button>
            <ShareButton book={book} />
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
      out.push({ book: b, format: 'fisico', title: b.title, price: priceLabel(b) })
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
