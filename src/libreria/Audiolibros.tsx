import { useEffect, useRef, useState, type CSSProperties, type KeyboardEvent } from 'react'
import { AUDIOBOOKS, AUDIO_ID, HEADPHONES, bookHref, coverSrcSet, findBook } from './data.ts'
import { Link } from './Layout.tsx'
import { Chevron, Headphones, Play } from './icons.tsx'

/**
 * «Elige tu audiolibro»: las portadas son las opciones y los audífonos saltan a la que
 * elijas. A la izquierda queda la ficha de la elegida con su botón para escuchar.
 * Es un juego de pestañas (flechas ← → para cambiar), no un reproductor.
 */
export function AudioPicker() {
  const [sel, setSel] = useState(0)
  const [prev, setPrev] = useState<number | null>(null)
  // Los audífonos caen sobre el primer libro cuando la sección entra en pantalla.
  const [seen, setSeen] = useState(false)
  const stage = useRef<HTMLDivElement>(null)
  const tabs = useRef<(HTMLButtonElement | null)[]>([])

  useEffect(() => {
    const el = stage.current
    if (!el || !('IntersectionObserver' in window)) {
      setSeen(true)
      return
    }
    const io = new IntersectionObserver(
      ([entry]) => {
        if (!entry.isIntersecting) return
        setSeen(true)
        io.disconnect()
      },
      { threshold: 0.45 },
    )
    io.observe(el)
    return () => io.disconnect()
  }, [])

  const pick = (i: number) => {
    if (i === sel) return
    setPrev(sel)
    setSel(i)
  }

  const onKey = (e: KeyboardEvent, i: number) => {
    const last = AUDIOBOOKS.length - 1
    const to =
      e.key === 'ArrowRight' ? (i === last ? 0 : i + 1) : e.key === 'ArrowLeft' ? (i === 0 ? last : i - 1) : e.key === 'Home' ? 0 : e.key === 'End' ? last : null
    if (to === null) return
    e.preventDefault()
    pick(to)
    tabs.current[to]?.focus()
  }

  const current = AUDIOBOOKS[sel]
  const book = findBook(current.slug)!
  // Sentido del salto: los audífonos salen hacia el libro elegido y llegan desde el anterior.
  const dir = prev !== null && prev > sel ? -1 : 1

  return (
    <section className="lb-audio-band" id={AUDIO_ID} aria-labelledby="lb-audio-title">
      <div className="lb-wrap lb-audio">
        <header className="lb-audio__head">
          <p className="lb-eyebrow">06 / Audiolibros</p>
          <h2 id="lb-audio-title">Elige tu audiolibro</h2>
          <p className="lb-audio__lead">Cuatro obras de R. J. Bazan para escuchar donde estés. Elige un libro y ponle los audífonos.</p>
        </header>

        <div
          ref={stage}
          className={`lb-audio__stage${seen ? ' is-seen' : ''}`}
          role="tablist"
          aria-label="Audiolibros"
          style={{ '--sel': sel, '--dir': dir, '--n': AUDIOBOOKS.length } as CSSProperties}
        >
          <span className="lb-audio__rings" aria-hidden="true">
            <i />
            <i />
            <i />
          </span>
          {AUDIOBOOKS.map((ab, i) => {
            const b = findBook(ab.slug)!
            const on = i === sel
            return (
              <button
                key={ab.slug}
                ref={(el) => {
                  tabs.current[i] = el
                }}
                type="button"
                role="tab"
                id={`lb-audio-tab-${i}`}
                aria-selected={on}
                aria-controls="lb-audio-panel"
                aria-label={`${b.title}. Audiolibro ${ab.tag.toLowerCase()}.`}
                tabIndex={on ? 0 : -1}
                className={`lb-audio__tab${on ? ' is-on' : ''}${i === prev && !on ? ' is-off' : ''}`}
                onClick={() => pick(i)}
                onKeyDown={(e) => onKey(e, i)}
              >
                <span
                  className="lb-audio__book"
                  style={{ '--hp-x': `${ab.fit.x}%`, '--hp-y': `${ab.fit.y}%`, '--hp-w': `${ab.fit.w}%` } as CSSProperties}
                >
                  <img className="lb-audio__hp lb-audio__hp--back" src={HEADPHONES.back} alt="" width={885} height={872} loading="lazy" />
                  <img
                    className="lb-audio__cover"
                    src={ab.cover?.card ?? b.card}
                    srcSet={ab.cover ? `${ab.cover.card} 400w, ${ab.cover.cover3d} 800w` : coverSrcSet(b)}
                    sizes="(max-width: 759.98px) 24vw, 200px"
                    alt=""
                    width={400}
                    height={500}
                    loading="lazy"
                  />
                  <img className="lb-audio__hp lb-audio__hp--front" src={HEADPHONES.front} alt="" width={885} height={872} loading="lazy" />
                </span>
                <span className="lb-audio__name">{ab.label}</span>
                <span className={`lb-audio__tag lb-audio__tag--${ab.free ? 'free' : 'new'}`}>{ab.tag}</span>
              </button>
            )
          })}
        </div>

        <div className="lb-audio__panel" role="tabpanel" id="lb-audio-panel" aria-labelledby={`lb-audio-tab-${sel}`}>
          {/* key: reinicia la entrada del texto al cambiar de audiolibro */}
          <div key={current.slug} className="lb-audio__ficha">
            <p className="lb-audio__meta">
              <span className={`lb-audio__tag lb-audio__tag--${current.free ? 'free' : 'new'}`}>{current.tag}</span>
              {current.duration && (
                <span className="lb-audio__time">
                  <Headphones size={17} /> {current.duration}
                </span>
              )}
            </p>
            <h3>{book.title}</h3>
            <p className="lb-audio__hook">{current.hook}</p>
            <div className="lb-audio__actions">
              <Link className={`lb-btn ${current.free ? 'lb-btn--green' : 'lb-btn--navy'}`} href={current.href}>
                <Play size={15} /> {current.cta}
              </Link>
              <Link className="lb-audio__more" href={bookHref(current.slug)}>
                Ver el libro <Chevron size={16} />
              </Link>
            </div>
            <p className="lb-audio__note">{current.note}</p>
          </div>
        </div>
      </div>
    </section>
  )
}
