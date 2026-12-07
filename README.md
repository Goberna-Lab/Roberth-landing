# Roberth Estratega — landing de R.J. Bazan

Landing de una sola página para R.J. Bazan: consultor político, asesor legal,
escritor y conferencista. Publicada en GitHub Pages:
https://goberna-lab.github.io/Roberth-landing/

Stack: React 19, Vite, TypeScript, GSAP + `@gsap/react`, oxlint.

```bash
npm install
npm run dev       # desarrollo
npm run build     # tsc + build de producción en dist/
npm run lint      # oxlint
```

Cada push a `main` despliega a GitHub Pages (`.github/workflows/deploy.yml`).

## Estructura

```
src/
  App.tsx, App.css   escritorio: lienzo fijo de 1920px con posiciones absolutas
  scale.ts           escala el lienzo con `zoom` en pantallas de 1024–1919px
  data.ts            contenido: textos, libros, audiolibros, experiencia,
                     servicios, redes y contacto
  shared/            piezas comunes a escritorio y mobile (firma animada,
                     palabras animables, punto de corte, useIsMobile)
  mobile/            versión mobile y tablet (ver abajo)
public/              imágenes y SVG
scripts/             QA con Playwright
```

Anclas de la página (iguales en escritorio y mobile): `#inicio`, `#roberth`,
`#experiencia`, `#publicaciones`, `#conferencias`, `#conversemos`.

## Mobile y tablet

**Corte en 1024px.** Desde 1024px se monta el escritorio tal cual. Por debajo
(`(max-width: 1023.98px)`, en `src/shared/breakpoint.ts`) `App` monta
`src/mobile/MobileApp.tsx` en su lugar, con `matchMedia` +
`useSyncExternalStore` (`src/shared/useIsMobile.ts`). En mobile `scale.ts` no
aplica zoom. No es el lienzo de escritorio encogido: cada sección está
recompuesta en vertical.

```
src/mobile/
  MobileApp.tsx      raíz `.m-app`: cabecera, secciones, pie y WhatsApp
  MobileHeader.tsx   cabecera fija de 64px y menú a pantalla completa
  sections/          una sección por archivo (Hero, About, Power, Experience,
                     Books, Audiobooks, Talks, Contact, Footer, WhatsApp)
  useMobileMotion.ts animaciones GSAP declaradas con atributos
  mobile.css         todos los estilos, bajo `.m-app` y con prefijo `m-`
  icons.tsx, anchors.ts, text.ts
```

- El contenido sale de `src/data.ts`; las medidas de escritorio de ese archivo
  (`EXPERIENCE_LAYOUT`, `BOOK_STEP`, `x`/`top` de cada elemento…) no se usan en
  mobile.
- Tokens en `.m-app`: margen lateral `clamp(20px, 5.6vw, 40px)`, columna máxima
  de 720px en tablet, cabecera de 64px y safe areas (`env(safe-area-inset-*)`).
  Punto de corte interno en 640px para pasar a 2 columnas donde ayuda.
- Animaciones con atributos (`data-reveal`, `data-line`, `data-parallax="n"`,
  `data-unveil`, `data-piece`, `data-words`), aplicadas por
  `useMobileMotion` dentro de `gsap.matchMedia('(prefers-reduced-motion:
  no-preference)')`: sin JS o con movimiento reducido todo queda visible y quieto.
- Carrusel de libros con `scroll-snap` nativo; avanza solo, se pausa al tocar y
  no corre con movimiento reducido.

## QA

```bash
npm run qa:mobile   # build + revisión en 320, 360, 375, 390, 430, 768, 820 y 1023px
npm run capturas    # capturas del escritorio: main (git worktree) vs. actual
npm run comparar    # compara esas capturas píxel a píxel
```

- `qa:mobile` revisa scroll horizontal, elementos fuera de pantalla, textos
  cortados, texto < 11px, áreas táctiles < 44px, revelados que no aparecieron y
  errores de consola; prueba menú, anclas, carrusel, WhatsApp y movimiento
  reducido. Sale con error si encuentra algo.
- `capturas` acepta otra referencia base: `npm run capturas -- <rama|commit>`.
- Las capturas quedan en `qa-shots/` (ignorado por git).

## Comentarios y analítica

IDs en `src/config.ts` (si un campo queda vacío, ese servicio no se carga):

- **Google Analytics 4** (`gaMeasurementId`, `G-…`): visitas, país/ciudad,
  fuente de tráfico, dispositivo. Los artículos (`/blog/<slug>/`) se envían
  como vistas de página propias. Eventos: `whatsapp_click`, `book_click`,
  `social_click`, `quote_submit`, `comment_posted` (`src/analytics.ts`).
- **Microsoft Clarity** (`clarityProjectId`): mapas de calor y grabaciones.
- **Comentarios** al final de cada artículo (`src/shared/Comments.tsx`). Sin
  `disqusShortname`: formulario que envía el comentario al panel de Bravo
  (`origen: "Comentario del blog"`, no se publica). Con él: hilo público de
  **Disqus**, moderado en disqus.com/admin.

## SEO y rastreo

`npm run build` ejecuta `scripts/paginas-articulos.mjs` después de `vite build`:

- **Una página real por nota**: `dist/blog/<slug>/index.html`, con su título, descripción,
  `canonical`, Open Graph/Twitter y un `BlogPosting` (JSON-LD). Las notas salen de Bravo y de
  `src/blog.ts` (respaldo). De Bravo se respetan `seo_title`, `seo_description`,
  `og_image_url`, `canonical_url` y `noindex` (una nota con `noindex` lleva
  `<meta name="robots" content="noindex, follow">` y no entra al sitemap).
- **Texto en el HTML**: la portada y cada nota llevan su contenido (h1, resumen, cuerpo,
  enlaces a notas y libros) dentro de `#root`, en un bloque oculto `#seo-fallback`. Quien no
  ejecuta JavaScript lo lee; al montar, React lo reemplaza por la página real.
- **`dist/sitemap.xml` y `dist/robots.txt`** (con `Disallow: /panel/` y la línea `Sitemap`).
- **Enlaces limpios**: las tarjetas del blog apuntan a `/blog/<slug>/` (URL real y rastreable).
  Con un clic normal la SPA navega sin recargar (`src/shared/articleLink.ts`); el hash viejo
  `#/blog/<slug>` se sigue aceptando. En el espejo de GitHub Pages (base distinta de `/`) se
  usa el hash.

### SEO de sitio desde Bravo

Además del SEO de cada nota, el build lee **Ajustes → SEO y medición** de Bravo
(`GET /v1/public/site-seo?tenant=roberth`, sin borrador: sale con el próximo «Publicar sitio»).
Todo es opcional; con un campo vacío el sitio queda como estaba, y si Bravo no responde el build
no falla. Cada valor se vuelve a validar y se escapa al escribirlo en el HTML.

| Campo de Bravo | Efecto en el sitio |
|---|---|
| `ga4_id` | ID de Google Analytics 4. Gana sobre `gaMeasurementId` de `src/config.ts`, que queda de respaldo (y es el que usa `npm run dev`). |
| `gsc_site_verification` | `<meta name="google-site-verification">`: Search Console se verifica sin tocar código. |
| `site_name` | `og:site_name`, sufijo del `<title>` de las notas y nombre del `WebSite` (JSON-LD). |
| `locale` | `og:locale`. |
| `default_og_image_url` | Imagen para compartir de las notas que no traen una propia. |
| `same_as`, `org_logo_url` | `sameAs` e `image` de la `Person` en el JSON-LD de la portada (junto al `WebSite`). |
| `canonical_base` | Dominio del `canonical`, de `og:url`, del sitemap y de `robots.txt` (el `site_base_url` del sitio en Bravo). |

`gtm_id` y `meta_pixel_id` los guarda Bravo pero este sitio aún no los carga: el build avisa si
hay alguno. Para probar sin tocar los datos reales: `BRAVO_API=http://127.0.0.1:<puerto> node
scripts/paginas-articulos.mjs` contra un Bravo simulado, sobre un `dist/` recién construido.

El JSON-LD del libro (preventa de SUSURRO) sigue en `index.html` y se copia a las notas; sus
fechas y precio se editan a mano.

## Suscripción al blog

Dos piezas, con el mismo envío (`src/shared/useSubscribeForm.ts`):

- **El formulario del final de cada artículo**: `src/shared/Subscribe.tsx` (estilos en
  `subscribe.css`; en mobile, `subscribe--mobile`).
- **La tarjeta flotante**: `src/shared/SubscribePrompt.tsx` (estilos en
  `subscribe-prompt.css`). Aparece cuando el lector llega a `<SubscribeMark />`: la mitad
  del artículo o la sección del blog en la portada. Se monta en `App.tsx`, fuera de
  `.page`, para no heredar el `zoom` del lienzo, y se apila encima del botón de WhatsApp.
  En mobile, en escritorios de menos de 1280px y en la portada (donde no hay margen
  libre) entra plegada y se abre al tocarla.
  Las reglas de cuándo aparece están en `useSubscribePrompt.ts`: una sola vez, no vuelve
  en 30 días, nunca más si la persona se suscribió, y se retira cuando el formulario del
  final entra en pantalla.

El correo se guarda en Bravo con el mismo `POST /v1/public/contact` de los leads
(`subscribeToBlog` en `src/bravo.ts`), con `origen: 'Suscripción al blog'` y
`acepta_contenido: 'si'`. La casilla de aceptación es obligatoria. El sitio no envía
correos: la lista sale del panel de Bravo y cada artículo se manda desde Hermes.
