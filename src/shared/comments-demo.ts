// Comentarios de MUESTRA para revisar el diseño del hilo (XD "blog", sección
// "La conversación continúa"). Solo se usan en desarrollo y con `?demo=comentarios`
// (ver COMMENTS_DEMO en config.ts): nunca se publican en el sitio real.
// Cuando exista la API de comentarios de Bravo, el hilo leerá de ahí, por artículo.

export type ThreadReply = {
  id: string
  author: string
  /** Minutos desde que se publicó (para "Hace 2 horas"). */
  minutesAgo: number
  text: string
  likes: number
  isAuthor?: boolean
  /** El lector que mira ya dio «Me aporta» (solo con sesión de Google). */
  likedByMe?: boolean
}

export type ThreadComment = {
  id: string
  author: string
  minutesAgo: number
  text: string
  likes: number
  /** "Destacado por el autor". */
  featured?: boolean
  likedByMe?: boolean
  replies: ThreadReply[]
}

const NAMES = ['Carlos Mendoza', 'Lucía Paredes', 'Marco Quispe', 'Andrea Salas', 'Diego Rojas', 'Valeria Núñez']

const TEXTS = [
  'Interesante distinción entre operaciones psicológicas y guerra cognitiva. Me parece clave la idea de que no toda la influencia busca lo mismo: unas acciones apuntan a provocar una conducta concreta, mientras que la guerra cognitiva actúa sobre la interpretación, la confianza y la toma de decisiones.',
  'Lo más valioso del artículo es que evita confundir dos conceptos que suele mezclarse en el debate público. Entender cómo un mensaje pasa de informar a moldear percepciones ayuda a leer con mayor criterio los entornos digitales y los conflictos informativos contemporáneos.',
  'Me quedo con la advertencia sobre atribuir todo a una operación deliberada. A veces es comportamiento espontáneo de las personas y no una campaña coordinada.',
  '¿Podrías profundizar en cómo se mide si una operación de influencia logró su objetivo? Quedé con la duda sobre la diferencia entre alcance y efecto.',
]

/** Hilo de muestra: 12 comentarios en total, el primero destacado y con respuesta del autor. */
export function demoThread(): { total: number; comments: ThreadComment[] } {
  const comments: ThreadComment[] = Array.from({ length: 12 }, (_, i) => ({
    id: `demo-${i + 1}`,
    author: NAMES[i % NAMES.length],
    minutesAgo: i === 0 ? 120 : 120 + i * 540,
    text: TEXTS[i % TEXTS.length],
    likes: Math.max(0, 8 - i),
    featured: i === 0,
    replies:
      i === 0
        ? [
            {
              id: 'demo-1-r1',
              author: 'R.J. Bazán',
              minutesAgo: 60,
              text: 'Gracias por tu aporte. Precisamente, distinguir los objetivos y mecanismos de cada enfoque permite comprender mejor cómo influyen en la percepción, la confianza y la toma de decisiones.',
              likes: 12,
              isAuthor: true,
            },
          ]
        : [],
  }))
  return { total: comments.length, comments }
}

/** "Hace 2 horas", "Ayer", "Hace 3 días"… */
export function timeAgo(minutes: number): string {
  if (minutes < 1) return 'Ahora'
  if (minutes < 60) return `Hace ${minutes} min`
  const hours = Math.round(minutes / 60)
  if (hours < 24) return `Hace ${hours} ${hours === 1 ? 'hora' : 'horas'}`
  const days = Math.round(hours / 24)
  if (days === 1) return 'Ayer'
  if (days < 30) return `Hace ${days} días`
  const months = Math.round(days / 30)
  return `Hace ${months} ${months === 1 ? 'mes' : 'meses'}`
}

export function initials(name: string): string {
  const parts = name.replace(/[^\p{L}\s.]/gu, '').split(/[\s.]+/).filter(Boolean)
  return ((parts[0]?.[0] ?? '') + (parts.length > 1 ? parts[parts.length - 1][0] : '')).toUpperCase() || 'T'
}
