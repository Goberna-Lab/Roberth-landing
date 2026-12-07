import { useCallback, useEffect, useState } from 'react'

/**
 * Cuándo se muestra la tarjeta flotante de suscripción.
 *
 * Aparece cuando el lector llega a la marca que deja `<SubscribeMark />` (la mitad del
 * artículo, o la sección del blog en la portada). Una sola vez: desde que se muestra no
 * vuelve en 30 días, la cierre o no, en ese artículo ni en otro; y si se suscribe, no
 * vuelve más. Se retira sola cuando el formulario del final del artículo entra en
 * pantalla: no se pide lo mismo dos veces.
 *
 * Se mide con IntersectionObserver y no con cuentas de scroll: el escritorio escala el
 * lienzo con `zoom` y las medidas de un elemento escalado no son comparables entre
 * navegadores.
 */
const CLAVE = 'roberth:suscripcion'
const AVISO = 'roberth:suscrito'
const DIAS_SIN_INSISTIR = 30

function leer(): string | null {
  try {
    return localStorage.getItem(CLAVE)
  } catch {
    return null
  }
}

function guardar(valor: string) {
  try {
    localStorage.setItem(CLAVE, valor)
  } catch {
    // Sin almacenamiento (modo privado) no hay recuerdo: no es motivo para romper la página.
  }
}

function yaNoToca(): boolean {
  const v = leer()
  if (!v) return false
  if (v === 'suscrito') return true
  const vistaEn = Number(v.split(':')[1])
  return Number.isFinite(vistaEn) && Date.now() - vistaEn < DIAS_SIN_INSISTIR * 86_400_000
}

/** Lo llama cualquier formulario de suscripción al terminar bien: la tarjeta no vuelve. */
export function recordarSuscripcion() {
  guardar('suscrito')
  window.dispatchEvent(new Event(AVISO))
}

export function useSubscribePrompt() {
  const [visible, setVisible] = useState(false)
  // Se está suscribiendo en la propia tarjeta: se queda a la vista para confirmar.
  const [confirmando, setConfirmando] = useState(false)

  useEffect(() => {
    if (yaNoToca() || !('IntersectionObserver' in window)) return
    const marca = document.querySelector('[data-subscribe-mark]')
    if (!marca) return
    const formulario = document.querySelector('.subscribe')

    // La marca tiene que subir hasta el 60 % del alto de la pantalla: ahí ya se está leyendo.
    const alLlegar = new IntersectionObserver(
      ([e]) => {
        if (!e.isIntersecting) return
        setVisible(true)
        guardar(`vista:${Date.now()}`)
        alLlegar.disconnect()
      },
      { rootMargin: '0px 0px -40% 0px' },
    )
    alLlegar.observe(marca)

    const alVerElFormulario = new IntersectionObserver(([e]) => {
      if (!e.isIntersecting) return
      setVisible(false)
      alLlegar.disconnect()
      alVerElFormulario.disconnect()
    })
    if (formulario) alVerElFormulario.observe(formulario)

    return () => {
      alLlegar.disconnect()
      alVerElFormulario.disconnect()
    }
  }, [])

  // Suscripción hecha en otro formulario de la página: la tarjeta sobra.
  useEffect(() => {
    if (confirmando) return
    const ocultar = () => setVisible(false)
    window.addEventListener(AVISO, ocultar)
    return () => window.removeEventListener(AVISO, ocultar)
  }, [confirmando])

  const cerrar = useCallback(() => setVisible(false), [])
  const confirmar = useCallback(() => setConfirmando(true), [])

  return { visible, cerrar, confirmar }
}
