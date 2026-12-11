import { useEffect, useState } from 'react'
import { BOOKS, LIBRERIA_BASE, findBook, img, money, priceLabel, whatsapp } from './data.ts'
import { cart } from './cart.ts'
import { CourseBand, Link } from './Layout.tsx'
import { Check, Close } from './icons.tsx'

const SIZES = [1, 2, 3, 4, 5, 0] as const // 0 = todos
const buyable = BOOKS.filter((b) => b.price !== null)

export default function Coleccion() {
  const [size, setSize] = useState<number>(2)
  const [picked, setPicked] = useState<string[]>(['manual-de-inteligencia-y-contrainteligencia', 'lawfare-guerra-juridica-en-la-politica'])
  const [box, setBox] = useState(false)
  const target = size === 0 ? buyable.length : size

  useEffect(() => {
    document.title = 'Construye tu biblioteca estratégica | Goberna Editorial'
  }, [])

  const chooseSize = (n: number) => {
    setSize(n)
    if (n === 0) setPicked(buyable.map((b) => b.slug))
    else setPicked((p) => p.slice(0, n))
  }

  const toggle = (slug: string) => {
    if (!findBook(slug)?.price) return
    setPicked((p) => {
      if (p.includes(slug)) return p.filter((s) => s !== slug)
      if (p.length >= target) return [...p.slice(1), slug]
      return [...p, slug]
    })
  }

  const books = picked.map((s) => findBook(s)!)
  const subtotal = books.reduce((n, b) => n + (b.price ?? 0), 0)
  const complete = picked.length === target

  const review = () => {
    picked.forEach((s) => cart.add(s))
    if (box) window.open(whatsapp(`Hola, armé mi colección (${books.map((b) => b.title).join(', ')}) y quiero consultar la disponibilidad de la caja especial Goberna.`), '_blank', 'noopener')
  }

  return (
    <>
      <nav className="lb-wrap lb-crumbs" aria-label="Ruta">
        <a href="/">Inicio</a>
        <span>/</span>
        <Link href={LIBRERIA_BASE}>Editorial</Link>
        <span>/</span>
        <span aria-current="page">Personaliza tu colección</span>
      </nav>
      <section className="lb-builder-band">
        <div className="lb-wrap">
          <p className="lb-eyebrow lb-eyebrow--gold">Tu colección, a tu manera</p>
          <h1 className="lb-h2">Construye tu biblioteca estratégica</h1>
          <p className="lb-lead">Elige la cantidad de libros y personaliza tu colección.</p>

          <p className="lb-builder__q">¿Cuántos libros deseas adquirir?</p>
          <div className="lb-tabs" role="tablist">
            {SIZES.map((n) => (
              <button key={n} type="button" role="tab" aria-selected={size === n} className={size === n ? 'is-active' : undefined} onClick={() => chooseSize(n)}>
                {n === 0 ? 'Todos los libros' : `${n} libro${n > 1 ? 's' : ''}`}
              </button>
            ))}
          </div>

          <div className="lb-builder">
            <div className="lb-builder__grid">
              {BOOKS.map((b) => {
                const on = picked.includes(b.slug)
                const disabled = b.price === null
                return (
                  <button key={b.slug} type="button" className={`lb-pick${on ? ' is-on' : ''}`} aria-pressed={on} disabled={disabled} onClick={() => toggle(b.slug)}>
                    <span className="lb-pick__check">{on && <Check />}</span>
                    <span className="lb-pick__cover">
                      <img src={b.card} alt="" loading="lazy" />
                    </span>
                    <small>{b.category}</small>
                    <strong>{b.shortTitle ?? b.title}</strong>
                    <span className="lb-pick__price">{priceLabel(b)}</span>
                  </button>
                )
              })}
            </div>

            <aside className="lb-summary" aria-live="polite">
              <h2>Tu selección</h2>
              <p>
                {picked.length} de {target} libro{target > 1 ? 's' : ''} seleccionado{target > 1 ? 's' : ''}
              </p>
              <div className="lb-summary__bar">
                <span style={{ width: `${Math.min(100, (picked.length / target) * 100)}%` }} />
              </div>
              <ul>
                {books.map((b) => (
                  <li key={b.slug}>
                    <span>{b.shortTitle ?? b.title}</span>
                    <button type="button" aria-label={`Quitar ${b.title}`} onClick={() => toggle(b.slug)}>
                      <Close size={14} />
                    </button>
                  </li>
                ))}
              </ul>
              <dl>
                <div>
                  <dt>Subtotal individual</dt>
                  <dd>{money(subtotal)}</dd>
                </div>
                <div className="is-muted">
                  <dt>Beneficio de colección</dt>
                  <dd>Por definir</dd>
                </div>
              </dl>
              <label className="lb-summary__box">
                <img src={img('caja-goberna')} alt="" width={40} height={26} />
                <span>
                  <strong>Caja especial Goberna</strong>
                  <small>Costo adicional · Precio por confirmar</small>
                </span>
                <span className="lb-summary__check">
                  <input type="checkbox" checked={box} onChange={(e) => setBox(e.target.checked)} />
                  Consultar disponibilidad
                </span>
              </label>
              <div className="lb-summary__total">
                <span>Total referencial de libros</span>
                <strong>{money(subtotal)}</strong>
              </div>
              <button type="button" className="lb-btn lb-btn--navy lb-btn--block" disabled={!picked.length} onClick={review}>
                {complete ? 'Revisar mi selección' : `Revisar mi selección (${picked.length}/${target})`}
              </button>
            </aside>
          </div>
        </div>
      </section>
      <CourseBand />
    </>
  )
}
