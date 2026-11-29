import { useEffect, useState } from 'react'
import type { Article } from '../blog.ts'
import { sendComment } from '../bravo.ts'
import { SERVICES_CONFIG } from '../config.ts'
import { track } from '../analytics.ts'
import './comments.css'

type DisqusPage = { page: { url: string; identifier: string; title: string }; language: string; callbacks?: Record<string, Array<() => void>> }

declare global {
  interface Window {
    disqus_config?: (this: DisqusPage) => void
    DISQUS?: { reset: (opts: { reload: boolean; config: (this: DisqusPage) => void }) => void }
  }
}

const SHORTNAME = SERVICES_CONFIG.disqusShortname
const SCRIPT_ID = 'disqus-embed'

/**
 * Comentarios del artículo con Disqus: se puede comentar como invitado (nombre
 * y correo, sin crear cuenta) o con Google/Facebook/X. Se moderan desde
 * disqus.com/admin. Un solo hilo por artículo (identificador = slug).
 */
export function Comments({ article, className = '' }: { article: Article; className?: string }) {
  useEffect(() => {
    if (!SHORTNAME) return
    const config = function (this: DisqusPage) {
      // URL limpia del artículo (la que se comparte); el hilo lo fija el identificador.
      this.page.url = `${SERVICES_CONFIG.siteUrl}blog/${article.slug}/`
      this.page.identifier = `blog/${article.slug}`
      this.page.title = article.title.filter(Boolean).join(' ')
      this.language = 'es'
      this.callbacks = this.callbacks || {}
      this.callbacks.onNewComment = [() => track('comment_posted', { article: article.slug })]
    }

    if (window.DISQUS) {
      window.DISQUS.reset({ reload: true, config })
      return
    }
    // Mientras embed.js carga, basta con actualizar la config que leerá al arrancar.
    window.disqus_config = config
    if (document.getElementById(SCRIPT_ID)) return
    const s = document.createElement('script')
    s.id = SCRIPT_ID
    s.src = `https://${SHORTNAME}.disqus.com/embed.js`
    s.async = true
    s.setAttribute('data-timestamp', String(Date.now()))
    document.body.appendChild(s)
  }, [article])

  return (
    <section className={`comments ${className}`} aria-labelledby="comments-title">
      <p className="comments__label">CONVERSACIÓN</p>
      <h2 id="comments-title" className="comments__title">
        Comentarios
      </h2>
      <p className="comments__intro">
        {SHORTNAME
          ? '¿Qué opinas de este artículo? Comparte tu punto de vista.'
          : '¿Qué opinas de este artículo? Comparte tu punto de vista, una pregunta o tu experiencia con R.J. Bazan.'}
      </p>
      {SHORTNAME ? <div id="disqus_thread" /> : <CommentForm article={article} />}
    </section>
  )
}

type Status = 'idle' | 'sending' | 'sent' | 'error'

const LockIcon = () => (
  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <rect x="4.5" y="10.5" width="15" height="10" rx="2" />
    <path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" />
  </svg>
)

const CheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Sin Disqus configurado: el comentario llega al panel de Bravo de Roberto (como
 * los pedidos de cotización), marcado con el artículo. No se publica en la página.
 */
function CommentForm({ article }: { article: Article }) {
  const [status, setStatus] = useState<Status>('idle')

  const submit = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget
    const data = new FormData(form)
    const field = (name: string) => String(data.get(name) ?? '').trim()
    // Campo trampa: invisible para personas; si viene lleno es un bot.
    if (field('web')) {
      setStatus('sent')
      return
    }
    setStatus('sending')
    const ok = await sendComment({
      name: field('nombre'),
      email: field('correo'),
      message: field('comentario'),
      origen: 'Comentario del blog',
      articulo: article.title.filter(Boolean).join(' '),
      articulo_url: `${SERVICES_CONFIG.siteUrl}blog/${article.slug}/`,
    })
    if (ok) {
      form.reset()
      track('comment_posted', { article: article.slug })
    }
    setStatus(ok ? 'sent' : 'error')
  }

  if (status === 'sent') {
    return (
      <div className="comments__card comments__thanks" role="status">
        <span className="comments__check">
          <CheckIcon />
        </span>
        <div>
          <p className="comments__thanks-title">¡Gracias por tu comentario!</p>
          <p className="comments__thanks-text">Lo recibimos correctamente. R.J. Bazan lee personalmente cada mensaje.</p>
          <button type="button" className="comments__again" onClick={() => setStatus('idle')}>
            Escribir otro comentario
          </button>
        </div>
      </div>
    )
  }

  return (
    <form className="comments__card comments__form" onSubmit={submit}>
      <label className="comments__field comments__field--wide">
        <span>Tu comentario</span>
        <textarea
          name="comentario"
          rows={5}
          required
          minLength={3}
          maxLength={3000}
          placeholder="Escribe aquí tu opinión, una pregunta o tu experiencia…"
        />
      </label>
      <label className="comments__field">
        <span>Nombre</span>
        <input name="nombre" type="text" autoComplete="name" required maxLength={120} placeholder="Tu nombre" />
      </label>
      <label className="comments__field">
        <span>Correo electrónico</span>
        <input name="correo" type="email" autoComplete="email" required maxLength={160} placeholder="tu@correo.com" />
      </label>
      <label className="comments__trap" aria-hidden="true">
        Web <input name="web" type="text" tabIndex={-1} autoComplete="off" />
      </label>
      {status === 'error' && (
        <p className="comments__error" role="alert">
          No pudimos enviar tu comentario. Revisa tu conexión e inténtalo de nuevo.
        </p>
      )}
      <div className="comments__foot">
        <p className="comments__note">
          <LockIcon />
          Tu correo no se publicará ni se compartirá.
        </p>
        <button type="submit" className="comments__submit" disabled={status === 'sending'}>
          {status === 'sending' ? 'ENVIANDO…' : 'ENVIAR COMENTARIO'}
        </button>
      </div>
    </form>
  )
}
