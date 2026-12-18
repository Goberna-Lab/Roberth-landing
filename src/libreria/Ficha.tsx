import { useEffect, useState } from 'react'
import { LIBRERIA_BASE, LISTEN_ID, SHIPPING, bookHref, img, money, related, reserveHref, whatsapp, type Book, type Format } from './data.ts'
import { AuthorBand, CourseBand, Link } from './Layout.tsx'
import { AuthorLine, BuyBox, FormatPicker, Gallery, Price } from './Product.tsx'
import { AmazonMark, BookIcon, BookOpen, External, Headphones, Heart, SpotifyMark, Target, Users } from './icons.tsx'
import { toggleSaved, useSaved } from './cart.ts'

const formatFromUrl = (b: Book): Format => {
  const f = new URLSearchParams(location.search).get('formato') as Format | null
  return f && b.formats.includes(f) ? f : 'fisico'
}

const TABS = ['Descripción', 'Índice', 'Ficha técnica', 'Conoce el libro', 'Entrega'] as const
type Tab = (typeof TABS)[number]

function Platforms({ book, format }: { book: Book; format: Format }) {
  if (format === 'audio' && book.audio) {
    const a = book.audio
    return (
      <div className="lb-wrap">
        <section id={LISTEN_ID} className="lb-listen">
          <i className="lb-listen__corner lb-listen__corner--tl" aria-hidden="true" />
          <i className="lb-listen__corner lb-listen__corner--br" aria-hidden="true" />
          <img className="lb-listen__art" src={a.art ?? a.cover} alt={`Audiolibro de ${book.title}`} loading="lazy" />
          <div className="lb-listen__body">
            <p className="lb-listen__eyebrow">Acceso liberado</p>
            <h2>
              Escúchalo <em>gratis</em>,<br /> donde prefieras.
            </h2>
            <p className="lb-listen__lead">
              <em>{book.title}</em> en formato audiolibro.
            </p>
            <div className="lb-listen__btns">
              <a className="lb-listen__btn lb-listen__btn--amazon" href={a.url} target="_blank" rel="noopener noreferrer">
                <AmazonMark size={40} />
                <span>
                  <small>Escuchar en</small>
                  <strong>Amazon</strong>
                </span>
                <b aria-hidden="true">→</b>
              </a>
              {a.spotify && (
                <a className="lb-listen__btn lb-listen__btn--spotify" href={a.spotify} target="_blank" rel="noopener noreferrer">
                  <span className="lb-listen__icon"><SpotifyMark size={26} /></span>
                  <span>
                    <small>Escuchar en</small>
                    <strong>Spotify</strong>
                  </span>
                  <b aria-hidden="true">→</b>
                </a>
              )}
            </div>
          </div>
        </section>
        <p className="lb-platforms-note">El acceso gratuito está sujeto a las condiciones de cada plataforma.</p>
      </div>
    )
  }
  if (!book.kindle && !book.amazon) return null
  return (
    <div className="lb-wrap">
    <section id="lb-plataformas" className="lb-platforms">
      <p className="lb-eyebrow lb-eyebrow--gold">Otras formas de adquirirlo</p>
      <h2>{book.kindle ? 'También disponible en formato digital' : 'También disponible en Amazon'}</h2>
      <p>Selecciona tu plataforma habitual de lectura.</p>
      <div className="lb-platforms__grid">
        {book.kindle && (
          <a href={book.kindle.url} target="_blank" rel="noopener noreferrer">
            <img src={img('logo-kindle')} alt="" width={144} height={60} />
            <span>
              <strong>Amazon Kindle</strong>
              <small>Ver edición digital · {money(book.kindle.price)}</small>
            </span>
            <External />
          </a>
        )}
        {book.amazon && (
          <a href={book.amazon.url} target="_blank" rel="noopener noreferrer">
            <span className="lb-platforms__word">amazon</span>
            <span>
              <strong>Amazon</strong>
              <small>Libro físico{book.amazon.price ? ` · ${money(book.amazon.price)}` : ''}</small>
            </span>
            <External />
          </a>
        )}
      </div>
    </section>
    <p className="lb-platforms-note">Los precios, monedas y disponibilidad pueden variar según la plataforma y el país.</p>
    </div>
  )
}

/** «Reserva tu libro físico ahora»: las tres formas de conseguir el libro, en fila. */
function Reserve({ book }: { book: Book }) {
  if (!book.reserve) return null
  const options = [
    { name: 'Libro físico', note: 'Reserva por WhatsApp', cta: 'Reservar', href: reserveHref(book), mark: <BookIcon size={30} />, main: true },
    { name: 'Amazon Kindle', note: 'Edición digital', cta: 'Comprar', href: book.reserve.kindle, mark: <img src={img('logo-kindle')} alt="" width={144} height={60} /> },
    { name: 'Audiolibro', note: 'Disponible en Amazon', cta: 'Escuchar', href: book.reserve.audio, mark: <Headphones size={30} /> },
  ]
  return (
    <div className="lb-wrap">
      <section id="lb-reserva" className="lb-reserve">
        <p className="lb-eyebrow lb-eyebrow--gold">Nueva edición</p>
        <h2>Reserva tu libro físico ahora</h2>
        <p>También disponible en Kindle y en audiolibro.</p>
        <ul className="lb-reserve__grid">
          {options.map((o) => (
            <li key={o.name} className={o.main ? 'is-main' : undefined}>
              <span className="lb-reserve__mark">{o.mark}</span>
              <span className="lb-reserve__name">
                <strong>{o.name}</strong>
                <small>{o.note}</small>
              </span>
              <a className="lb-reserve__btn" href={o.href} target="_blank" rel="noopener noreferrer">
                {o.cta}
              </a>
            </li>
          ))}
        </ul>
      </section>
    </div>
  )
}

function Details({ book }: { book: Book }) {
  const [tab, setTab] = useState<Tab>('Descripción')
  const tabs = TABS.filter((t) => (t === 'Índice' ? book.contents.length > 0 : t === 'Conoce el libro' ? book.printInfo || book.ebookInfo : true))
  const learn = book.contents.slice(0, 3).map((c) => c.replace(/\.$/, ''))
  return (
    <section className="lb-details-band">
      <div className="lb-wrap">
        <p className="lb-eyebrow lb-eyebrow--gold">Encuentra el valor de esta lectura</p>
        <h2 className="lb-h2">Más allá de la portada.</h2>
        <div className="lb-pillars">
          <div>
            <Target />
            <h3>Qué aprenderás</h3>
            <p>{learn.length ? `${learn.join(' · ')}, entre otros temas.` : book.subtitle ?? book.description.split('. ')[0] + '.'}</p>
          </div>
          <div>
            <Users />
            <h3>Para quién es</h3>
            <p>Lectores, estudiantes y profesionales interesados en {book.category.toLowerCase()}.</p>
          </div>
          <div>
            <BookOpen />
            <h3>Explora su contenido</h3>
            <p>Consulta los capítulos y la ficha técnica para decidir si responde a tus intereses.</p>
            {book.contents.length > 0 && (
              <button type="button" className="lb-textlink" onClick={() => { setTab('Índice'); document.getElementById('lb-tabs')?.scrollIntoView({ behavior: 'smooth' }) }}>
                Ver el índice →
              </button>
            )}
          </div>
        </div>

        <div id="lb-tabs" className="lb-tabs lb-tabs--detail" role="tablist">
          {tabs.map((t) => (
            <button key={t} type="button" role="tab" aria-selected={tab === t} className={tab === t ? 'is-active' : undefined} onClick={() => setTab(t)}>
              {t}
            </button>
          ))}
        </div>
        <div className="lb-tabpanel" role="tabpanel">
          {tab === 'Descripción' && (
            <>
              <h3>Sobre esta publicación</h3>
              <p>{book.description}</p>
            </>
          )}
          {tab === 'Índice' && (
            <>
              <h3>Contenido principal</h3>
              <ol>
                {book.contents.map((c) => <li key={c}>{c}</li>)}
              </ol>
            </>
          )}
          {tab === 'Ficha técnica' && (
            <>
              <h3>Especificaciones técnicas</h3>
              <dl className="lb-specs">
                {book.specs.map(([k, v]) => (
                  <div key={k}>
                    <dt>{k}</dt>
                    <dd>{v}</dd>
                  </div>
                ))}
              </dl>
            </>
          )}
          {tab === 'Conoce el libro' && (
            <>
              {book.printInfo && (
                <>
                  <h3>En físico</h3>
                  <p>{book.printInfo}</p>
                </>
              )}
              {book.ebookInfo && (
                <>
                  <h3>En digital</h3>
                  <p>{book.ebookInfo}</p>
                </>
              )}
            </>
          )}
          {tab === 'Entrega' && (
            <>
              <h3>Costos y plazos de envío</h3>
              <div className="lb-shipping">
                {SHIPPING.map((s) => (
                  <div key={s.country}>
                    <strong>{s.country}</strong>
                    <ul>{s.options.map((o) => <li key={o}>{o}</li>)}</ul>
                  </div>
                ))}
              </div>
              <p>
                Consulta el costo para tu ciudad antes de pagar:{' '}
                <a href={whatsapp(`Hola, quiero saber el costo de envío de "${book.title}" a mi ciudad.`)} target="_blank" rel="noopener noreferrer">escríbenos por WhatsApp</a>.
              </p>
            </>
          )}
        </div>
      </div>
    </section>
  )
}

function Related({ book }: { book: Book }) {
  const saved = useSaved()
  return (
    <section className="lb-wrap lb-related-band" aria-labelledby="lb-related">
      <h2 id="lb-related" className="lb-h2">Lecturas que se complementan</h2>
      <p className="lb-lead">Selección editorial por afinidad temática.</p>
      <div className="lb-related">
        {related(book.slug).map((b) => (
          <article key={b.slug}>
            <div className="lb-related__cover">
              <button type="button" className="lb-gallery__fav" aria-label="Guardar" aria-pressed={saved.includes(b.slug)} onClick={() => toggleSaved(b.slug)}>
                <Heart size={16} filled={saved.includes(b.slug)} />
              </button>
              <img src={b.cover3d} alt="" loading="lazy" />
            </div>
            <p className="lb-card__cat">Libro físico</p>
            <h3 className="lb-card__title">{b.title}</h3>
            <Price book={b} />
            <Link className="lb-btn lb-btn--outline lb-btn--block" href={bookHref(b.slug)}>
              Ver libro →
            </Link>
          </article>
        ))}
      </div>
    </section>
  )
}

export default function Ficha({ book }: { book: Book }) {
  const [format, setFormat] = useState<Format>(() => formatFromUrl(book))

  useEffect(() => {
    document.title = `${book.title} | Goberna Editorial`
  }, [book])

  const change = (f: Format) => {
    setFormat(f)
    history.replaceState(null, '', bookHref(book.slug, f))
  }

  const blurb = format === 'ebook' ? book.ebookInfo : format === 'fisico' ? book.printInfo : undefined

  return (
    <>
      <nav className="lb-wrap lb-crumbs" aria-label="Ruta">
        <a href="/">Inicio</a>
        <span>/</span>
        <Link href={LIBRERIA_BASE}>Editorial</Link>
        <span>/</span>
        <Link href={`${LIBRERIA_BASE}#libros`}>Librería</Link>
        <span>/</span>
        <span aria-current="page">{book.category}</span>
      </nav>

      <section className="lb-wrap lb-product">
        <Gallery key={book.slug + format} book={book} format={format} />
        <div className="lb-product__info">
          <p className="lb-eyebrow lb-eyebrow--gold">{book.category}</p>
          <h1 className="lb-product-title">{book.title}</h1>
          {book.subtitle && <p className="lb-product-subtitle">{book.subtitle}</p>}
          <p className="lb-product-edition">{book.edition}</p>
          <p className="lb-product-desc">{blurb ?? book.description.split('. ').slice(0, 2).join('. ').replace(/\.?$/, '.')}</p>
          <FormatPicker book={book} format={format} onChange={change} />
          <BuyBox book={book} format={format} mode="page" />
          <AuthorLine />
        </div>
      </section>

      <Reserve book={book} />
      <Platforms book={book} format={format} />
      <Details book={book} />
      <AuthorBand />
      <Related book={book} />
      <CourseBand />
    </>
  )
}
