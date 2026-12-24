import { useEffect, useState, type AnchorHTMLAttributes } from 'react'
import { AUDIO_HREF, AUTHOR, COURSE, FOOTER, LIBRERIA_BASE, NAV, bookHref, img, money } from './data.ts'
import { cart, cartCount, checkoutHref, lineBook, subtotalLabel, useCart, useCartOpen } from './cart.ts'
import { Bag, Briefcase, Cap, Close, Headphones, HotmartMark, People, Search } from './icons.tsx'

/* ---------- Navegación interna (SPA) ---------- */

export function navigate(href: string) {
  history.pushState(null, '', href)
  window.dispatchEvent(new PopStateEvent('popstate'))
}

/** Enlace que navega sin recargar cuando apunta dentro de la librería. */
export function Link({ href = '', onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement>) {
  const internal = href.startsWith(LIBRERIA_BASE) && !href.includes('#')
  return (
    <a
      href={href}
      onClick={(e) => {
        onClick?.(e)
        if (!internal || e.defaultPrevented || e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return
        e.preventDefault()
        navigate(href)
      }}
      {...(/^https?:/.test(href) ? { target: '_blank', rel: 'noopener noreferrer' } : {})}
      {...rest}
    />
  )
}

/* ---------- Cabecera ---------- */

export function Logo({ light }: { light?: boolean }) {
  if (light) return <img src={img('logo-editorial-blanco')} alt="Goberna Editorial" width={250} height={58} className="lb-logo--light" />
  return (
    <span className="lb-logo">
      <img src={img('emblema')} alt="" width={47} height={47} />
      <i aria-hidden="true" />
      <span>EDITORIAL</span>
    </span>
  )
}

export function Header() {
  const lines = useCart()
  const [bar, setBar] = useState(() => sessionStorage.getItem('lb-bar') !== '0')
  const [menu, setMenu] = useState(false)
  const count = cartCount(lines)

  return (
    <>
      {bar && (
        <div className="lb-topbar">
          {/* En celular: versión corta en una línea, con los audífonos y «Explorar» destacado. */}
          <Link href={AUDIO_HREF} className="lb-topbar__link">
            <Headphones size={15} className="lb-topbar__icon" />
            <span className="lb-topbar__long">Descubre nuestros audiolibros gratuitos ·</span>
            <span className="lb-topbar__short">Audiolibros gratuitos</span>
            <span className="lb-topbar__cta">Explorar →</span>
          </Link>
          <button
            type="button"
            aria-label="Cerrar aviso"
            onClick={() => {
              sessionStorage.setItem('lb-bar', '0')
              setBar(false)
            }}
          >
            <Close size={14} />
          </button>
        </div>
      )}
      <header className="lb-header">
        <div className="lb-wrap lb-header__in">
          <Link href={LIBRERIA_BASE} aria-label="Goberna Editorial, inicio de la librería">
            <Logo />
          </Link>
          <nav className={`lb-nav${menu ? ' is-open' : ''}`} aria-label="Principal">
            {NAV.map((n) => (
              <Link key={n.label} href={n.href} className={n.active ? 'is-active' : undefined} aria-current={n.active ? 'page' : undefined}>
                {n.label}
              </Link>
            ))}
          </nav>
          <div className="lb-header__tools">
            <Link href={`${LIBRERIA_BASE}#libros`} className="lb-iconbtn" aria-label="Buscar libros" onClick={() => setTimeout(() => document.getElementById('lb-search')?.focus(), 400)}>
              <Search size={22} />
            </Link>
            <button type="button" className="lb-bagbtn" onClick={() => cart.toggle(true)}>
              <Bag />
              <span>Bolsa ({count})</span>
            </button>
            <button type="button" className="lb-burger" aria-label="Menú" aria-expanded={menu} onClick={() => setMenu(!menu)}>
              <span />
              <span />
              <span />
            </button>
          </div>
        </div>
      </header>
      <CartDrawer />
    </>
  )
}

/* ---------- Bolsa ---------- */

function CartDrawer() {
  const lines = useCart()
  const open = useCartOpen()
  const [promo, setPromo] = useState('')
  const [applied, setApplied] = useState('')

  useEffect(() => {
    if (!open) return
    // Como en el XD, la bolsa se abre bajo la cabecera, que queda visible.
    const head = document.querySelector('.lb-header')?.getBoundingClientRect().bottom ?? 0
    const zoom = parseFloat(getComputedStyle(document.documentElement).getPropertyValue('--lb-zoom')) || 1
    document.documentElement.style.setProperty('--lb-drawer-top', `${Math.max(0, head) / zoom}px`)
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && cart.toggle(false)
    document.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      document.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [open])

  return (
    <div className={`lb-drawer${open ? ' is-open' : ''}`} aria-hidden={!open}>
      <div className="lb-drawer__scrim" onClick={() => cart.toggle(false)} />
      <aside className="lb-drawer__panel" role="dialog" aria-modal="true" aria-label="Tu bolsa">
        <div className="lb-drawer__head">
          <h2>Tu bolsa ({cartCount(lines)})</h2>
          <button type="button" aria-label="Cerrar bolsa" onClick={() => cart.toggle(false)}>
            <Close />
          </button>
        </div>

        {lines.length === 0 ? (
          <p className="lb-drawer__empty">Tu bolsa está vacía. Explora el catálogo y añade tus libros.</p>
        ) : (
          <ul className="lb-drawer__list">
            {lines.map((l) => {
              const b = lineBook(l)
              return (
                <li key={l.slug}>
                  <img src={b.card} alt="" width={48} height={64} />
                  <div>
                    <Link href={bookHref(b.slug)} onClick={() => cart.toggle(false)} className="lb-drawer__title">
                      {b.shortTitle ?? b.title}
                    </Link>
                    <p>Libro físico · {b.price === null ? 'Precio por confirmar' : money(b.price)}</p>
                    <div className="lb-drawer__qty">
                      <button type="button" aria-label="Quitar uno" onClick={() => cart.setQty(l.slug, l.qty - 1)}>−</button>
                      <span>{l.qty}</span>
                      <button type="button" aria-label="Añadir uno" onClick={() => cart.setQty(l.slug, l.qty + 1)}>+</button>
                      <button type="button" className="lb-drawer__remove" onClick={() => cart.remove(l.slug)}>Quitar</button>
                    </div>
                  </div>
                </li>
              )
            })}
          </ul>
        )}

        <div className="lb-drawer__upsell">
          <strong>¿Quieres una colección?</strong>
          <Link href={`${LIBRERIA_BASE}coleccion/`} onClick={() => cart.toggle(false)}>
            Explora selecciones editoriales →
          </Link>
        </div>

        <form
          className="lb-drawer__promo"
          onSubmit={(e) => {
            e.preventDefault()
            setApplied(promo.trim())
          }}
        >
          <input value={promo} onChange={(e) => setPromo(e.target.value)} placeholder="Código promocional" aria-label="Código promocional" />
          <button type="submit">Aplicar</button>
        </form>
        {applied && <p className="lb-drawer__note">Código «{applied}» se validará al confirmar tu pedido.</p>}

        <dl className="lb-drawer__totals">
          <div>
            <dt>Subtotal</dt>
            <dd>{subtotalLabel(lines)}</dd>
          </div>
          <div className="is-muted">
            <dt>Envío</dt>
            <dd>Por calcular</dd>
          </div>
        </dl>
        <p className="lb-drawer__note">Importes referenciales; valida antes de pagar.</p>

        <a
          className={`lb-btn lb-btn--green lb-btn--block${lines.length ? '' : ' is-disabled'}`}
          href={lines.length ? checkoutHref(lines, applied) : undefined}
          target="_blank"
          rel="noopener noreferrer"
          aria-disabled={!lines.length}
        >
          Continuar al pago
        </a>
        <button type="button" className="lb-btn lb-btn--outline lb-btn--block" onClick={() => cart.toggle(false)}>
          Seguir explorando
        </button>
      </aside>
    </div>
  )
}

/* ---------- Bandas compartidas ---------- */

const POINT_ICON = { briefcase: Briefcase, people: People, cap: Cap }

export function AuthorBand() {
  return (
    <section className="lb-author" aria-labelledby="lb-author-title">
      <div className="lb-wrap lb-author__in">
        <img src={AUTHOR.photo} alt="R.J. Bazan sentado en su escritorio frente a una biblioteca" width={444} height={603} loading="lazy" />
        <div>
          <p className="lb-eyebrow lb-eyebrow--gold">Detrás del conocimiento</p>
          <h2 id="lb-author-title">{AUTHOR.name}</h2>
          <p className="lb-author__role">{AUTHOR.role}</p>
          <p className="lb-author__bio">{AUTHOR.bio}</p>
          <ul>
            {AUTHOR.points.map((p) => {
              const Icon = POINT_ICON[p.icon]
              return (
                <li key={p.title}>
                  <Icon size={30} />
                  <div>
                    <h3>{p.title}</h3>
                    <p>{p.text}</p>
                  </div>
                </li>
              )
            })}
          </ul>
          <a href={AUTHOR.href} className="lb-author__link">
            Conoce su trayectoria <span aria-hidden="true">→</span>
          </a>
        </div>
      </div>
    </section>
  )
}

export function CourseBand() {
  return (
    <section className="lb-wrap">
      <div className="lb-course">
        <div>
          <p className="lb-eyebrow lb-eyebrow--gold">{COURSE.eyebrow}</p>
          <h2>{COURSE.title}</h2>
          <p>{COURSE.text}</p>
          <div className="lb-course__actions">
            <Link href={COURSE.href} className="lb-btn lb-btn--gold">
              {COURSE.cta} →
            </Link>
            <Link href={COURSE.buy} className="lb-btn lb-btn--hotmart" aria-label="Comprar en Hotmart">
              <HotmartMark size={26} /> Comprar →
            </Link>
          </div>
        </div>
        <img src={COURSE.image} alt="Laptop con el Curso Internacional del Consultor Político" width={359} height={238} loading="lazy" />
      </div>
    </section>
  )
}

export function Footer() {
  return (
    <footer className="lb-footer">
      <div className="lb-wrap">
        <div className="lb-footer__top">
          <div>
            <Logo light />
            <p>Publicaciones y formación especializada.</p>
          </div>
          {FOOTER.map((col) => (
            <nav key={col.title} aria-label={col.title}>
              <h2>{col.title}</h2>
              {col.links.map((l) => (
                <Link key={l.label} href={l.href}>
                  {l.label}
                </Link>
              ))}
            </nav>
          ))}
        </div>
        <p className="lb-footer__copy">© Goberna Editorial</p>
      </div>
    </footer>
  )
}
