import { useSubscribeForm } from './useSubscribeForm.ts'
import './newsletter-band.css'

const MailIcon = () => (
  <svg className="nlb__mail" width="20" height="16" viewBox="0 0 20 16" fill="none" stroke="currentColor" strokeWidth="1.7" aria-hidden="true">
    <rect x="1" y="1" width="18" height="14" rx="2" />
    <path d="M1.8 3.2L10 9.6l8.2-6.4" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const CheckIcon = () => (
  <svg width="22" height="22" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.4" aria-hidden="true">
    <path d="M5 12.5l4.5 4.5L19 7.5" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/**
 * Franja «Newsletter» de la portada (XD, pantalla 1: Y9150, 1920×276, entre Conversemos y el
 * footer). Mismo envío que el formulario de los artículos (useSubscribeForm → lead de Bravo
 * con origen «Suscripción al blog»); conserva la casilla de aceptación obligatoria en el
 * hueco de la primera nota del XD.
 */
export function NewsletterBand() {
  const { status, submit } = useSubscribeForm('portada-franja')

  return (
    <section className="nlb" aria-labelledby="nlb-title">
      <div className="nlb__inner">
        <span className="nlb__dash" aria-hidden="true" />
        <p className="nlb__eyebrow">NEWSLETTER</p>
        <h2 id="nlb-title" className="nlb__title">
          Una mirada estratégica
          <br />a tu bandeja de entrada.
        </h2>
        <p className="nlb__text">
          Recibe nuevos artículos, reflexiones y análisis
          <br />
          sobre poder, estrategia y política.
        </p>

        {status === 'sent' ? (
          <div className="nlb__thanks" role="status">
            <span className="nlb__check">
              <CheckIcon />
            </span>
            <div>
              <p className="nlb__thanks-title">¡Listo! Ya estás en la lista.</p>
              <p className="nlb__thanks-text">El próximo artículo te llegará a tu correo.</p>
            </div>
          </div>
        ) : (
          <form className="nlb__form" onSubmit={submit}>
            <label className="nlb__label" htmlFor="nlb-correo">
              Correo electrónico
            </label>
            <div className="nlb__field">
              <MailIcon />
              <input id="nlb-correo" name="correo" type="email" autoComplete="email" required maxLength={160} placeholder="Tu correo electrónico" />
            </div>
            <button type="submit" className="nlb__submit" disabled={status === 'sending'}>
              {status === 'sending' ? 'Enviando…' : 'Suscribirme'}
            </button>
            <label className="nlb__trap" aria-hidden="true">
              Web <input name="web" type="text" tabIndex={-1} autoComplete="off" />
            </label>
            <label className="nlb__consent">
              <input name="acepto" type="checkbox" required />
              <span>Acepto recibir por correo los artículos de Roberth Estratega.</span>
            </label>
            {status === 'error' ? (
              <p className="nlb__note nlb__note--error" role="alert">
                No pudimos registrar tu correo. Inténtalo de nuevo.
              </p>
            ) : (
              <p className="nlb__note">Puedes cancelar tu suscripción cuando quieras.</p>
            )}
          </form>
        )}
      </div>
    </section>
  )
}
