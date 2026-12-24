/**
 * Contenido de la librería (Goberna Editorial), según el XD "GOBERNA-EDITORIAL".
 * Precios y textos tal como figuran en el diseño. Las imágenes viven en public/libreria/.
 */
import { AUDIO_LANDING, WHATSAPP_URL } from '../data.ts'

/**
 * Versión de las imágenes que se reemplazaron conservando el nombre: el navegador las guarda 4 h
 * (Cache-Control del servidor), así que al cambiar una se sube su número y la URL cambia.
 */
const VERSION: Record<string, number> = { 'banner-susurro': 2, 'hero-susurro': 2, 'hero-coleccion': 2, 'portadas/la-orden-del-susurro': 2 }
const v = (key: string) => (VERSION[key] ? `?v=${VERSION[key]}` : '')
export const img = (name: string) => `${import.meta.env.BASE_URL}libreria/${name}.webp${v(name)}`
/** Portada 3D normalizada (scripts/portadas.mjs): 400×500 para tarjetas y 800×1000 para la vista rápida. */
const portada = (slug: string, size: 400 | 800) => `${import.meta.env.BASE_URL}libreria/portadas/${slug}-${size}.webp${v(`portadas/${slug}`)}`
/** Videos de la galería: el .mp4 y su póster (.webp) con el mismo nombre en libreria/videos/. */
const video = (name: string, label: string): GalleryImage => {
  const base = `${import.meta.env.BASE_URL}libreria/videos/${name}`
  return { src: `${base}.webp`, label, video: `${base}.mp4` }
}
/** srcset de la portada de un libro (las dos versiones de scripts/portadas.mjs). */
export const coverSrcSet = (b: Book) => `${b.card} 400w, ${b.cover3d} 800w`

/** Ruta base de la librería dentro del sitio. */
export const LIBRERIA_BASE = '/libreria/'
export const bookHref = (slug: string, format?: Format) =>
  `${LIBRERIA_BASE}${slug}/${format && format !== 'fisico' ? `?formato=${format}` : ''}`
export const COLECCION_HREF = `${LIBRERIA_BASE}coleccion/`
/** Banda «Escúchalo gratis, donde prefieras» de la ficha del audiolibro. */
export const LISTEN_ID = 'lb-plataformas-audio'
/** Sección «Elige tu audiolibro» de la portada de la librería. */
export const AUDIO_ID = 'audiolibros'
/** Entrada general a los audiolibros (barra superior, banner y pie): la sección donde se elige cuál escuchar. */
export const AUDIO_HREF = `${LIBRERIA_BASE}#${AUDIO_ID}`

export const whatsapp = (text: string) => `${WHATSAPP_URL}?text=${encodeURIComponent(text)}`
/** WhatsApp de reservas del libro físico: +51 970 356 062. */
const RESERVA_WHATSAPP = 'https://wa.me/51970356062'
export const reserveHref = (b: Book) =>
  `${RESERVA_WHATSAPP}?text=${encodeURIComponent(`Hola, quiero reservar el libro físico de "${b.title}".`)}`

export type Format = 'fisico' | 'audio' | 'ebook'
export const FORMAT_LABEL: Record<Format, string> = { fisico: 'Libro físico', audio: 'Audiolibro', ebook: 'Libro digital' }
export const FORMAT_SHORT: Record<Format, string> = { fisico: 'Físico', audio: 'Audiolibro', ebook: 'Digital' }

export const CATEGORIES = [
  'Inteligencia y seguridad',
  'Comunicación y liderazgo',
  'Estrategia y consultoría',
  'Derecho y gobernabilidad',
  'Pensamiento y teoría',
] as const
export type Category = (typeof CATEGORIES)[number]

/** Una vista de la galería; con video, src es su cuadro de portada (miniatura y póster). */
export type GalleryImage = { src: string; label: string; video?: string }
export type Spec = [string, string]

export type Book = {
  slug: string
  title: string
  subtitle?: string
  /** título en la bolsa y en el buscador, cuando difiere */
  shortTitle?: string
  category: Category
  edition: string
  description: string
  /** texto para el formato físico ("Conoce el libro") */
  printInfo?: string
  /** texto para el e-book */
  ebookInfo?: string
  specs: Spec[]
  contents: string[]
  formats: Format[]
  /** precio del libro físico en Goberna (US$); null = por confirmar */
  price: number | null
  /** el mismo libro en Amazon (enlace y precio referencial) */
  amazon?: { url: string; price?: number }
  kindle?: { url: string; price: number }
  /** landing de preventa (el botón de compra lleva ahí en vez de a la bolsa) */
  preorder?: string
  /**
   * Audiolibro gratuito: url = Amazon/Audible; spotify = programa con los capítulos;
   * art = audífonos sobre la portada (banda «Escúchalo gratis, donde prefieras»).
   */
  audio?: { cover: string; url: string; landing: string; platform: 'Audible' | 'Amazon'; spotify?: string; art?: string }
  /** Bloque «Reserva tu libro físico ahora»: físico por WhatsApp; Kindle y audiolibro en Amazon. */
  reserve?: { kindle: string; audio: string }
  /** portada 3D de 400×500 (tarjetas, bolsa) */
  card: string
  /** la misma portada en 800×1000 (vista rápida, destacados, lecturas complementarias) */
  cover3d: string
  /** texto alternativo de la portada */
  coverAlt: string
  gallery: GalleryImage[]
  badge?: string
}

const AMZ = 'https://www.amazon.com/-/es/dp/'
const PSYOPS_AMAZON = 'https://www.amazon.com/-/es/Roberto-Baz%C3%A1n-ebook/dp/B0HWGMG637/'
/** El audiolibro de PSYOPS II tiene su propia ficha en Amazon, distinta de la del Kindle. */
const PSYOPS_AUDIO = AMZ + 'B0HWLFTJVT'
const AUTOR = 'Roberto Bazan Ferrer'
const specs = (edicion: string, anio: string, paginas: string, medidas: string, isbn: string, materia: string): Spec[] => [
  ['Autor', AUTOR],
  ['Edición', edicion],
  ['Año de publicación', anio],
  ['Páginas', paginas],
  ['Medidas', medidas],
  ['Encuadernación', 'Tapa dura'],
  ['Idioma', 'Español'],
  ['ISBN-13', isbn],
  ['Editorial', 'Goberna Analitics S.A.C.'],
  ['Materia', materia],
]

export const BOOKS: Book[] = [
  {
    slug: 'psyops-ii-edicion',
    title: 'PSYOPS · II edición',
    subtitle: 'Manual de operaciones psicológicas y psicosociales.',
    category: 'Inteligencia y seguridad',
    edition: 'Nueva edición · Goberna Editorial',
    description: 'La nueva edición del manual de operaciones psicológicas y psicosociales. Explora la publicación y su disponibilidad.',
    specs: [['Autor', AUTOR], ['Edición', 'Segunda edición']],
    contents: [],
    formats: ['fisico', 'ebook', 'audio'],
    price: 28,
    reserve: { kindle: PSYOPS_AMAZON, audio: PSYOPS_AUDIO },
    card: portada('psyops-ii-edicion', 400),
    cover3d: portada('psyops-ii-edicion', 800),
    coverAlt: 'Portada de PSYOPS, segunda edición',
    gallery: [{ src: portada('psyops-ii-edicion', 800), label: 'Portada' }],
    badge: 'Nueva edición',
  },
  {
    slug: 'manual-de-inteligencia-y-contrainteligencia',
    title: 'Manual de inteligencia y contrainteligencia',
    subtitle: 'Aplicado a elecciones, gobierno e industria.',
    shortTitle: 'Inteligencia y contrainteligencia',
    category: 'Inteligencia y seguridad',
    edition: 'Segunda edición · Goberna Editorial',
    description:
      'Una obra especializada en inteligencia y contrainteligencia aplicada a elecciones, gobierno e industria. Explica cómo recopilar, procesar y analizar información estratégica para anticipar escenarios, proteger organizaciones y respaldar la toma de decisiones. Esta segunda edición incorpora casos históricos, preguntas estratégicas y contenidos sobre diferentes disciplinas de inteligencia.',
    printInfo:
      'La guía teórico-práctica definitiva para dominar la toma de decisiones estratégicas en entornos políticos, electorales, gubernamentales, militares y empresariales.',
    ebookInfo:
      'Domina las disciplinas clave del escenario actual —HUMINT, COMINT, OSINT, CYBINT y SOCMINT— y aprende a anticipar amenazas, proteger activos críticos y obtener ventaja competitiva mediante información procesable.',
    specs: specs('Segunda edición', '2025', '328', '14,8 × 21 cm', '978-612-48850-5-1', 'Ciencias sociales'),
    contents: [
      'Fundamentos de inteligencia y contrainteligencia.',
      'Doctrina y manuales de inteligencia.',
      'Servicios de inteligencia en el mundo.',
      'Ciclo de inteligencia.',
      'Inteligencia de fuentes humanas (HUMINT).',
      'Inteligencia de comunicaciones (COMINT).',
      'Inteligencia de fuentes abiertas (OSINT).',
      'Inteligencia cibernética (CYBINT).',
      'Inteligencia de redes sociales (SOCMINT).',
      'Operaciones clandestinas.',
    ],
    formats: ['fisico', 'ebook', 'audio'],
    price: 35,
    amazon: { url: AMZ + '6124885050' },
    kindle: { url: AMZ + 'B0FDZNVYMR', price: 9.9 },
    audio: {
      cover: img('audio-inteligencia'),
      url: AMZ + 'B0F4DK5ZWG',
      landing: AUDIO_LANDING['manual-de-inteligencia-y-contrainteligencia'],
      platform: 'Amazon',
      spotify: 'https://open.spotify.com/show/0TTkhvqbjqtsVcAyLEkWCY',
      art: img('hero-audio-inteligencia'),
    },
    card: portada('manual-de-inteligencia-y-contrainteligencia', 400),
    cover3d: portada('manual-de-inteligencia-y-contrainteligencia', 800),
    coverAlt: 'Portada de Manual de inteligencia y contrainteligencia',
    gallery: [
      { src: img('portada-inteligencia'), label: 'Portada' },
      { src: img('contraportada-inteligencia'), label: 'Contraportada' },
      { src: img('lomo-inteligencia'), label: 'Lomo' },
      { src: img('interior-inteligencia'), label: 'Interior' },
    ],
  },
  {
    slug: 'el-poder-de-la-oratoria-e-imagen-politica',
    title: 'El poder de la oratoria e imagen política',
    category: 'Comunicación y liderazgo',
    edition: 'Segunda edición · Goberna Editorial',
    description:
      'Una guía especializada para la formación integral de candidatos políticos. Aborda el desarrollo del carácter, la comunicación persuasiva, la construcción del mensaje y la proyección de una imagen política sólida. Reúne herramientas para fortalecer la presencia del candidato, conectar con la opinión pública y comunicar con autoridad durante una campaña electoral.',
    printInfo:
      'A lo largo de sus páginas, aprenderás cómo convertir tu voz en espada y tu imagen en escudo, dominando el arte de influir desde el estrado, en medios y en cada interacción pública.',
    ebookInfo:
      'Más que un manual técnico, este libro se presenta como una hoja de ruta para el nuevo príncipe del siglo XXI: un líder que no solo necesita carisma, sino dominio emocional, discurso poderoso e imagen coherente.',
    specs: specs('Segunda edición', '2025', '308', '14,8 × 21 cm', '978-612-48850-6-8', 'Ciencia política'),
    contents: [
      '¿Cómo formar a un político?',
      'Investigación de la opinión pública.',
      'Construcción del mensaje político.',
      'Imagen política y storytelling.',
      'Oratoria, persuasión y debate.',
      'Fotografía para campañas electorales.',
      'Spot político para campañas electorales.',
    ],
    formats: ['fisico', 'ebook', 'audio'],
    price: 34.9,
    amazon: { url: AMZ + '6124885069' },
    kindle: { url: AMZ + 'B0FJZ38S3M', price: 9.9 },
    audio: {
      cover: img('hero-audio-oratoria'),
      url: 'https://www.audible.com/es_US/pd/El-Poder-de-la-Oratoria-e-Imagen-Politica-II-Edicion-Audiolibro/B0FQJVQHZM',
      landing: AUDIO_LANDING['el-poder-de-la-oratoria-e-imagen-politica'],
      platform: 'Audible',
      art: img('hero-audio-oratoria'),
    },
    card: portada('el-poder-de-la-oratoria-e-imagen-politica', 400),
    cover3d: portada('el-poder-de-la-oratoria-e-imagen-politica', 800),
    coverAlt: 'Portada de El poder de la oratoria e imagen política',
    gallery: [{ src: portada('el-poder-de-la-oratoria-e-imagen-politica', 800), label: 'Portada' }],
  },
  {
    slug: 'war-room-en-campanas-electorales',
    title: 'War Room en campañas electorales',
    category: 'Estrategia y consultoría',
    edition: 'Edición especial · Goberna Editorial',
    description:
      'Un manual especializado en la organización y funcionamiento del Cuarto de Guerra o War Room dentro de una campaña electoral. Explica cómo estructurar equipos de trabajo, establecer funciones, coordinar operaciones, analizar información y tomar decisiones estratégicas. Presenta el War Room como el centro de mando y dirección que permite monitorear y coordinar las acciones de una campaña.',
    specs: specs('Especial', '2021', '250', '15 × 21 cm', '978-612-48075-6-5', 'Ciencia política'),
    contents: [
      'Fundamentos teóricos del War Room.',
      'Creadores y evolución histórica.',
      'War Room bajo el enfoque de Goberna.',
      'Composición del War Room.',
      'Utilidad y funciones.',
      'Comando de campaña.',
      'Dinámica operativa.',
      'Beneficios del War Room.',
      'Análisis de casos.',
      'Elaboración de un War Room paso a paso.',
    ],
    formats: ['fisico', 'ebook'],
    price: 29.99,
    amazon: { url: AMZ + '6124807564', price: 21.8 },
    kindle: { url: AMZ + 'B0BSMPFN3B', price: 9.9 },
    card: portada('war-room-en-campanas-electorales', 400),
    cover3d: portada('war-room-en-campanas-electorales', 800),
    coverAlt: 'Portada de War Room en campañas electorales',
    gallery: [{ src: portada('war-room-en-campanas-electorales', 800), label: 'Portada' }],
  },
  {
    slug: 'guerra-electoral-el-poder-en-las-sombras',
    title: 'Guerra electoral: el poder en las sombras',
    category: 'Estrategia y consultoría',
    edition: 'Segunda edición · Goberna Editorial',
    description:
      'Una obra enfocada en la inteligencia y contrainteligencia dentro de las campañas electorales y la gestión política. Presenta herramientas y metodologías para comprender el escenario de competencia, anticipar movimientos de adversarios, identificar amenazas y responder ante campañas negativas. Integra perspectivas militares, sociales y políticas para fortalecer la capacidad estratégica de partidos, candidatos y operadores.',
    specs: specs('Segunda edición', '2022', '320', '15 × 21 cm', '978-612-48850-1-3', 'Ciencia política'),
    contents: [
      'Metodología en campaña electoral y gobierno.',
      'Inteligencia y contrainteligencia.',
      'Operaciones psicológicas.',
      'Espionaje y contraespionaje electoral.',
      'Ciberinteligencia y ciberespionaje.',
      'Fake news y desinformación.',
      'Detección de campañas negativas y sucias.',
      'Defensa frente a campañas negativas, fake news y trolls.',
      'Lawfare y ataque jurídico a políticos.',
    ],
    formats: ['fisico'],
    price: 29.99,
    amazon: { url: AMZ + '6124885018', price: 29.99 },
    card: portada('guerra-electoral-el-poder-en-las-sombras', 400),
    cover3d: portada('guerra-electoral-el-poder-en-las-sombras', 800),
    coverAlt: 'Portada de Guerra electoral: el poder en las sombras',
    gallery: [{ src: portada('guerra-electoral-el-poder-en-las-sombras', 800), label: 'Portada' }],
  },
  {
    slug: 'lawfare-guerra-juridica-en-la-politica',
    title: 'Lawfare: guerra jurídica en la política',
    shortTitle: 'Lawfare: Guerra jurídica en la política',
    category: 'Derecho y gobernabilidad',
    edition: 'Edición especial · Goberna Editorial',
    description:
      'Un libro especializado en el análisis del Lawfare como estrategia de confrontación política y jurídica. Explica cómo el uso estratégico de mecanismos legales puede convertirse en una herramienta de presión contra candidaturas, liderazgos y gobiernos. Ofrece elementos para reconocer sus formas de operación, analizar casos y desarrollar respuestas y mecanismos de defensa.',
    specs: specs('Especial', '2022', '250', '15 × 21 cm', '978-612-48850-0-6', 'Ciencia política'),
    contents: [
      '¿Qué es el Lawfare?',
      'Aspectos fundamentales del Lawfare.',
      'Forma operativa.',
      'Dimensiones del Lawfare.',
      'Objetivos del Lawfare.',
      '¿Cómo luchar contra el Lawfare?',
      'Análisis de casos.',
      'Dinámica aplicada.',
    ],
    formats: ['fisico'],
    price: 29.99,
    amazon: { url: AMZ + '612488500X', price: 21.76 },
    card: portada('lawfare-guerra-juridica-en-la-politica', 400),
    cover3d: portada('lawfare-guerra-juridica-en-la-politica', 800),
    coverAlt: 'Portada de Lawfare: guerra jurídica en la política',
    gallery: [{ src: portada('lawfare-guerra-juridica-en-la-politica', 800), label: 'Portada' }],
  },
  {
    slug: 'maquina-electoral',
    title: 'Máquina electoral',
    subtitle: 'Aprenda a ganar elecciones.',
    category: 'Estrategia y consultoría',
    edition: 'Primera edición · Goberna Editorial',
    description:
      'Una obra que explica cómo construir y fortalecer organizaciones políticas capaces de competir, conquistar y conservar el poder. Desde un enfoque estratégico y operativo, aborda la transformación de los partidos políticos en estructuras organizadas, inteligentes y eficientes. Combina fundamentos académicos con la experiencia de consultoría y formación de Goberna para desarrollar capacidades electorales.',
    specs: specs('Primera edición', '2021', '300', '15 × 21 cm', '978-612-48075-5-8', 'Ciencia política'),
    contents: [
      'Fundamentos teóricos de la máquina electoral.',
      'Estrategia y táctica política.',
      'War Room y herramientas electorales.',
      'Narrativa política.',
      'Activismo político y tribus digitales.',
      'Campaña territorial.',
      'Oratoria política y psicología.',
      'Liderazgo y construcción del candidato.',
      'Mentoring político.',
      'Operaciones psicológicas.',
      'Espionaje político y campañas negras.',
      'Lawfare.',
    ],
    formats: ['fisico', 'ebook'],
    price: 29.99,
    amazon: { url: AMZ + '6124807556', price: 26.63 },
    kindle: { url: AMZ + 'B09P9SSX62', price: 9.99 },
    card: portada('maquina-electoral', 400),
    cover3d: portada('maquina-electoral', 800),
    coverAlt: 'Portada de Máquina electoral: aprenda a ganar elecciones',
    gallery: [{ src: portada('maquina-electoral', 800), label: 'Portada' }],
  },
  {
    slug: 'manual-del-consultor-politico',
    title: 'Manual del consultor político',
    subtitle: 'Herramientas para estrategias y jefes de campaña.',
    category: 'Estrategia y consultoría',
    edition: 'Tercera edición · Goberna Editorial',
    description:
      'Una guía práctica para consultores, estrategas, jefes de campaña, candidatos y operadores políticos. Desarrolla metodologías para planificar, organizar y ejecutar campañas electorales, integrando marketing político, inteligencia, comunicación, liderazgo y estrategia. Incluye herramientas aplicativas, ejercicios, simulaciones y análisis de casos para trasladar los conocimientos a la práctica profesional.',
    specs: specs('Tercera edición', '2024', '347', '14,8 × 21 cm', '978-612-48850-3-7', 'Ciencias sociales'),
    contents: [
      'Marketing político.',
      'Principios de una campaña electoral.',
      'Organización de campañas electorales.',
      'Comunicación política.',
      'Marketing político de guerrilla.',
      'Activismo y ciberactivismo político.',
      'Lawfare.',
      'Inteligencia para campañas electorales.',
    ],
    formats: ['fisico'],
    price: 29.99,
    amazon: { url: AMZ + '6124807521', price: 22.79 },
    card: portada('manual-del-consultor-politico', 400),
    cover3d: portada('manual-del-consultor-politico', 800),
    coverAlt: 'Portada de Manual del consultor político',
    gallery: [{ src: portada('manual-del-consultor-politico', 800), label: 'Portada' }],
  },
  {
    slug: 'la-orden-del-susurro',
    title: 'La Orden del Susurro',
    subtitle: 'Las técnicas prohibidas de la hermandad que domina la mente humana.',
    category: 'Pensamiento y teoría',
    edition: 'Preventa · R. J. Bazan',
    description:
      'Una obra sobre las técnicas de influencia en la mente humana. Presenta la historia de una hermandad que, durante siglos, ha custodiado siete puertas relacionadas con los deseos, temores y creencias de la humanidad. Una lectura dirigida a quienes sienten curiosidad por la mente humana, la influencia y los mecanismos que intervienen en la percepción y el comportamiento.',
    specs: [
      ['Autor', 'R. J. Bazan'],
      ['Formato', 'Libro impreso'],
      ['Encuadernación', 'Tapa dura'],
      ['Páginas', 'Pendiente de registro'],
      ['Medidas', 'Pendiente de registro'],
      ['ISBN', 'Pendiente de registro'],
    ],
    contents: [],
    formats: ['fisico'],
    price: 20,
    preorder: 'https://grupogoberna.com/la-orden-del-susurro/#preventa',
    card: portada('la-orden-del-susurro', 400),
    cover3d: portada('la-orden-del-susurro', 800),
    coverAlt: 'Portada de La Orden del Susurro',
    gallery: [
      { src: portada('la-orden-del-susurro', 800), label: 'Portada' },
      video('susurro-video-1', 'Reseña'),
      video('susurro-video-2', 'Tráiler'),
    ],
    badge: 'Preventa',
  },
]

export const findBook = (slug: string) => BOOKS.find((b) => b.slug === slug)

export const money = (n: number) => `US$ ${n.toFixed(2)}`
export const priceLabel = (b: Book) =>
  b.price !== null ? money(b.price) : b.amazon ? (b.amazon.price ? money(b.amazon.price) : 'Precio en Amazon') : 'Precio por confirmar'

/** Costos de envío (pestaña Entrega). */
export const SHIPPING = [
  { country: 'Perú', options: ['Olva o Shalom (costo máximo S/ 12.00)', 'Delivery en Lima (zonas cercanas a la oficina)'] },
  { country: 'México', options: ['Envío solo por DHL'] },
  { country: 'Bolivia', options: ['Envío solo por UPS'] },
  { country: 'Ecuador', options: ['Envío solo por Servientrega'] },
]

/** Destacados de "Próximas lecturas". */
export const UPCOMING: { tag: string; slug: string; text: string; banner?: string }[] = [
  /* banner: la tarjeta lleva esa imagen de fondo (con el libro ya dentro) en lugar de la portada suelta */
  { tag: 'Preventa', slug: 'la-orden-del-susurro', text: 'Descubre la nueva obra de R. J. Bazan.', banner: img('proxima-susurro') },
  { tag: 'Nueva edición', slug: 'psyops-ii-edicion', text: 'Explora la publicación y su disponibilidad.', banner: img('proxima-psyops') },
]

/*
 * ---------- «Elige tu audiolibro» (portada de la librería) ----------
 * Los audífonos son una sola imagen recortada en dos capas (del montaje del audiolibro del
 * manual): `back` va detrás de la portada y `front`, la copa derecha, delante. Así el mismo
 * par se le puede poner a cualquier portada 3D.
 */
export const HEADPHONES = { back: img('audifonos-atras'), front: img('audifonos-frente') }

const AUDIBLE = 'https://www.audible.com/es_US/pd/'

export type Audiobook = {
  /** libro de la librería al que pertenece */
  slug: string
  /** nombre corto bajo la portada */
  label: string
  hook: string
  /** duración publicada en Audible (sin ella, la ficha no muestra el tiempo) */
  duration?: string
  /** portada propia para esta sección, si no es la del catálogo (400×500 y 800×1000) */
  cover?: { card: string; cover3d: string }
  /** gratis: el acceso se pide en su landing de grupogoberna.com; si no, se escucha en la plataforma */
  free: boolean
  tag: string
  href: string
  cta: string
  note: string
  /** Dónde calzan los audífonos sobre la portada, en % de su caja 4:5: izquierda, arriba y ancho. */
  fit: { x: number; y: number; w: number }
}

export const AUDIOBOOKS: Audiobook[] = [
  {
    slug: 'psyops-ii-edicion',
    label: 'PSYOPS',
    hook: 'Domina las operaciones psicológicas y psicosociales para influir en campañas, gobiernos y organizaciones.',
    free: false,
    tag: 'Nuevo',
    href: PSYOPS_AUDIO,
    cta: 'Escuchar en Audible',
    note: 'En Audible se escucha con compra o membresía.',
    cover: { card: portada('psyops-audio', 400), cover3d: portada('psyops-audio', 800) },
    fit: { x: -7.8, y: -13.2, w: 118.2 },
  },
  {
    slug: 'manual-de-inteligencia-y-contrainteligencia',
    label: 'Inteligencia',
    hook: 'Aprende a recopilar y analizar información estratégica para anticipar escenarios y decidir mejor.',
    duration: '11 h 1 min',
    free: true,
    tag: 'Gratis',
    href: AUDIO_LANDING['manual-de-inteligencia-y-contrainteligencia'],
    cta: 'Escuchar gratis',
    note: 'Pides tu acceso gratuito en la página del audiolibro.',
    fit: { x: -11.9, y: -17.1, w: 127.3 },
  },
  {
    slug: 'el-poder-de-la-oratoria-e-imagen-politica',
    label: 'Oratoria',
    hook: 'Construye tu mensaje, tu oratoria y tu imagen para comunicar con autoridad en campaña.',
    duration: '9 h 51 min',
    free: true,
    tag: 'Gratis',
    href: AUDIO_LANDING['el-poder-de-la-oratoria-e-imagen-politica'],
    cta: 'Escuchar gratis',
    note: 'Pides tu acceso gratuito en la página del audiolibro.',
    fit: { x: -2.6, y: -10.2, w: 107.5 },
  },
  {
    slug: 'guerra-electoral-el-poder-en-las-sombras',
    label: 'Guerra electoral',
    hook: 'Anticipa los movimientos del adversario y responde a campañas negativas con inteligencia electoral.',
    duration: '6 h 20 min',
    free: false,
    tag: 'Nuevo',
    href: AUDIBLE + 'Guerra-electoral-El-poder-en-las-sombras-Audiolibro/B0HS5XZ49H',
    cta: 'Escuchar en Audible',
    note: 'En Audible se escucha con compra o membresía.',
    fit: { x: 0, y: -10.9, w: 101.6 },
  },
]

/** Lecturas complementarias de la ficha (por afinidad temática). */
export const related = (slug: string) => BOOKS.filter((b) => b.slug !== slug && b.price !== null && b.slug !== 'la-orden-del-susurro').slice(0, 4)

export const AUTHOR = {
  name: 'R.J. Bazan',
  // Textos del XD para la banda del autor (caben en la composición del diseño).
  role: 'Politólogo, abogado y estratega. Fundador y CEO de Grupo Goberna.',
  bio: 'Grupo Goberna lidera procesos de consultoría política, inteligencia estratégica y tecnología para gobiernos y campañas electorales, con presencia en Lima, Guayaquil, Santa Cruz, Ciudad de México y Miami.',
  bioLong: [
    'R. J. Bazan es consultor político estratega, socio fundador del Grupo Goberna y actual CEO. Abogado por la Universidad de Lima, licenciado en Ciencia Política por la Universidad Nacional Mayor de San Marcos y magíster en Inteligencia Estratégica por el CAEN, lleva quince años diseñando y ejecutando estrategias que han marcado campañas y gobiernos en Latinoamérica.',
    'Su carrera la desarrolla como escritor y conferencista en materia de tecnología, inteligencia y operaciones psicológicas, y Lawfare. Durante el último lustro ha formado —cara a cara y en aulas magistrales— a candidatos, secretarios de Estado y altos funcionarios públicos, inculcándoles un liderazgo heroico asentado en la disciplina estoica: primero dominarse a sí mismos para después dominar la escena política.',
    'Autor de más de cinco libros sobre estrategia e inteligencia, combina su pericia en StratPol con operaciones psicológicas de precisión, siempre orientadas a crear poder político duradero y auténtico. Hoy dirige la Escuela de Inteligencia & Estrategia de Goberna, donde su misión es transformar vocación y carácter en autoridad que transforma realidades, sin rodeos y con resultados medibles.',
  ],
  photo: img('autor'),
  href: '/#roberth',
  points: [
    { icon: 'briefcase', title: 'Trayectoria profesional', text: 'Ha asesorado a presidentes de la República y líderes de alto nivel en toda Hispanoamérica.' },
    { icon: 'people', title: 'Conferencista y autor', text: 'Conferencista internacional y autor de diversos libros especializados en estrategia, guerra electoral e inteligencia.' },
    { icon: 'cap', title: 'Obra Literaria', text: 'Desarrolla una obra literaria donde explora el poder, el liderazgo y la condición humana desde su experiencia directa en los círculos de decisión.' },
  ],
} as const

/**
 * Láminas del hero, según la demo libreria-demo.goberna.us.
 * kind: 'foto' = la foto del autor a sangre a la derecha; 'libro' = una o dos portadas;
 * 'coleccion' = caja azul con la mesa de los nueve libros.
 */
export type HeroSlide = {
  kind: 'foto' | 'libro' | 'coleccion'
  eyebrow?: string
  title: string
  /** en 'coleccion', la primera línea del título (en fino) */
  titleLead?: string
  text?: string
  cta: string
  href: string
  images: { src: string; alt: string }[]
  /** precio junto al botón (o una nota, si no hay precio) */
  price?: { now?: string; was?: string; note?: string }
  /**
   * Banner a todo el ancho que ya trae el libro a la derecha (en escritorio reemplaza a la
   * biblioteca y a las portadas). fill: el color del borde izquierdo, para pantallas muy anchas.
   */
  banner?: { src: string; fill: string }
}

export const HERO_SLIDES: HeroSlide[] = [
  {
    kind: 'foto',
    eyebrow: 'El autor',
    title: 'R. J. Bazan',
    text: 'Politólogo, abogado y estratega. Fundador y CEO de Grupo Goberna. Ha asesorado a presidentes y líderes de alto nivel en toda Hispanoamérica.',
    cta: 'Conoce su trayectoria →',
    href: '/#roberth',
    images: [{ src: img('hero-autor'), alt: 'R. J. Bazan en su oficina' }],
  },
  {
    kind: 'libro',
    eyebrow: 'Nuevo lanzamiento · Preventa hasta el 15 de diciembre',
    title: 'La Orden del Susurro',
    text: 'Las técnicas prohibidas de la hermandad que domina la mente humana. Siete puertas gobiernan lo que la humanidad desea, teme y cree.',
    cta: 'Reservar en preventa →',
    href: bookHref('la-orden-del-susurro'),
    images: [{ src: img('hero-susurro'), alt: 'Portada de La Orden del Susurro' }],
    price: { now: money(20), was: money(35) },
    banner: { src: img('banner-susurro'), fill: 'linear-gradient(#040d13, #15212c)' },
  },
  {
    kind: 'libro',
    eyebrow: 'Nuevo lanzamiento · II edición',
    title: 'PSYOPS',
    text: 'Manual de operaciones psicológicas y psicosociales para campañas políticas, electorales, gubernamentales, militares y empresariales.',
    cta: 'Reservar mi ejemplar →',
    href: bookHref('psyops-ii-edicion'),
    images: [{ src: img('hero-psyops'), alt: 'Portada de PSYOPS, segunda edición' }],
    price: { note: 'Presentación: 19 de diciembre' },
    banner: { src: img('banner-psyops'), fill: '#010d10' },
  },
  {
    kind: 'coleccion',
    titleLead: 'Libros de',
    title: 'estrategia, inteligencia y campañas',
    cta: 'Ver los nueve libros →',
    href: '#libros',
    images: [{ src: img('hero-coleccion'), alt: 'Los nueve libros de R. J. Bazan' }],
  },
  {
    kind: 'libro',
    eyebrow: 'La estrategia también se escucha',
    title: 'Audiolibros gratis',
    text: 'Escucha sin costo El poder de la oratoria e imagen política y el Manual de inteligencia y contrainteligencia.',
    cta: 'Elegir mi audiolibro →',
    href: AUDIO_HREF,
    images: [
      { src: img('hero-audio-oratoria'), alt: 'Audiolibro de El poder de la oratoria e imagen política' },
      { src: img('hero-audio-inteligencia'), alt: 'Audiolibro del Manual de inteligencia y contrainteligencia' },
    ],
    banner: { src: img('banner-audiolibros'), fill: 'linear-gradient(#070707, #0d0d0e)' },
  },
]

/** Enlaces del menú (los mismos que usa goberna.pe). */
const ESCUELA = 'https://goberna.pe/escuela-de-gobierno/'
const REPORTS = 'https://grupogoberna.com/goberna-reports/'
const CAMPUS = 'https://campus.goberna.us/'

export const NAV = [
  { label: 'Inicio', href: '/' },
  { label: 'Escuela', href: ESCUELA },
  { label: 'Editorial', href: LIBRERIA_BASE, active: true },
  { label: 'Goberna Reports', href: REPORTS },
  { label: 'Mi campus', href: CAMPUS },
]

export const FOOTER = [
  {
    title: 'Explorar',
    links: [
      { label: 'Catálogo', href: `${LIBRERIA_BASE}#libros` },
      { label: 'Colecciones', href: COLECCION_HREF },
      { label: 'Audiolibros', href: AUDIO_HREF },
    ],
  },
  {
    title: 'Atención',
    links: [
      { label: 'Envíos y entregas', href: whatsapp('Hola, quiero consultar costos y plazos de envío de Goberna Editorial.') },
      { label: 'Cambios y devoluciones', href: whatsapp('Hola, quiero consultar sobre cambios y devoluciones de Goberna Editorial.') },
      { label: 'Preguntas frecuentes', href: whatsapp('Hola, tengo una consulta sobre Goberna Editorial.') },
    ],
  },
  {
    title: 'Goberna',
    links: [
      { label: 'Sobre el autor', href: '/#roberth' },
      { label: 'Escuela Goberna', href: ESCUELA },
      { label: 'Contacto', href: '/#conversemos' },
    ],
  },
]

export const COURSE = {
  eyebrow: 'Del libro al aula',
  title: 'Lleva tu conocimiento más allá.',
  text: 'Complementa tu lectura con formación especializada en inteligencia y análisis.',
  cta: 'Conocer programa',
  href: 'https://grupogoberna.com/curso-internacional-del-consultor-politico-gold-edition/',
  buy: 'https://hotmart.com/es/marketplace/productos/curso-internacional-de-consultor-politico-gold-edition/J101973128R',
  image: img('laptop-consultor'),
}
