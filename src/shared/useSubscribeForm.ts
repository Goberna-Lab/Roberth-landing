import { useState } from 'react'
import type { Article } from '../blog.ts'
import { subscribeToBlog } from '../bravo.ts'
import { SERVICES_CONFIG } from '../config.ts'
import { track } from '../analytics.ts'
import { recordarSuscripcion } from './useSubscribePrompt.ts'

export type SubscribeStatus = 'idle' | 'sending' | 'sent' | 'error'

/**
 * El envío de la suscripción, igual para el formulario del artículo y la tarjeta flotante.
 * El formulario trae los campos `correo`, `nombre` (opcional), `acepto` (obligatorio, lo
 * valida el navegador) y `web` (campo trampa). `lugar` dice desde dónde se suscribió.
 */
export function useSubscribeForm(lugar: string, article?: Article) {
  const [status, setStatus] = useState<SubscribeStatus>('idle')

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
      recordarSuscripcion()
      track('blog_subscribed', { place: lugar, article: article?.slug })
    }
    setStatus(ok ? 'sent' : 'error')
  }

  return { status, submit }
}
