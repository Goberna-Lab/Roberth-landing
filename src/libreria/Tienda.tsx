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
  money,
  priceLabel,
  whatsapp,
  type Book,
  type Category,
  type Format,
} from './data.ts'
import { AudioPicker } from './Audiolibros.tsx'
import { AuthorBand, CourseBand, Link } from './Layout.tsx'
import { AmazonButton, FormatPicker, Price, ShareButton, listenPlaces } from './Product.tsx'
import { Bag, Chevron, Heart, Search } from './icons.tsx'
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
      {/* Banners de lámina (solo en escritorio): van sobre la biblioteca y traen su propio libro. */}
      {HERO_SLIDES.map(
        (s, k) =>
          s.banner && (
            <div
              key={k}
              className={`lb-hero__bg lb-hero__bg--banner${ready && k === i ? ' is-active' : ''}`}
              style={{ backgroundImage: `url(${s.banner.src}), ${s.banner.fill.startsWith('#') ? `linear-gradient(${s.banner.fill}, ${s.banner.fill})` : s.banner.fill}` }}
              aria-hidden="true"
            />
          ),
      )}
      <img className={`lb-hero__img${ready && foto ? ' is-active' : ''}`} src={img('hero-autor')} alt="" width={1288} height={930} fetchPriority="high" />
      <div className="lb-hero__in">
        {/* Todas las láminas en la misma celda: el hero toma el alto de la más alta y no salta al cambiar. */}
        <div className="lb-hero__stack">
          {HERO_SLIDES.map((s, k) => {
            const Title = k === 0 ? 'h1' : 'h2'
            return (
              <div
                key={k}
                className={`lb-hero__slide lb-hero__slide--${s.kind}${s.images.length > 1 ? ' lb-hero__slide--dos' : ''}${s.banner ? ' lb-hero__slide--banner' : ''}${k === active ? ' is-active' : ''}`}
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
            <article
              key={u.slug}
              className={`lb-upcoming__card${u.banner ? ' lb-upcoming__card--banner' : ''}`}
              style={u.banner ? { backgroundImage: `url(${u.banner})` } : undefined}
            >
              <div>
                <p className="lb-eyebrow lb-eyebrow--amber">{u.tag}</p>
                <h3>{b.title}</h3>
                <p>{u.text}</p>
                <Link className="lb-btn lb-btn--white" href={bookHref(b.slug)}>
                  Conocer obra
                </Link>
              </div>
              {!u.banner && (
                <img src={b.card} srcSet={coverSrcSet(b)} sizes="160px" alt={b.coverAlt} width={400} height={500} loading="lazy" />
              )}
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
  // Compra directa: el físico en Amazon; si no lo hay, el Kindle (PSYOPS). La preventa va a su landing.
  const amazon = book.amazon?.url ?? book.reserve?.kindle ?? book.kindle?.url
  const buy = amazon ?? book.preorder
  const cover = (
    <>
      {book.badge && <span className="lb-chip lb-chip--navy">{book.badge}</span>}
      <img src={book.card} srcSet={coverSrcSet(book)} sizes="160px" alt={book.coverAlt} width={400} height={500} loading="lazy" />
    </>
  )
  return (
    <article className={`lb-card${active ? ' is-active' : ''}`}>
      {/* La portada lleva a comprar (Amazon o la preventa); «Vista rápida» sigue abriendo el detalle. */}
      {buy ? (
        <a
          className="lb-card__cover"
          href={buy}
          target="_blank"
          rel="noopener noreferrer"
          aria-label={`${amazon ? `Comprar ${book.title} en Amazon` : `Reservar ${book.title} en preventa`} (se abre en otra pestaña)`}
        >
          {cover}
        </a>
      ) : (
        <button type="button" className="lb-card__cover" onClick={onQuick} aria-label={`Vista rápida de ${book.title}`}>
          {cover}
        </button>
      )}
      <p className="lb-card__cat">{book.category}</p>
      <h3 className="lb-card__title">
        <Link href={bookHref(book.slug)}>{book.title}</Link>
      </h3>
      <Price book={book} />
      {/* Vista rápida va lineal (borde azul); la acción de compra queda como botón lleno. */}
      <button type="button" className="lb-btn lb-btn--outline" onClick={onQuick} aria-haspopup="dialog">
        Vista rápida
      </button>
      {amazon ? (
        <AmazonButton url={amazon} className="lb-btn lb-btn--amazon lb-card__amazon" />
      ) : book.preorder ? (
        <a className="lb-btn lb-btn--navy lb-card__amazon" href={book.preorder} target="_blank" rel="noopener noreferrer">
          Reservar preventa
        </a>
      ) : null}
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
            <img className="lb-qv__cover" src={book.cover3d} srcSet={coverSrcSet(book)} sizes="(max-width: 1023.98px) 192px, 300px" alt={book.coverAlt} width={800} height={1000} />
          )}
        </div>
        <div className="lb-qv__info">
          <p className="lb-qv__cat">{book.category}</p>
          <h3 id="lb-quick-title" className="lb-qv__title">{book.title}</h3>
          <p className="lb-qv__ed">{book.edition}</p>
          <p className="lb-qv__desc">{first}</p>
          <FormatPicker book={book} format={format} onChange={onFormat} />
          {book.reserve && format !== 'fisico' ? (
            <div className="lb-qv__buy">
              <p className="lb-qv__digital">{format === 'ebook' ? 'Libro digital en Amazon Kindle' : 'Audiolibro en Amazon'}</p>
              <p className="lb-qv__hint">El precio y la moneda pueden variar según el país.</p>
              <a className="lb-qv__primary" href={format === 'ebook' ? book.reserve.kindle : book.reserve.audio} target="_blank" rel="noopener noreferrer">
                Comprar en Amazon →
              </a>
            </div>
          ) : audio ? (
            <div className="lb-qv__buy">
              <p className="lb-qv__free">Acceso gratuito disponible</p>
              <p className="lb-qv__hint">Escúchalo gratis en {listenPlaces(book)}. Consulta las condiciones de acceso en la plataforma.</p>
              <Link className="lb-qv__primary" href={book.audio!.landing}>Escuchar ahora</Link>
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
  const [view, setView] = useState({ first: 0, per: PAGE, end: false })
  const track = useRef<HTMLDivElement>(null)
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

  // Carrusel deslizante: la posición sale del scroll de la pista (flechas, rueda o el dedo).
  const metrics = () => {
    const el = track.current
    const card = el?.firstElementChild as HTMLElement | null
    if (!el || !card) return null
    const gap = parseFloat(getComputedStyle(el).columnGap) || 0
    return { el, step: card.offsetWidth + gap, gap }
  }
  const measure = () => {
    const m = metrics()
    if (!m) return
    const { el, step, gap } = m
    const first = Math.round(el.scrollLeft / step)
    const per = Math.max(1, Math.floor((el.clientWidth + gap + 2) / step)) // tarjetas completas a la vista
    const end = el.scrollLeft + el.clientWidth >= el.scrollWidth - 2
    setView((v) => (v.first === first && v.per === per && v.end === end ? v : { first, per, end }))
  }
  // Saltos por páginas completas (1–4, 5–8…); la última se ajusta al final de la lista.
  const goTo = (page: number) => {
    const m = metrics()
    if (!m) return
    const k = Math.max(0, Math.min(page * view.per, list.length - view.per))
    m.el.scrollTo({ left: k * m.step, behavior: matchMedia('(prefers-reduced-motion: reduce)').matches ? 'auto' : 'smooth' })
  }
  const slide = (dir: 1 | -1) => goTo(dir > 0 ? Math.floor(view.first / view.per) + 1 : Math.ceil(view.first / view.per) - 1)

  // Al cambiar el filtro o la búsqueda, el carrusel vuelve al inicio.
  useEffect(() => {
    const el = track.current
    if (!el) return
    el.scrollLeft = 0
    measure()
    const ro = new ResizeObserver(measure)
    ro.observe(el)
    return () => ro.disconnect()
  }, [list])

  const pages = Math.ceil(list.length / view.per)
  const page = view.end ? pages - 1 : Math.floor(view.first / view.per)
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
                onClick={() => setCat(cat === c ? null : c)}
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
                onChange={(e) => setQ(e.target.value)}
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
              {(cat || q) && (
                <button type="button" onClick={() => { setCat(null); setQ('') }}>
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
            <div className="lb-carousel" role="region" aria-roledescription="carrusel" aria-label="Libros">
              <button type="button" className="lb-arrow" aria-label="Anteriores" disabled={view.first === 0} onClick={() => slide(-1)}>
                <Chevron dir="left" />
              </button>
              <div ref={track} className="lb-grid" onScroll={measure}>
                {list.map((b) => (
                  <BookCard key={b.slug} book={b} active={quick?.slug === b.slug} onQuick={() => openQuick(b.slug)} />
                ))}
              </div>
              <button type="button" className="lb-arrow" aria-label="Siguientes" disabled={view.end} onClick={() => slide(1)}>
                <Chevron />
              </button>
              {pages > 1 && (
                <div className="lb-dots">
                  {Array.from({ length: pages }, (_, k) => (
                    <button key={k} type="button" className={k === page ? 'is-active' : undefined} aria-label={`Página ${k + 1} de ${pages}`} aria-current={k === page} onClick={() => goTo(k)} />
                  ))}
                </div>
              )}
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
        <img src={img('caja-goberna')} alt="Caja exclusiva Goberna con seis libros" width={804} height={524} loading="lazy" />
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
      <AudioPicker />
      <AuthorBand />
      <CourseBand />
    </>
  )
}
