import { AmazonMark } from '../libreria/icons.tsx'
import './amazon-buy.css'

/** Botón amarillo «Comprar en Amazon» con la marca: el mismo de la ficha de la librería. */
export function AmazonBuy({ url, title, className = '' }: { url: string; title: string; className?: string }) {
  return (
    <a
      className={`amazon-buy ${className}`}
      href={url}
      target="_blank"
      rel="noopener noreferrer"
      aria-label={`Comprar ${title} en Amazon (se abre en otra pestaña)`}
    >
      <AmazonMark size={20} />
      <span>Comprar en Amazon</span>
    </a>
  )
}
