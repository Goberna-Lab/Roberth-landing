import type { Article } from '../blog.ts'
import './article-image.css'

type Props = {
  article: Article
  src: string
  /** Encuadre (object-position) de los artículos locales, que sí llenan el marco. */
  position?: string
  lazy?: boolean
}

/**
 * Foto de un artículo dentro de su marco (cabecera o tarjeta). Las notas de Bravo (traen
 * `html`) pueden subir la foto en cualquier proporción: va entera, sin recortar ni estirar,
 * y la misma foto desenfocada rellena lo que sobre del marco. Las locales tienen su foto
 * hecha a la medida y llenan el marco.
 */
export function ArticleImage({ article, src, position, lazy = false }: Props) {
  const loading = lazy ? 'lazy' : undefined
  if (article.html === undefined) {
    return <img src={src} alt="" loading={loading} style={position ? { objectPosition: position } : undefined} />
  }
  return (
    <>
      <img className="article-image__fill" src={src} alt="" aria-hidden="true" loading={loading} />
      <img className="article-image__full" src={src} alt="" loading={loading} />
    </>
  )
}
