// Contenido de la landing (textos tomados del prototipo XD).

import { BLOG_INDEX_HREF } from './blog.ts'

/** Reemplazar con el número real (formato internacional, sin "+"). */
const a = (p: string)=>`${import.meta.env.BASE_URL}${p.replace(/^\//,'')}`

export const WHATSAPP_URL = 'https://wa.me/51956687505'

/*
 * x = centro de cada enlace en el lienzo de 1920: 61px entre enlaces y hasta
 * el botón, con la fila apoyada en el borde derecho del contenido (1720).
 */
export const NAV = [
  { label: 'Biografía', href: '#roberth', x: 878.5 },
  { label: 'Publicaciones', href: '#publicaciones', x: 1019 },
  // La tienda de Goberna Editorial (página aparte, src/libreria/).
  { label: 'Editorial', href: '/libreria/', x: 1156.5 },
  { label: 'Conferencias', href: '#conferencias', x: 1291.5 },
  // Índice con todas las notas (página aparte, /blog/).
  { label: 'Blog', href: BLOG_INDEX_HREF, x: 1414.5 },
]

export const EXPERIENCE = [
  {
    title: 'Consultoría estratégica',
    strong: 'Acompañamiento',
    text: ' frente a decisiones de alto impacto y escenarios\ncomplejos.',
    icon: { kind: 'svg', src: a('/svg/ico-puzzle.svg'), x: 968, y: 103.89, w: 50.31, h: 50.23 },
  },
  {
    title: 'Inteligencia y análisis',
    strong: 'Información,',
    text: ' actores, intereses, riesgos y construcción de escenarios.',
    icon: { kind: 'img', src: a('/img/ico-inteligencia.webp'), x: 969, y: 247, w: 48, h: 48 },
  },
  {
    title: 'Estrategia política',
    strong: 'Campañas, liderazgos,',
    text: ' organizaciones políticas y contextos de gobierno.',
    icon: { kind: 'img', src: a('/img/ico-estrategia.webp'), x: 968, y: 360, w: 50, h: 50 },
  },
  {
    title: 'Poder y toma de decisiones',
    strong: 'Relaciones de poder,',
    text: ' incentivos, conflictos, intereses y comportamiento\nde actores.',
    icon: { kind: 'svg', src: a('/svg/ico-handshake.svg'), x: 968, y: 475.58, w: 50.31, h: 28.42 },
  },
  {
    title: 'Formación estratégica',
    strong: 'Conferencias,',
    text: ' masterclasses y programas especializados.',
    icon: { kind: 'img', src: a('/img/ico-formacion.webp'), x: 968, y: 611, w: 50, h: 50 },
  },
  {
    title: 'Investigación y conocimiento',
    strong: 'Análisis,',
    text: ' metodologías, publicaciones y modelos aplicados.',
    icon: { kind: 'img', src: a('/img/ico-investigacion.webp'), x: 968, y: 718, w: 50, h: 50 },
  },
] as const

// Posiciones (top) de cada bloque de la línea de tiempo, en px del diseño.
export const EXPERIENCE_LAYOUT = {
  titleTop: [82.4, 224.4, 337.4, 451.4, 593.4, 707.4],
  textTop: [140.8, 282.8, 395.8, 509.8, 651.8, 765.8],
  dotTop: [151, 277, 372, 498, 624, 732],
  dividerTop: [217, 331, 444, 586, 700],
}

/** Cada libro lleva a su ficha en la librería del sitio (/libreria/<slug>/). */
const LIBRO = '/libreria/'
/** La portada compra en Amazon: los mismos enlaces que la librería (src/libreria/data.ts). */
const AMZ = 'https://www.amazon.com/-/es/dp/'

export type Book = {
  title: string
  cover: string
  cta: string
  /** ficha del libro en la librería del sitio */
  url: string
  /** el libro en Amazon (la portada lleva ahí; PSYOPS, a su Kindle) */
  amazon: string
  /** posición horizontal dentro del carrusel (px de diseño) */
  x: number
}

export const BOOKS: Book[] = [
  { title: 'MANUAL DE OPERACIONES\nPSICOLÓGICAS Y PSICOSOCIALES', cover: 'libro-psyops', url: LIBRO + 'psyops-ii-edicion/', amazon: 'https://www.amazon.com/-/es/Roberto-Baz%C3%A1n-ebook/dp/B0HWGMG637/', cta: 'VER EDICIÓN', x: 1 },
  { title: 'MANUAL DE INTELIGENCIA Y\nCONTRA INTELIGENCIA', cover: 'libro-inteligencia', url: LIBRO + 'manual-de-inteligencia-y-contrainteligencia/', amazon: AMZ + '6124885050', cta: 'VER EDICIÓN', x: 457 },
  { title: 'EL PODER DE LA ORATORIA E\nIMAGEN POLÍTICA', cover: 'libro-oratoria', url: LIBRO + 'el-poder-de-la-oratoria-e-imagen-politica/', amazon: AMZ + '6124885069', cta: 'CONOCER PUBLICACIÓN', x: 899 },
  { title: 'LAWFARE GUERRA JURÍDICA\nEN LA POLÍTICA', cover: 'libro-lawfare', url: LIBRO + 'lawfare-guerra-juridica-en-la-politica/', amazon: AMZ + '612488500X', cta: 'CONOCER PUBLICACIÓN', x: 1341 },
  { title: 'GUERRA ELECTORAL-EL PODER\nEN LAS SOMBRAS', cover: 'libro-guerra-electoral', url: LIBRO + 'guerra-electoral-el-poder-en-las-sombras/', amazon: AMZ + '6124885018', cta: 'CONOCER PUBLICACIÓN', x: 1797 },
  { title: 'MANUAL DEL CONSULTOR\nPOLÍTICO', cover: 'libro-consultor', url: LIBRO + 'manual-del-consultor-politico/', amazon: AMZ + '6124807521', cta: 'CONOCER PUBLICACIÓN', x: 2239 },
  { title: 'MÁQUINA\nELECTORAL', cover: 'libro-maquina-electoral', url: LIBRO + 'maquina-electoral/', amazon: AMZ + '6124807556', cta: 'CONOCER PUBLICACIÓN', x: 2681 },
  { title: 'WAR ROOM EN CAMPAÑAS\nELECTORALES', cover: 'libro-war-room', url: LIBRO + 'war-room-en-campanas-electorales/', amazon: AMZ + '6124807564', cta: 'VER EDICIÓN', x: 3123 },
]

/** Desplazamiento del carrusel por clic (distancia entre libros). */
export const BOOK_STEP = 442

/** Velocidad del scroll automático del carrusel (px de diseño por segundo). */
export const BOOK_AUTOSCROLL_SPEED = 28

/*
 * Landing de cada audiolibro en grupogoberna.com, directo a «Escúchalo gratis, donde prefieras».
 * Esa sección todavía no tiene el ancla `acceso-audiolibro` en WordPress, así que el enlace lleva
 * además un fragmento de texto (`:~:text=`): el navegador baja hasta el título y lo resalta.
 * Cuando exista el ancla se puede quitar el fragmento de texto; en navegadores que no lo
 * entienden la landing abre arriba, igual que antes.
 */
const ACCESO_AUDIO = '#acceso-audiolibro:~:text=Esc%C3%BAchalo%20gratis'
export const AUDIO_LANDING = {
  'el-poder-de-la-oratoria-e-imagen-politica': 'https://grupogoberna.com/audiolibro-oratoria/' + ACCESO_AUDIO,
  'manual-de-inteligencia-y-contrainteligencia': 'https://grupogoberna.com/audiolibro-manualdeinteligencia/' + ACCESO_AUDIO,
}

/** Ficha de cada audiolibro en Amazon (sin los parámetros de búsqueda): la abre el bloque de audiolibros de la landing. */
export const AUDIO_AMAZON = {
  'el-poder-de-la-oratoria-e-imagen-politica': 'https://www.amazon.com/-/es/Poder-Oratoria-Imagen-Pol%C3%ADtica-Edici%C3%B3n/dp/B0FQJZQYKZ',
  'manual-de-inteligencia-y-contrainteligencia': 'https://www.amazon.com/-/es/Manual-Inteligencia-Contrainteligencia-Edici%C3%B3n-elecciones/dp/B0F4DK5ZWG',
}

export const AUDIOBOOKS = [
  {
    title: 'AUDIOLIBRO EL PODER DE LA ORATORIA E\nIMAGEN POLÍTICA',
    url: AUDIO_AMAZON['el-poder-de-la-oratoria-e-imagen-politica'],
    cover: a('/img/audio-oratoria.webp'),
    img: { x: 960, y: 90, w: 175, h: 219 },
    top: 134.5,
  },
  {
    title: 'AUDIOLIBRO MANUAL DE INTELIGENCIA\nY CONTRAINTELIGENCIA',
    url: AUDIO_AMAZON['manual-de-inteligencia-y-contrainteligencia'],
    cover: a('/img/audio-inteligencia.webp'),
    img: { x: 960, y: 370, w: 185, h: 277 },
    top: 455.5,
  },
]

export const SERVICES = ['Consultoría estratégica', 'Conferencias y medios', 'Formación', 'Colaboraciones institucionales']

export const FOOTER_COLUMNS = [
  {
    title: 'CONFERENCIAS',
    x: 583,
    links: ['War room y Tecnopolítica', 'Inteligencia y Contrainteligencia', 'Operaciones psicológicas', 'Oratoria Política'],
  },
  {
    title: 'LIBROS',
    x: 861.1,
    links: [
      'El poder de la oratoria e imagen política',
      'Lawfare guerra jurídica en la política',
      'Manual de operaciones Psicológicas',
      'Manual del consultor político',
    ],
  },
]

export const SOCIALS = [
  { label: 'robazfer', icon: a('/svg/ico-fb.svg'), href: 'https://www.facebook.com/robazfer', name: 'Facebook', iconTop: 46, textTop: 48.4 },
  { label: 'roberth.estratega', icon: a('/svg/ico-ig.svg'), href: 'https://www.instagram.com/roberth.estratega', name: 'Instagram', iconTop: 91, textTop: 92.4 },
  { label: 'robazfer', icon: a('/svg/ico-in.svg'), href: 'https://www.linkedin.com/in/robazfer/', name: 'LinkedIn', iconTop: 134.71, textTop: 134.4 },
]

/*
 * ---------- Textos por sección ----------
 * Contenido sin medidas ni saltos de línea de escritorio: lo usa la versión
 * mobile (src/mobile/). El escritorio aún tiene estos textos en su JSX.
 */

export const HEADER = { logo: 'Roberth Estratega', cta: 'COTIZA CONFERENCIAS' }

export const HERO = {
  name: 'R.J. Bazan',
  roles: ['Consultor político', 'Asesor legal', 'Escritor', 'Conferencista'],
  background: a('/img/hero-oficina.webp'),
  /** Mobile (Marca personal-RB-mobile.xd): foto vertical propia. */
  backgroundMobile: a('/img/hero-oficina-mobile.webp'),
  ctaBooks: { label: 'Ver libros', href: '#publicaciones' },
  ctaTalks: { label: 'Cotiza conferencias', href: '#cotizar' },
  /** Mobile: aparece bajo el desplegable de conferencias y abre WhatsApp. */
  ctaSend: 'Solicitar cotización',
}

export const ABOUT = {
  label: 'UNA MIRADA MULTIDIMENSIONAL',
  titleTop: 'Roberth',
  titleBottom: 'Estratega',
  /** Tramos de la frase; los marcados con strong van en negrita. */
  lead: [
    { text: 'Es socio fundador del ' },
    { text: 'GRUPO GOBERNA', strong: true },
    { text: ' y actual ' },
    { text: 'CEO', strong: true },
  ],
  text: 'Su carrera la desarrolla como escritor y conferencista en materia de tecnología, inteligencia y operaciones psicológicas, y Lawfare.',
  ctas: [
    { label: 'LEER MIS ARTÍCULOS', href: '#blog' },
    { label: 'VER MIS LIBROS', href: '#publicaciones' },
  ],
  icon: a('/svg/ico-columnas.svg'),
  background: a('/img/about-bg.webp'),
  photos: [
    { src: a('/img/about-1.webp'), alt: 'R.J. Bazan junto a autoridades y consultores', width: 972, height: 652 },
    { src: a('/img/about-3.webp'), alt: 'R.J. Bazan exponiendo', width: 612, height: 411 },
    { src: a('/img/about-4.webp'), alt: 'R.J. Bazan en un encuentro internacional', width: 1024, height: 769 },
    { src: a('/img/about-2.webp'), alt: 'Conferencia ante un auditorio', width: 888, height: 570 },
  ],
}

/**
 * Pensamiento estratégico · Regret Theory (reemplaza a "El poder se construye
 * con CONOCIMIENTO"). Cada párrafo va partido en las líneas del XD: escritorio
 * respeta los cortes y mobile los une.
 */
export const REGRET = {
  /** Oculta (escritorio y mobile): `true` la vuelve a mostrar tal cual. */
  visible: false,
  label: 'PENSAMIENTO ESTRATÉGICO · REGRET THEORY',
  titleLight: 'El precio de no',
  titleGold: 'arriesgarse',
  theory: 'La Regret Theory',
  theoryNote: '(Teoría del Arrepentimiento)',
  paragraphs: [
    ['Plantea que nuestras decisiones también están condicionadas', 'por la posibilidad de lamentar aquello que nunca intentamos.'],
    [
      'Como fundador y CEO de Grupo Goberna, he aprendido que el',
      'liderazgo exige discernir entre la prudencia necesaria y la',
      'indecisión que limita las oportunidades.',
    ],
    [
      'Invertir, innovar y expandir horizontes requiere visión estratégica,',
      'rigor en la evaluación del riesgo y determinación para actuar en',
      'escenarios de incertidumbre.',
    ],
    ['Prefiero asumir las consecuencias de una decisión fundamentada', 'antes que permitir que el temor al error determine mi futuro.'],
  ],
  quote: ['El fracaso puede costarnos dinero.', 'La indecisión puede costarnos'],
  quoteGold: 'el futuro.',
  background: a('/img/capitolio.webp'),
  quoteOpen: a('/svg/comilla-abre.svg'),
  quoteClose: a('/svg/comilla-cierra.svg'),
  /** XD del 25/11: el nombre en texto reemplaza a la firma manuscrita bajo la cita. */
  author: 'R.J. BAZAN',
}

export const EXPERIENCE_INTRO = {
  label: 'TRAYECTORIA ESTRATÉGICA',
  title: 'Experiencia aplicada donde la decisión importa',
  areas: [
    'Consultoría política',
    'Estrategia',
    'Gobierno',
    'Campañas electorales',
    'Inteligencia',
    'Operaciones psicológicas',
    'Trabajo internacional',
    'Producción de conocimiento',
  ],
  cta: { label: 'CONVERSAR SOBRE UN PROYECTO', href: '#conversemos' },
}

export const BOOKS_INTRO = {
  label: 'PUBLICACIONES · LIBROS FÍSICOS',
  title: 'Ideas que se convierten en libros.',
  text: 'Una producción editorial especializada en estrategia política, campañas electorales, inteligencia, comunicación y los nuevos escenarios de disputa por el poder.',
  background: a('/img/pilares.webp'),
}

/**
 * Banner de preventa de "La Orden del Susurro" (LANDING-RB-1920X1080, XD del
 * 25/11), entre Experiencia y Publicaciones. La compra va por WhatsApp con el
 * formato ya elegido, y solo después de aceptar la condición.
 */
export const SUSURRO = {
  title: 'La Orden del Susurro',
  price: 'US$ 20',
  oldPrice: 'US$ 35',
  details: [
    'Preventa del 15 al 30 de noviembre · Libro\u00a0físico · Entrega 15 de diciembre Incluye',
    'las siete cartas y tu número de iniciado · Alumnos de Goberna: audiolibro gratis',
  ],
  pact: ['Acepto este conocimiento con una sola condición: no dañar', 'jamás a otro.'],
  pactHint: 'Acepta la condición para continuar con tu compra.',
  /** Solo se vende en físico: la versión digital se descartó. */
  buy: { label: 'Comprar físico', format: 'físico' },
  noteGold: 'R.J. Bazan no es el autor de este libro:',
  note: [
    ' es su compilador. Consultor político, asesor legal y fundador de',
    'Goberna. Autor de Guerra Electoral y Manual de Operaciones Psicológicas y Psicosociales, entre otros.',
  ],
  background: a('/img/susurro-bg.webp'),
  /** Escritorio: los libros (PNG del diseño, con transparencia) en su propia capa sobre el fondo. */
  books: a('/img/susurro-libros.webp'),
  /** Mobile y tablet: recorte del fondo alrededor del pedestal; los libros van encima en su capa. */
  backgroundMobile: a('/img/susurro-bg-mobile.webp'),
  /** Textura de niebla en mosaico horizontal (sin costura) para la niebla animada. */
  fog: a('/img/susurro-niebla.webp'),
  booksAlt: 'Portada y contraportada de La Orden del Susurro: las técnicas prohibidas de la hermandad que domina la mente humana, de R.J. Bazan',
}

/** Mensaje de WhatsApp para comprar La Orden del Susurro en el formato dado. */
export const susurroOrderUrl = (format: string) =>
  `${WHATSAPP_URL}?text=${encodeURIComponent(`Hola, quiero comprar en preventa "La Orden del Susurro" en formato ${format}.`)}`

/** Portada de un libro del carrusel. */
/** Versión de las portadas reemplazadas con el mismo nombre (el navegador las guarda 4 h): cambia la URL. */
const COVER_VERSION: Record<string, number> = { 'libro-psyops': 2 }
export const bookCover = (book: Book) => a(`/img/${book.cover}.webp`) + (COVER_VERSION[book.cover] ? `?v=${COVER_VERSION[book.cover]}` : '')

export const AUDIOBOOKS_INTRO = {
  label: 'PUBLICACIONES · AUDIOLIBROS',
  title: 'El conocimiento también se escucha.',
  text: 'Una forma de explorar ideas, ampliar perspectivas y profundizar en el pensamiento político y estratégico.',
  cta: 'CONOCER PUBLICACIÓN',
}

export const TALKS = {
  label: 'PENSAMIENTO EN VOZ ALTA',
  titleLight: 'Ideas que salen del',
  titleGold: 'escritorio.',
  text: 'Conferencias, medios, masterclasses y espacios especializados donde comparte análisis y herramientas para comprender los nuevos escenarios del poder y la toma de decisiones.',
  cta: { label: 'Cotiza conferencias', href: '#cotizar' },
  background: a('/img/conferencias.webp'),
}

/** Formulario "Cotiza conferencias": cualquier enlace a #cotizar lo abre. */
export const QUOTE = {
  anchor: '#cotizar',
  label: 'COTIZA CONFERENCIAS',
  titleLight: 'Llevemos las ideas',
  titleGold: 'a tu escenario.',
  text: 'Cuéntanos sobre tu evento y preparamos una propuesta a la medida de tu audiencia.',
  /** Las mismas conferencias del desplegable del banner y de la columna CONFERENCIAS del pie. */
  conferences: FOOTER_COLUMNS.find((col) => col.title === 'CONFERENCIAS')?.links ?? [],
  eventTypes: ['Conferencia magistral', 'Masterclass', 'Panel o foro', 'Entrevista o medio', 'Formación in-company'],
  modalities: ['Presencial', 'Virtual', 'Híbrido'],
  submit: 'COTIZA CONFERENCIAS',
  note: 'Al enviar se abrirá WhatsApp con tu solicitud lista para mandar.',
}

export const CONTACT = {
  label: 'CONVERSEMOS',
  leadStrong: 'Cuando la decisión importa,',
  lead: 'comprender mejor cambia el resultado.',
  cta: 'SOLICITAR UNA CONVERSACIÓN ESTRATÉGICA',
  portrait: a('/img/contacto-conferencia.webp'),
}

export const FOOTER = {
  signature: a('/svg/firma-footer.svg'),
  qr: a('/img/qr.png'),
  /** Destino de cada columna del pie. */
  columnHref: { CONFERENCIAS: '#conferencias', LIBROS: '#publicaciones' } as Record<string, string>,
}

/** Cada libro de la columna LIBROS del pie lleva a su ficha en la librería. */
const FOOTER_BOOKS: Record<string, string> = {
  'El poder de la oratoria e imagen política': LIBRO + 'el-poder-de-la-oratoria-e-imagen-politica/',
  'Lawfare guerra jurídica en la política': LIBRO + 'lawfare-guerra-juridica-en-la-politica/',
  'Manual de operaciones Psicológicas': LIBRO + 'psyops-ii-edicion/',
  'Manual del consultor político': LIBRO + 'manual-del-consultor-politico/',
}

/** Destino de un enlace del pie: la ficha del libro o, si no, la sección de su columna. */
export const footerLinkHref = (column: string, link: string) =>
  (column === 'LIBROS' && FOOTER_BOOKS[link]) || FOOTER.columnHref[column]

export const WHATSAPP_ICON = a('/img/whatsapp.webp')
