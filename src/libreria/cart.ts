import { useSyncExternalStore } from 'react'
import { findBook, money, whatsapp, type Book } from './data.ts'

/**
 * Bolsa de compras de la librería. Vive en localStorage para sobrevivir a la
 * navegación entre la tienda y las fichas. Solo libros físicos con precio: los
 * audiolibros y e-books se compran en sus plataformas.
 */
export type CartLine = { slug: string; qty: number }

const KEY = 'goberna-libreria-bolsa'
const listeners = new Set<() => void>()

function read(): CartLine[] {
  try {
    const raw = JSON.parse(localStorage.getItem(KEY) ?? '[]')
    return Array.isArray(raw) ? raw.filter((l) => findBook(l?.slug) && l.qty > 0) : []
  } catch {
    return []
  }
}

let lines: CartLine[] = read()
let open = false

function emit() {
  localStorage.setItem(KEY, JSON.stringify(lines))
  listeners.forEach((l) => l())
}

export const cart = {
  add(slug: string, qty = 1) {
    const cur = lines.find((l) => l.slug === slug)
    lines = cur ? lines.map((l) => (l.slug === slug ? { ...l, qty: l.qty + qty } : l)) : [...lines, { slug, qty }]
    open = true
    emit()
  },
  setQty(slug: string, qty: number) {
    lines = qty <= 0 ? lines.filter((l) => l.slug !== slug) : lines.map((l) => (l.slug === slug ? { ...l, qty } : l))
    emit()
  },
  remove(slug: string) {
    lines = lines.filter((l) => l.slug !== slug)
    emit()
  },
  toggle(value?: boolean) {
    open = value ?? !open
    emit()
  },
}

window.addEventListener('storage', (e) => {
  if (e.key === KEY) {
    lines = read()
    listeners.forEach((l) => l())
  }
})

const subscribe = (l: () => void) => {
  listeners.add(l)
  return () => listeners.delete(l)
}

export const useCart = () => useSyncExternalStore(subscribe, () => lines)
export const useCartOpen = () => useSyncExternalStore(subscribe, () => open)

export const lineBook = (l: CartLine) => findBook(l.slug) as Book
export const cartCount = (ls: CartLine[]) => ls.reduce((n, l) => n + l.qty, 0)
export const cartSubtotal = (ls: CartLine[]) => ls.reduce((n, l) => n + (lineBook(l).price ?? 0) * l.qty, 0)
/** Subtotal para mostrar: los libros sin precio (p. ej. PSYOPS II) quedan «por confirmar». */
export const subtotalLabel = (ls: CartLine[]) => {
  const pending = ls.some((l) => lineBook(l).price === null)
  if (pending && ls.every((l) => lineBook(l).price === null)) return 'Por confirmar'
  return money(cartSubtotal(ls)) + (pending ? ' + por confirmar' : '')
}

/** El pago se coordina por WhatsApp: el mensaje lleva el pedido completo. */
export function checkoutHref(ls: CartLine[], promo = '') {
  const items = ls.map((l) => {
    const p = lineBook(l).price
    return `• ${l.qty} × ${lineBook(l).title} (libro físico) — ${p === null ? 'precio por confirmar' : money(p * l.qty)}`
  })
  const text = [
    'Hola, quiero hacer este pedido en Goberna Editorial:',
    ...items,
    `Subtotal: ${subtotalLabel(ls)}`,
    promo ? `Código promocional: ${promo}` : '',
    '¿Me confirman el costo de envío y la forma de pago?',
  ]
    .filter(Boolean)
    .join('\n')
  return whatsapp(text)
}

/** Libros guardados (corazón). */
const SAVED_KEY = 'goberna-libreria-guardados'
let saved: string[] = (() => {
  try {
    return JSON.parse(localStorage.getItem(SAVED_KEY) ?? '[]')
  } catch {
    return []
  }
})()
const savedListeners = new Set<() => void>()
export const toggleSaved = (slug: string) => {
  saved = saved.includes(slug) ? saved.filter((s) => s !== slug) : [...saved, slug]
  localStorage.setItem(SAVED_KEY, JSON.stringify(saved))
  savedListeners.forEach((l) => l())
}
export const useSaved = () =>
  useSyncExternalStore(
    (l) => {
      savedListeners.add(l)
      return () => savedListeners.delete(l)
    },
    () => saved,
  )
