import { useState } from 'react'
import { FORMAT_LABEL, FORMAT_SHORT, bookHref, img, money, priceLabel, reserveHref, type Book, type Format } from './data.ts'
import { cart, toggleSaved, useSaved } from './cart.ts'
import { Link } from './Layout.tsx'
import { AmazonLogo, AmazonMark, Bag, Chevron, FORMAT_ICON, Headphones, Heart, Play, Share, Truck, WhatsAppMark } from './icons.tsx'

export function FormatTags({ book }: { book: Book }) {
  return (
    <ul className="lb-formats">
      {book.formats.map((f) => {
        const Icon = FORMAT_ICON[f]
        return (
          <li key={f}>
            <Icon size={14} />
            {FORMAT_SHORT[f]}
          </li>
        )
      })}
    </ul>
  )
}

export function Price({ book, big }: { book: Book; big?: boolean }) {
  return (
    <div className={`lb-price${big ? ' lb-price--big' : ''}`}>
      <strong>{priceLabel(book)}</strong>
    </div>
  )
}

export function ShareButton({ book }: { book: Book }) {
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = new URL(bookHref(book.slug), location.origin).href
    if (navigator.share) {
      try {
        await navigator.share({ title: book.title, url })
      } catch {
        /* cancelado */
      }
      return
    }
    await navigator.clipboard?.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <button type="button" onClick={share}>
      <Share />
      {copied ? 'Enlace copiado' : 'Compartir'}
    </button>
  )
}

export function SaveShare({ book, extra }: { book: Book; extra?: React.ReactNode }) {
  const saved = useSaved().includes(book.slug)
  const [copied, setCopied] = useState(false)
  const share = async () => {
    const url = new URL(bookHref(book.slug), location.origin).href
    if (navigator.share) {
      try {
        await navigator.share({ title: book.title, url })
      } catch {
        /* cancelado */
      }
      return
    }
    await navigator.clipboard?.writeText(url)
    setCopied(true)
    setTimeout(() => setCopied(false), 1800)
  }
  return (
    <div className="lb-saveshare">
      <button type="button" onClick={() => toggleSaved(book.slug)} aria-pressed={saved}>
        <Heart filled={saved} />
        {saved ? 'Guardado' : 'Guardar'}
      </button>
      <button type="button" onClick={share}>
        <Share />
        {copied ? 'Enlace copiado' : 'Compartir'}
      </button>
      {extra}
    </div>
  )
}

export function FormatPicker({ book, format, onChange }: { book: Book; format: Format; onChange: (f: Format) => void }) {
  const all: Format[] = ['fisico', 'audio', 'ebook']
  return (
    <fieldset className="lb-picker">
      <legend>Selecciona el formato</legend>
      <div>
        {all.map((f) => {
          const available = book.formats.includes(f)
          return (
            <button
              key={f}
              type="button"
              className={f === format ? 'is-active' : undefined}
              aria-pressed={f === format}
              disabled={!available}
              title={available ? undefined : 'No disponible en este formato'}
              onClick={() => onChange(f)}
            >
              {FORMAT_LABEL[f]}
            </button>
          )
        })}
      </div>
    </fieldset>
  )
}

export function AuthorLine() {
  return (
    <div className="lb-authorline">
      <img src={img('autor')} alt="" width={40} height={40} />
      <div>
        <strong>R.J. Bazan</strong>
        <span>Autor - Fundador y CEO de Grupo Goberna</span>
      </div>
    </div>
  )
}

/** Imagen principal + miniaturas (portada, contraportada, lomo, interior o videos). */
export function Gallery({ book, format, compact }: { book: Book; format: Format; compact?: boolean }) {
  const [i, setI] = useState(0)
  const saved = useSaved().includes(book.slug)
  const audio = format === 'audio' && book.audio
  const view = book.gallery[Math.min(i, book.gallery.length - 1)]
  const main = audio ? book.audio!.cover : view.src
  const clip = !audio && view.video
  return (
    <div className="lb-gallery">
      <div className="lb-gallery__main">
        {audio && <span className="lb-chip lb-chip--green">Gratuito</span>}
        {!audio && book.badge && <span className="lb-chip lb-chip--navy">{book.badge}</span>}
        <button type="button" className="lb-gallery__fav" aria-label={saved ? 'Quitar de guardados' : 'Guardar'} aria-pressed={saved} onClick={() => toggleSaved(book.slug)}>
          <Heart size={18} filled={saved} />
        </button>
        {clip ? (
          // Se elige con un clic en la miniatura, así que arranca solo y con sonido.
          <video key={clip} className="lb-gallery__video" src={clip} poster={main} controls autoPlay playsInline preload="metadata" aria-label={`${view.label} de ${book.title}`} />
        ) : (
          <img
            key={main}
            src={main}
            alt={`Portada de ${book.title}`}
            onLoad={(e) => {
              // No agrandar imágenes chicas más allá de su tamaño real.
              const el = e.currentTarget
              el.style.maxWidth = `${el.naturalWidth}px`
              el.style.maxHeight = `${el.naturalHeight}px`
            }}
          />
        )}
        {!clip && <span className="lb-gallery__ref">Imagen referencial</span>}
      </div>
      {compact ? null : audio ? (
        <p className="lb-gallery__audio">
          <Headphones /> Formato audio · Escucha en plataformas externas
        </p>
      ) : (
        book.gallery.length > 1 && (
          <div className="lb-gallery__thumbs">
            {book.gallery.map((g, k) => (
              <button key={g.label} type="button" className={k === i ? 'is-active' : undefined} aria-pressed={k === i} onClick={() => setI(k)}>
                <img src={g.src} alt="" />
                {g.video && (
                  <i className="lb-gallery__play" aria-hidden="true">
                    <Play size={12} />
                  </i>
                )}
                <span>{g.label}</span>
              </button>
            ))}
          </div>
        )
      )}
    </div>
  )
}

/** «Amazon y Spotify», «Amazon»… según dónde esté el audiolibro. */
export const listenPlaces = (book: Book) => ['Amazon', book.audio?.spotify && 'Spotify'].filter(Boolean).join(' y ')

/** Botón amarillo «Comprar en Amazon» con la marca, como el btn-amazon del XD. */
export function AmazonButton({ url, className = 'lb-btn lb-btn--amazon lb-btn--block', label = 'Comprar en Amazon' }: { url: string; className?: string; label?: string }) {
  return (
    <a className={className} href={url} target="_blank" rel="noopener noreferrer">
      <AmazonMark size={26} />
      <span>{label}</span>
    </a>
  )
}

/**
 * Bloque de compra según el formato:
 *  - físico: precio Goberna, cantidad (en la ficha), añadir a la bolsa; y el enlace de Amazon
 *  - audiolibro: acceso gratuito en Audible / Amazon
 *  - e-book: Kindle
 */
export function BuyBox({ book, format, mode }: { book: Book; format: Format; mode: 'page' | 'inline' }) {
  const [qty, setQty] = useState(1)

  if (format === 'audio' && book.audio) {
    return (
      <div className="lb-buy">
        <p className="lb-buy__free">Acceso gratuito disponible</p>
        <p className="lb-buy__hint">Escúchalo gratis en {listenPlaces(book)}. Consulta las condiciones de acceso en la plataforma.</p>
        <a className="lb-btn lb-btn--green lb-btn--block" href={book.audio.landing} target="_blank" rel="noopener noreferrer">
          Escuchar ahora
        </a>
        <hr />
        <SaveShare book={book} />
      </div>
    )
  }

  if (format === 'ebook' && book.kindle) {
    return (
      <div className="lb-buy">
        <p className="lb-buy__digital">Disponible en Amazon Kindle</p>
        <div className="lb-price lb-price--big">
          <strong>{money(book.kindle.price)}</strong>
          <span className="lb-price__src">en Kindle</span>
        </div>
        <a className="lb-btn lb-btn--navy lb-btn--block" href={book.kindle.url} target="_blank" rel="noopener noreferrer">
          Comprar en Kindle →
        </a>
        <p className="lb-buy__hint">El precio y la moneda pueden variar según el país.</p>
        <hr />
        <SaveShare book={book} />
      </div>
    )
  }

  const add = () => cart.add(book.slug, mode === 'page' ? qty : 1)
  const qtyPicker = mode === 'page' && (
    <div className="lb-qty">
      <button type="button" aria-label="Menos" onClick={() => setQty(Math.max(1, qty - 1))}>−</button>
      <span aria-live="polite">{qty}</span>
      <button type="button" aria-label="Más" onClick={() => setQty(qty + 1)}>+</button>
    </div>
  )
  return (
    <div className="lb-buy">
      {book.amazon ? (
        <>
          <div className="lb-buy__opt">
            <p className="lb-buy__opt-label">
              Compra en Amazon {book.amazon.price ? <strong>{money(book.amazon.price)}</strong> : null}
            </p>
            <AmazonButton url={book.amazon.url} />
          </div>
          {book.price !== null && (
            <>
              <p className="lb-buy__or">o</p>
              <div className="lb-buy__opt">
                <p className="lb-buy__opt-label">
                  Pedido directo a Goberna <strong>{money(book.price)}</strong>
                </p>
                <div className="lb-buy__row">
                  {qtyPicker}
                  <button type="button" className="lb-btn lb-btn--outline lb-btn--grow" onClick={add}>
                    <Bag size={18} /> Añadir a la bolsa
                  </button>
                </div>
                <p className="lb-buy__ship">
                  <Truck /> Envío y pago se coordinan con Goberna por WhatsApp.
                </p>
              </div>
            </>
          )}
        </>
      ) : book.reserve ? (
        <div className="lb-offer">
          <p className="lb-offer__price">{priceLabel(book)}</p>
          <div className="lb-buy__row lb-buy__row--amazon">
            {qtyPicker}
            <button type="button" className="lb-btn lb-btn--gold lb-btn--grow" onClick={add}>
              <Bag size={18} /> Añadir a la bolsa
            </button>
            <a className="lb-btn lb-btn--amazon-dark lb-btn--grow" href={book.reserve.kindle} target="_blank" rel="noopener noreferrer" aria-label="Disponible en Amazon">
              <span className="lb-btn__amz">
                <small>Disponible en</small>
                <AmazonLogo />
              </span>
            </a>
          </div>
          <a className="lb-btn lb-btn--whatsapp lb-btn--block lb-buy__reserve" href={reserveHref(book)} target="_blank" rel="noopener noreferrer">
            <WhatsAppMark size={22} mono /> Reserva tu libro físico ahora →
          </a>
        </div>
      ) : (
        <>
          <Price book={book} big />
          {book.preorder ? (
            <a className="lb-btn lb-btn--green lb-btn--block" href={book.preorder} target="_blank" rel="noopener noreferrer">
              Reservar en preventa →
            </a>
          ) : (
            <div className="lb-buy__row">
              {qtyPicker}
              <button type="button" className="lb-btn lb-btn--green lb-btn--grow" onClick={add}>
                Añadir a la bolsa →
              </button>
              {mode === 'inline' && (
                <Link className="lb-btn lb-btn--outline lb-btn--grow" href={bookHref(book.slug)}>
                  Ver ficha completa →
                </Link>
              )}
            </div>
          )}
          <p className="lb-buy__ship">
            <Truck /> {book.preorder ? 'Reserva tu ejemplar en la preventa; te confirmamos envío y pago.' : book.price === null ? 'Te confirmamos precio, envío y pago por WhatsApp.' : 'Consulta costos y plazos de entrega antes de pagar.'}
          </p>
        </>
      )}
      <SaveShare book={book} />
      {mode === 'page' && book.kindle && (
        <Link className="lb-buy__ebook" href={bookHref(book.slug, 'ebook')}>
          <em>¿Prefieres leer en digital? Selecciona E-book.</em>
          <Chevron />
        </Link>
      )}
    </div>
  )
}
