import { useEffect, useRef, useState, useSyncExternalStore } from 'react'
import type { Article } from '../blog.ts'
import { useSubscribeForm } from './useSubscribeForm.ts'
import { useSubscribePrompt } from './useSubscribePrompt.ts'
import './subscribe-prompt.css'

const CloseIcon = () => (
  <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
    <path d="M6 6l12 12M18 6L6 18" strokeLinecap="round" />
  </svg>
)

const MailIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
    <rect x="3" y="5.5" width="18" height="13" rx="2" />
    <path d="M3.5 7l8.5 6.5L20.5 7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CheckIcon = () => (
  <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Por debajo de este ancho la tarjeta entera no cabe en el margen del artículo. */
const estrecha = typeof window === 'undefined' ? null : window.matchMedia('(max-width: 1279.98px)')

function useEstrecha() {
  return useSyncExternalStore(
    (alCambiar) => {
      estrecha?.addEventListener('change', alCambiar)
      return () => estrecha?.removeEventListener('change', alCambiar)
    },
    () => estrecha?.matches ?? false,
    () => false,
  )
}

/**
 * Marca hasta dónde hay que leer para que aparezca la tarjeta flotante. Va dentro del
 * cuerpo del artículo o de la sección del blog y cubre desde `desde` (% de su alto) hasta
 * el final.
 */
export function SubscribeMark({ desde = 50 }: { desde?: number }) {
  return <span className="subscribe-mark" data-subscribe-mark aria-hidden="true" style={{ top: `${desde}%` }} />
}

/**
 * Tarjeta flotante de suscripción. No es un diálogo: no tapa la página, no roba el foco
 * al aparecer y no atrapa el teclado. Vive fuera de `.page` para no heredar el `zoom` del
 * lienzo (a 1366px el texto quedaría en 10px) y se apila encima del botón de WhatsApp.
 *
 * Donde no cabe en el margen (mobile, escritorios angostos y la portada) entra plegada,
 * como una barra, y se abre al tocarla.
 */
export function SubscribePrompt({ article }: { article?: Article }) {
  const { visible, cerrar, confirmar } = useSubscribePrompt()
  const { status, submit } = useSubscribeForm(article ? 'flotante-articulo' : 'flotante-portada', article)
  const angosta = useEstrecha()
  const [abierta, setAbierta] = useState(false)
  const tarjeta = useRef<HTMLElement>(null)
  const correo = useRef<HTMLInputElement>(null)
  // En la portada no hay margen libre: abierta taparía la tercera tarjeta del blog.
  const plegada = (angosta || !article) && !abierta && status !== 'sent'

  // Quien la abre quiere escribir su correo: el cursor va ahí.
  useEffect(() => {
    if (abierta) correo.current?.focus()
  }, [abierta])

  // Teclado en pantalla: una caja fija abajo queda tapada. Se mide cuánto ocupa y la
  // tarjeta sube esa altura (ver --kb en subscribe-prompt.css).
  useEffect(() => {
    const vv = window.visualViewport
    if (!abierta || !vv) return
    const ajustar = () => {
      const teclado = Math.max(0, window.innerHeight - vv.height - vv.offsetTop)
      tarjeta.current?.style.setProperty('--kb', `${teclado}px`)
    }
    vv.addEventListener('resize', ajustar)
    vv.addEventListener('scroll', ajustar)
    return () => {
      vv.removeEventListener('resize', ajustar)
      vv.removeEventListener('scroll', ajustar)
    }
  }, [abierta])

  if (!visible) return null

  const cerrarBtn = (
    <button type="button" className="subscribe-prompt__close" onClick={cerrar} aria-label="Cerrar invitación">
      <CloseIcon />
    </button>
  )

  if (plegada) {
    return (
      <aside className="subscribe-prompt subscribe-prompt--bar" aria-label="Suscripción al blog">
        <button type="button" className="subscribe-prompt__open" onClick={() => setAbierta(true)} aria-expanded="false">
          <span className="subscribe-prompt__mail">
            <MailIcon />
          </span>
          Recibe cada entrega en tu correo
        </button>
        {cerrarBtn}
      </aside>
    )
  }

  return (
    <aside
      ref={tarjeta}
      className="subscribe-prompt"
      aria-label="Suscripción al blog"
      onKeyDown={(e) => {
        if (e.key === 'Escape') cerrar()
      }}
    >
      <p className="subscribe-prompt__label">MOTIVACIONES</p>
      {status === 'sent' ? (
        <div className="subscribe-prompt__thanks" role="status">
          <span className="subscribe-prompt__check">
            <CheckIcon />
          </span>
          <p className="subscribe-prompt__title">Tu suscripción está lista</p>
          <p className="subscribe-prompt__text">Recibirás la próxima entrega en tu correo.</p>
        </div>
      ) : (
        <>
          <p className="subscribe-prompt__title">Recibe cada entrega nueva en tu correo</p>
          <p className="subscribe-prompt__text">{'Un correo cada vez que R.J.\u00A0Bazan publica.'}</p>
          <form
            className="subscribe-prompt__form"
            onSubmit={(e) => {
              confirmar()
              void submit(e)
            }}
          >
            <label className="subscribe-prompt__field">
              <span>Correo electrónico</span>
              <input
                ref={correo}
                name="correo"
                type="email"
                autoComplete="email"
                required
                maxLength={160}
                placeholder="tu@correo.com"
              />
            </label>
            <label className="subscribe-prompt__trap" aria-hidden="true">
              Web <input name="web" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <label className="subscribe-prompt__consent">
              <input name="acepto" type="checkbox" required />
              <span>Acepto recibir por correo los artículos de Roberth Estratega.</span>
            </label>
            <button type="submit" className="subscribe-prompt__submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'ENVIANDO…' : 'SUSCRIBIRME'}
            </button>
            {status === 'error' && (
              <p className="subscribe-prompt__error" role="alert">
                No pudimos registrar tu correo. Inténtalo de nuevo.
              </p>
            )}
          </form>
        </>
      )}
      {cerrarBtn}
    </aside>
  )
}
