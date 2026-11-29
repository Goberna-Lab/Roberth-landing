import { useMemo, useRef, useState } from 'react'
import type { Article } from '../blog.ts'
import { track } from '../analytics.ts'
import { demoThread, initials, timeAgo, type ThreadComment, type ThreadReply } from './comments-demo.ts'
import './comment-thread.css'

/**
 * Hilo de comentarios por artículo, como el XD "La conversación continúa":
 * columna izquierda con el mensaje y la pregunta del artículo; columna derecha
 * con el recuento, el cuadro para comentar y los aportes de los lectores
 * (destacados por el autor, "Me aporta", "Responder" y respuestas del autor).
 *
 * Hoy lee comentarios de muestra (solo en desarrollo, ver COMMENTS_DEMO). Cuando
 * Bravo tenga la API de comentarios, `useThread` cargará el hilo del artículo
 * por su `slug` y `publish` enviará el comentario a moderación.
 */

const PAGE = 6

type Sort = 'recientes' | 'votados'

type Publish = { author: string; email: string; text: string }

export function CommentThread({ article, className = '' }: { article: Article; className?: string }) {
  const { total, comments } = useThread(article.slug)
  const [sort, setSort] = useState<Sort>('recientes')
  const [shown, setShown] = useState(PAGE)
  const [liked, setLiked] = useState<Set<string>>(new Set())
  const [reported, setReported] = useState<Set<string>>(new Set())
  const [menuFor, setMenuFor] = useState<string | null>(null)

  const [open, setOpen] = useState(false)
  const [text, setText] = useState('')
  const [name, setName] = useState('')
  const [email, setEmail] = useState('')
  const [sent, setSent] = useState(false)
  const textRef = useRef<HTMLTextAreaElement>(null)
  const composerRef = useRef<HTMLFormElement>(null)

  const ordered = useMemo(() => {
    const list = [...comments]
    list.sort((a, b) =>
      sort === 'votados' ? b.likes - a.likes : a.minutesAgo - b.minutesAgo,
    )
    // El comentario destacado por el autor va siempre arriba.
    return [...list.filter((c) => c.featured), ...list.filter((c) => !c.featured)]
  }, [comments, sort])

  const toggleLike = (id: string) =>
    setLiked((prev) => {
      const next = new Set(prev)
      if (next.has(id)) next.delete(id)
      else next.add(id)
      return next
    })

  const replyTo = (author: string) => {
    setOpen(true)
    setSent(false)
    setText(`@${author} `)
    composerRef.current?.scrollIntoView({ behavior: 'smooth', block: 'center' })
    requestAnimationFrame(() => textRef.current?.focus())
  }

  const publish = (fields: Publish) => {
    // Aquí irá el envío a la API de Bravo (queda en moderación hasta que el autor lo apruebe).
    track('comment_posted', { article: article.slug, length: fields.text.length })
    setSent(true)
    setOpen(false)
    setText('')
  }

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!open) {
      setOpen(true)
      requestAnimationFrame(() => textRef.current?.focus())
      return
    }
    publish({ author: name.trim(), email: email.trim(), text: text.trim() })
  }

  return (
    <section className={`thread ${className}`} aria-labelledby="thread-title">
      <div className="thread__inner">
        <aside className="thread__intro">
          <p className="thread__eyebrow">PARTICIPACIÓN Y ANÁLISIS</p>
          <h2 id="thread-title" className="thread__title">
            La conversación continúa.
          </h2>
          <p className="thread__lead">
            Un espacio para compartir ideas, formular preguntas y enriquecer cada análisis con otras perspectivas.
          </p>
          <div className="thread__question">
            <p className="thread__question-label">PREGUNTA DEL ARTÍCULO</p>
            <p className="thread__question-text">¿Qué perspectiva agregarías a este análisis?</p>
            <p className="thread__question-note">Tu opinión también forma parte del debate.</p>
          </div>
          <div className="thread__rules">
            <p className="thread__rules-label">CONVERSACIONES CON CRITERIO</p>
            <p className="thread__rules-text">Respeto, argumentos y nuevas miradas.</p>
          </div>
        </aside>

        <div className="thread__main">
          <header className="thread__bar">
            <h3 className="thread__count">
              {total} {total === 1 ? 'comentario' : 'comentarios'}
            </h3>
            <label className="thread__sort">
              <span>Ordenar por</span>
              <span className="thread__select">
                <select value={sort} onChange={(e) => setSort(e.target.value as Sort)} aria-label="Ordenar comentarios">
                  <option value="recientes">Recientes</option>
                  <option value="votados">Más votados</option>
                </select>
                <Chevron />
              </span>
            </label>
          </header>

          <form className="thread__composer" ref={composerRef} onSubmit={onSubmit} data-open={open}>
            <button type="button" className="thread__composer-head" onClick={() => { setOpen(true); setSent(false) }} aria-expanded={open}>
              <span className="thread__avatar thread__avatar--light" aria-hidden="true">
                {name.trim() ? initials(name) : 'T'}
              </span>
              <span>
                <span className="thread__composer-title">Comparte tu perspectiva…</span>
                <span className="thread__composer-sub">Escribe un comentario o plantea una pregunta.</span>
              </span>
            </button>

            {open && (
              <div className="thread__fields">
                <label className="thread__field thread__field--wide">
                  <span>Tu comentario</span>
                  <textarea
                    ref={textRef}
                    rows={4}
                    required
                    minLength={3}
                    maxLength={3000}
                    value={text}
                    onChange={(e) => setText(e.target.value)}
                    placeholder="Escribe aquí tu opinión, una pregunta o tu experiencia…"
                  />
                </label>
                <label className="thread__field">
                  <span>Nombre</span>
                  <input type="text" required maxLength={120} autoComplete="name" value={name} onChange={(e) => setName(e.target.value)} placeholder="Tu nombre" />
                </label>
                <label className="thread__field">
                  <span>Correo electrónico</span>
                  <input type="email" required maxLength={160} autoComplete="email" value={email} onChange={(e) => setEmail(e.target.value)} placeholder="tu@correo.com" />
                </label>
              </div>
            )}

            {sent && (
              <p className="thread__notice" role="status">
                ¡Gracias! Tu comentario se publicará cuando sea aprobado.
              </p>
            )}

            <div className="thread__composer-foot">
              <p className="thread__respect">
                <Shield />
                Mantengamos una conversación respetuosa.
              </p>
              <button type="submit" className="thread__publish">
                Publicar
                <Arrow />
              </button>
            </div>
          </form>

          <div className="thread__list-label">
            <span>APORTES DE LOS LECTORES</span>
          </div>

          <ul className="thread__list">
            {ordered.slice(0, shown).map((c) => (
              <li key={c.id} className="thread__item">
                {c.featured && (
                  <p className="thread__featured">
                    <Bookmark />
                    Destacado por el autor
                  </p>
                )}
                <Entry
                  entry={c}
                  liked={liked.has(c.id)}
                  onLike={() => toggleLike(c.id)}
                  onReply={() => replyTo(c.author)}
                  menuOpen={menuFor === c.id}
                  reported={reported.has(c.id)}
                  onMenu={() => setMenuFor(menuFor === c.id ? null : c.id)}
                  onReport={() => {
                    setReported((prev) => new Set(prev).add(c.id))
                    setMenuFor(null)
                  }}
                />
                {c.replies.map((r) => (
                  <div key={r.id} className="thread__reply">
                    <Entry
                      entry={r}
                      liked={liked.has(r.id)}
                      onLike={() => toggleLike(r.id)}
                      onReply={() => replyTo(r.author)}
                      compact
                    />
                  </div>
                ))}
              </li>
            ))}
          </ul>

          {shown < ordered.length && (
            <button type="button" className="thread__more" onClick={() => setShown((n) => n + PAGE)}>
              VER MÁS COMENTARIOS
              <Arrow />
            </button>
          )}
        </div>
      </div>
    </section>
  )
}

type EntryProps = {
  entry: ThreadComment | ThreadReply
  liked: boolean
  onLike: () => void
  onReply: () => void
  compact?: boolean
  menuOpen?: boolean
  reported?: boolean
  onMenu?: () => void
  onReport?: () => void
}

function Entry({ entry, liked, onLike, onReply, compact, menuOpen, reported, onMenu, onReport }: EntryProps) {
  const isAuthor = 'isAuthor' in entry && entry.isAuthor
  const likes = entry.likes + (liked ? 1 : 0)
  return (
    <article className={`thread__entry${compact ? ' thread__entry--reply' : ''}`}>
      <span className={`thread__avatar${isAuthor ? ' thread__avatar--author' : ' thread__avatar--light'}`} aria-hidden="true">
        {isAuthor ? 'RB' : initials(entry.author)}
      </span>
      <div className="thread__entry-body">
        <p className="thread__who">
          <span className="thread__name">{entry.author}</span>
          {isAuthor && <span className="thread__badge">AUTOR</span>}
          <span className="thread__when">{timeAgo(entry.minutesAgo)}</span>
        </p>
        <p className="thread__text">{entry.text}</p>
        <div className="thread__actions">
          <button type="button" className="thread__act" data-on={liked} aria-pressed={liked} onClick={onLike}>
            <Thumb />
            <span className="thread__act-label">Me aporta</span>
            <span className="thread__act-count">{likes}</span>
          </button>
          <button type="button" className="thread__act" onClick={onReply}>
            <Bubble />
            <span className="thread__act-label">Responder</span>
          </button>
          {onMenu && (
            <span className="thread__menu">
              <button type="button" className="thread__dots" aria-label="Más opciones" aria-expanded={menuOpen} onClick={onMenu}>
                <Dots />
              </button>
              {menuOpen && (
                <button type="button" className="thread__menu-item" onClick={onReport} disabled={reported}>
                  {reported ? 'Reportado' : 'Reportar comentario'}
                </button>
              )}
            </span>
          )}
        </div>
      </div>
    </article>
  )
}

/** Hilo del artículo. Hoy: comentarios de muestra; luego, la API de Bravo por `slug`. */
function useThread(_slug: string): { total: number; comments: ThreadComment[] } {
  return useMemo(() => demoThread(), [])
}

/* ------------------------------------------------------------------ íconos */
/* Trazos tomados del XD (Trazado 58486 y 58487), pintados con currentColor. */

const Thumb = () => (
  <svg width="22" height="22" viewBox="0 0 24.114 23.812" fill="none" aria-hidden="true">
    <path
      d="M713,736h5v13h-5Zm5,1,5-8c1-2,4-1,4,2v6h6c2,0,3,2,2,4l-2,7c0,1-2,2-4,2H718"
      transform="translate(-712.15 -727.039)"
      stroke="currentColor"
      strokeLinecap="round"
      strokeLinejoin="round"
      strokeWidth="1.7"
    />
  </svg>
)

const Bubble = () => (
  <svg width="22" height="20" viewBox="0 0 23.877 22.041" aria-hidden="true">
    <path
      d="M46.04,48h-20.2A1.837,1.837,0,0,0,24,49.837V68.2a1.818,1.818,0,0,0,1.062,1.665,1.842,1.842,0,0,0,.775.172,1.824,1.824,0,0,0,1.177-.434l.01-.008,3.749-3.231H46.04a1.837,1.837,0,0,0,1.837-1.837V49.837A1.837,1.837,0,0,0,46.04,48Zm-20.2,20.2Zm20.2-3.673H30.428a.918.918,0,0,0-.6.224L25.836,68.2V49.837h20.2Z"
      transform="translate(-24 -48)"
      fill="currentColor"
    />
  </svg>
)

const Bookmark = () => (
  <svg width="18" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M6 3h12a1 1 0 0 1 1 1v17l-7-4.5L5 21V4a1 1 0 0 1 1-1Z" />
    <path d="m9 10 2.2 2.2L15.5 8" />
  </svg>
)

const Shield = () => (
  <svg width="15" height="15" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M12 3 5 6v5c0 4.5 3 8 7 9.5 4-1.5 7-5 7-9.5V6l-7-3Z" />
    <path d="m9 12 2.2 2.2L15.5 10" />
  </svg>
)

const Arrow = () => (
  <svg width="20" height="14" viewBox="0 0 20 14" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="M1 7h17M12 1l6 6-6 6" />
  </svg>
)

const Chevron = () => (
  <svg width="12" height="8" viewBox="0 0 12 8" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
    <path d="m1 1 5 5 5-5" />
  </svg>
)

const Dots = () => (
  <svg width="20" height="6" viewBox="0 0 20 6" fill="currentColor" aria-hidden="true">
    <circle cx="3" cy="3" r="1.6" />
    <circle cx="10" cy="3" r="1.6" />
    <circle cx="17" cy="3" r="1.6" />
  </svg>
)
