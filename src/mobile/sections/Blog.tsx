import { useState } from 'react'
import { BLOG, BLOG_INDEX, BLOG_INDEX_HREF, articleHref, searchArticles, type Article as ArticleData } from '../../blog.ts'
import { useArticles } from '../../bravo.ts'
import { TALKS } from '../../data.ts'
import { RichText } from '../../shared/RichText.tsx'
import { ShareMenu } from '../../shared/ShareMenu.tsx'
import { Comments } from '../../shared/Comments.tsx'
import { Subscribe } from '../../shared/Subscribe.tsx'
import { SubscribeMark } from '../../shared/SubscribePrompt.tsx'
import { CommentThread } from '../../shared/CommentThread.tsx'
import { onArticleLinkClick } from '../../shared/articleLink.ts'
import { useHiloActivo } from '../../comentarios.ts'
import { IconArrowRight } from '../icons.tsx'
import '../blog.css'
import '../../shared/tint.css'

/** Fecha · minutos de lectura, en dorado. */
function Meta({ article }: { article: ArticleData }) {
  return (
    <p className="m-post-meta">
      <time>{article.date}</time>
      <span aria-hidden="true">·</span>
      <span>{article.minutes} MIN DE LECTURA</span>
    </p>
  )
}

/**
 * Tarjeta de una nota: la misma en la landing y en el índice /blog/. En el índice no sube al
 * entrar (`reveal` falso): la búsqueda y «Cargar más» cambian la lista y las animaciones
 * quedarían calculadas sobre posiciones viejas.
 */
function Card({ article, reveal = true }: { article: ArticleData; reveal?: boolean }) {
  const href = articleHref(article.slug)
  return (
    <li className="m-blog__card" data-reveal={reveal || undefined}>
      <a href={href} onClick={onArticleLinkClick} className="m-blog__img" data-tint={article.tint} tabIndex={-1} aria-hidden="true">
        <img
          src={article.card ?? article.imageMobile}
          alt=""
          loading="lazy"
          style={article.frame?.card ? { objectPosition: article.frame.card } : undefined}
        />
      </a>
      <p className="m-blog__day">{article.day}</p>
      <h3 className="m-blog__title">
        <a href={href} onClick={onArticleLinkClick}>{article.title.filter(Boolean).join(' ')}</a>
      </h3>
      <p className="m-blog__lead">{article.excerpt}</p>
      <div className="m-blog__foot">
        <span className="m-blog__date">{article.dateLong}</span>
        <ShareMenu article={article} className="m-blog__share" />
        <a href={href} onClick={onArticleLinkClick} className="m-blog__more">
          {BLOG.cta}
          <IconArrowRight size={18} />
        </a>
      </div>
    </li>
  )
}

/** Sección Blog de la landing, como en el XD de escritorio, a una columna: las 3 más recientes. */
export function Blog() {
  const articles = useArticles().slice(0, 3)
  return (
    <section className="m-blog m-section" id="blog">
      <div className="m-wrap">
        <p className="m-label" data-reveal>
          {BLOG.label}
        </p>
        <h2 className="m-h2 m-blog__heading" data-reveal>
          <span>{BLOG.titleGold}</span> {BLOG.title}
        </h2>
        <p className="m-text" data-reveal>
          {BLOG.text}
        </p>
        <ul className="m-blog__list">
          {articles.map((article) => (
            <Card key={article.slug} article={article} />
          ))}
        </ul>
        <a href={BLOG_INDEX_HREF} onClick={onArticleLinkClick} className="m-btn m-btn--outline m-blog__all" data-reveal>
          {BLOG.all.toUpperCase()}
          <IconArrowRight size={18} />
        </a>
      </div>
      <SubscribeMark desde={0} />
    </section>
  )
}

/** Índice del blog (/blog/) en mobile: todas las notas a una columna, con buscador y «Cargar más». */
export function BlogIndex() {
  const articles = useArticles()
  const [query, setQuery] = useState('')
  const [shown, setShown] = useState(BLOG_INDEX.page)
  const found = searchArticles(articles, query)
  return (
    <section className="m-blogs">
      {/* Banner con la foto de Conferencias, como en escritorio. */}
      <header className="m-blogs__head">
        <img className="m-blogs__bg" src={TALKS.background} alt="" width={1920} height={1075} fetchPriority="high" />
        <div className="m-wrap">
          <p className="m-label">{BLOG.label}</p>
          <h1 className="m-h2 m-blog__heading m-blogs__title">
            <span>{BLOG.titleGold}</span> {BLOG.title}
          </h1>
          <p className="m-text m-blogs__text">{BLOG.text}</p>
        </div>
      </header>
      <div className="m-wrap m-blogs__body">
        <label className="m-blogs__search">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" aria-hidden="true">
            <circle cx="11" cy="11" r="7" />
            <path d="m20 20-3.5-3.5" strokeLinecap="round" />
          </svg>
          <input
            type="search"
            value={query}
            placeholder={BLOG_INDEX.search}
            aria-label={BLOG_INDEX.search}
            onChange={(e) => {
              setQuery(e.target.value)
              setShown(BLOG_INDEX.page)
            }}
          />
        </label>
        <p className="m-blogs__count" aria-live="polite">
          {found.length === 1 ? '1 artículo' : `${found.length} artículos`}
        </p>
        {found.length ? (
          <ul className="m-blog__list">
            {found.slice(0, shown).map((article) => (
              <Card key={article.slug} article={article} reveal={false} />
            ))}
          </ul>
        ) : (
          <p className="m-blogs__empty">{BLOG_INDEX.empty}</p>
        )}
        {found.length > shown && (
          <button type="button" className="m-btn m-btn--outline m-blog__all" onClick={() => setShown((n) => n + BLOG_INDEX.page)}>
            {BLOG_INDEX.more.toUpperCase()}
          </button>
        )}
      </div>
      <SubscribeMark desde={0} />
    </section>
  )
}

/** Página de artículo en mobile: misma estructura que blog.xd, a una columna. */
export function Article({ article }: { article: ArticleData }) {
  const hilo = useHiloActivo()
  const back = (
    <a className="m-blog__more m-post__back" href={BLOG_INDEX_HREF} onClick={onArticleLinkClick}>
      VOLVER AL BLOG
      <IconArrowRight size={18} />
    </a>
  )
  return (
    <article className="m-post">
      <header className="m-post__head">
        <div className="m-wrap">
          <h1 className="m-post__title">
            {article.title.filter(Boolean).join(' ')}
          </h1>
          <Meta article={article} />
        </div>
      </header>
      <div className="m-post__hero" data-tint={article.tint}>
        <img
          src={article.imageMobile}
          alt=""
          style={article.frame?.cover ? { objectPosition: article.frame.cover } : undefined}
        />
      </div>
      <div className="m-wrap m-post__body">
        <p className="m-post__lead">{article.lead}</p>
        {article.html !== undefined ? (
          <div className="m-post__html" dangerouslySetInnerHTML={{ __html: article.html }} />
        ) : null}
        {article.blocks.map((block, i) =>
          block.type === 'h2' ? (
            <h2 key={i} className="m-post__h2">
              {block.text}
            </h2>
          ) : (
            <p key={i} className="m-post__p">
              <RichText text={block.text} />
            </p>
          ),
        )}
        <div className="m-post__end">
          <p className="m-post__fin">Fin del artículo</p>
          <div className="m-post__share">
            <p className="m-post__share-title">Comparte este artículo</p>
            <p className="m-post__share-sub">Haz que esta reflexión llegue a más lectores.</p>
            <ShareMenu article={article} className="share--post" chevron place="fin-articulo" />
          </div>
        </div>
        <SubscribeMark />
        <Subscribe article={article} className="subscribe--mobile" />
        {hilo === 'no' && <Comments article={article} className="comments--mobile" />}
        {hilo !== 'si' && back}
      </div>
      {hilo === 'si' && (
        <>
          <CommentThread article={article} className="thread--mobile" />
          <div className="m-wrap m-post__body">{back}</div>
        </>
      )}
    </article>
  )
}
