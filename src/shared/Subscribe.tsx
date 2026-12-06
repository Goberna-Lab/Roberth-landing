import { useState } from 'react'
import type { Article } from '../blog.ts'
import { subscribeToBlog } from '../bravo.ts'
import { SERVICES_CONFIG } from '../config.ts'
import { track } from '../analytics.ts'
import './subscribe.css'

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
 * Suscripción al blog. El correo queda en el panel de Bravo como un lead con
 * `origen: 'Suscripción al blog'` y `acepta_contenido: 'si'`; desde ahí se arma la
 * lista a la que se le envía cada artículo nuevo. La casilla es obligatoria: sin un
 * sí explícito no se guarda nada.
 *
 * Tres presentaciones, por clase: al final del artículo (sin clase), la banda de la
 * portada en escritorio (`subscribe--band`) y mobile (`subscribe--mobile`).
 */
export function Subscribe({ article, className = '' }: { article?: Article; className?: string }) {
  const [status, setStatus] = useState<Status>('idle')
  const lugar = article ? 'articulo' : 'portada'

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
    const ok = await subscribeToBlog({
      email: field('correo'),
      name: field('nombre'),
      articulo: article?.title.filter(Boolean).join(' '),
      articulo_url: article ? `${SERVICES_CONFIG.siteUrl}blog/${article.slug}/` : undefined,
    })
    if (ok) {
      form.reset()
      track('blog_subscribed', { place: lugar, article: article?.slug })
    }
    setStatus(ok ? 'sent' : 'error')
  }

  return (
    <section className={`subscribe ${className}`} aria-labelledby={`subscribe-title-${lugar}`}>
      <div className="subscribe__head">
        <p className="subscribe__label">SUSCRIPCIÓN</p>
        <h2 id={`subscribe-title-${lugar}`} className="subscribe__title">
          Recibe cada artículo en tu correo
        </h2>
        <p className="subscribe__intro">Cuando R.J. Bazan publique un artículo nuevo, te llega por correo.</p>
      </div>
      {status === 'sent' ? (
        <div className="subscribe__thanks" role="status">
          <span className="subscribe__check">
            <CheckIcon />
          </span>
          <div>
            <p className="subscribe__thanks-title">¡Listo! Ya estás en la lista.</p>
            <p className="subscribe__thanks-text">El próximo artículo te llegará a tu correo.</p>
          </div>
        </div>
      ) : (
        <form className="subscribe__form" onSubmit={submit}>
          <label className="subscribe__field">
            <span>Correo electrónico</span>
            <input name="correo" type="email" autoComplete="email" required maxLength={160} placeholder="tu@correo.com" />
          </label>
          <label className="subscribe__field">
            <span>Nombre (opcional)</span>
            <input name="nombre" type="text" autoComplete="name" maxLength={120} placeholder="Tu nombre" />
          </label>
          <button type="submit" className="subscribe__submit" disabled={status === 'sending'}>
            {status === 'sending' ? 'ENVIANDO…' : 'SUSCRIBIRME'}
          </button>
          <label className="subscribe__trap" aria-hidden="true">
            Web <input name="web" type="text" tabIndex={-1} autoComplete="off" />
          </label>
          <label className="subscribe__consent">
            <input name="acepto" type="checkbox" required />
            <span>Acepto recibir por correo los artículos de Roberth Estratega.</span>
          </label>
          {status === 'error' && (
            <p className="subscribe__error" role="alert">
              No pudimos registrar tu correo. Revisa tu conexión e inténtalo de nuevo.
            </p>
          )}
          <p className="subscribe__note">
            <LockIcon />
            Solo usaremos tu correo para enviarte los artículos. Puedes darte de baja cuando quieras.
          </p>
        </form>
      )}
    </section>
  )
}
