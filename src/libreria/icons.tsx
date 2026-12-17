/** Íconos de línea de la librería (trazos del XD, color heredado). */
type P = { size?: number; className?: string }

const svg = (size: number, className: string | undefined, vb: string, children: React.ReactNode, fill = 'none') => (
  <svg
    width={size}
    height={size}
    viewBox={vb}
    fill={fill}
    stroke="currentColor"
    strokeWidth={1.7}
    strokeLinecap="round"
    strokeLinejoin="round"
    className={className}
    aria-hidden="true"
    focusable="false"
  >
    {children}
  </svg>
)

export const Truck = ({ size = 20, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <path d="M2 5h12v13H2zM14 10h5l3 4v4h-8" />
    <circle cx="6" cy="19" r="2.4" fill="#fff" />
    <circle cx="18" cy="19" r="2.4" fill="#fff" />
  </>)

export const Share = ({ size = 20, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <circle cx="5" cy="12" r="3" />
    <circle cx="19" cy="5" r="3" />
    <circle cx="19" cy="19" r="3" />
    <path d="M7.7 10.6 16.3 6.4M7.7 13.4l8.6 4.2" />
  </>)

export const Heart = ({ size = 20, className, filled }: P & { filled?: boolean }) =>
  svg(size, className, '0 0 24 24', <path d="M12 20s-8-4.6-8-10.2A4.6 4.6 0 0 1 12 7a4.6 4.6 0 0 1 8 2.8C20 15.4 12 20 12 20Z" fill={filled ? 'currentColor' : 'none'} />)

export const Target = ({ size = 22, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <circle cx="12" cy="12" r="10" />
    <circle cx="12" cy="12" r="6" />
    <circle cx="12" cy="12" r="2" />
  </>)

export const Users = ({ size = 22, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <circle cx="9" cy="7" r="4" />
    <path d="M2 21v-3a7 7 0 0 1 14 0v3M17 4a4 4 0 0 1 0 8m1 3q4 1 4 6" />
  </>)

export const BookOpen = ({ size = 22, className }: P) =>
  svg(size, className, '0 0 24 24', <path d="M12 5Q6 1 2 4v16q5-3 10 1 5-4 10-1V4q-4-3-10 1Zm0 0v16" />)

export const Search = ({ size = 20, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <circle cx="10.5" cy="10.5" r="6.5" />
    <path d="m20 20-4.8-4.8" />
  </>)

export const Bag = ({ size = 22, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <path d="M5 8h14l-1 13H6L5 8Z" />
    <path d="M9 8V6a3 3 0 0 1 6 0v2" />
  </>)

export const Close = ({ size = 18, className }: P) => svg(size, className, '0 0 24 24', <path d="M6 6l12 12M18 6 6 18" />)

export const Chevron = ({ size = 18, className, dir = 'right' }: P & { dir?: 'left' | 'right' | 'down' }) =>
  svg(size, className, '0 0 24 24', <path d={dir === 'left' ? 'm15 5-7 7 7 7' : dir === 'down' ? 'm5 9 7 7 7-7' : 'm9 5 7 7-7 7'} />)

export const External = ({ size = 18, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <path d="M14 4h6v6M20 4l-9 9" />
    <path d="M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" />
  </>)

export const Briefcase = ({ size = 26, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <rect x="3" y="7" width="18" height="13" rx="2" />
    <path d="M9 7V5a1 1 0 0 1 1-1h4a1 1 0 0 1 1 1v2M3 12h18M11 12v2h2v-2" />
  </>)

export const People = ({ size = 26, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <circle cx="12" cy="7" r="3.2" />
    <path d="M5.5 20a6.5 6.5 0 0 1 13 0" />
    <circle cx="4.5" cy="9.5" r="2" />
    <circle cx="19.5" cy="9.5" r="2" />
    <path d="M1.5 17a3.5 3.5 0 0 1 4-3.4M22.5 17a3.5 3.5 0 0 0-4-3.4" />
  </>)

export const Cap = ({ size = 26, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <path d="m12 4 10 5-10 5L2 9l10-5Z" />
    <path d="M6 11v5c2 2 10 2 12 0v-5M22 9v6" />
  </>)

export const Chat = ({ size = 60, className }: P) =>
  svg(size, className, '0 0 64 64', <path d="M32 10c14.4 0 26 9 26 20.5S46.4 51 32 51c-3 0-5.8-.4-8.4-1.1L12 56l3.6-10.2C9.7 42.1 6 36.6 6 30.5 6 19 17.6 10 32 10Z" strokeWidth={2.4} />)

export const Headphones = ({ size = 18, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <path d="M4 15v-3a8 8 0 0 1 16 0v3" />
    <rect x="3" y="14" width="4" height="7" rx="1.5" />
    <rect x="17" y="14" width="4" height="7" rx="1.5" />
  </>)

export const Tablet = ({ size = 16, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <rect x="6" y="3" width="12" height="18" rx="2" />
    <path d="M11 18h2" />
  </>)

export const BookIcon = ({ size = 16, className }: P) =>
  svg(size, className, '0 0 24 24', <path d="M5 4h11a3 3 0 0 1 3 3v13H8a3 3 0 0 1-3-3V4Zm0 13a3 3 0 0 1 3-3h11" />)

export const Play = ({ size = 16, className }: P) =>
  svg(size, className, '0 0 24 24', <path d="M8 5v14l11-7L8 5Z" fill="currentColor" />)

export const Speaker = ({ size = 22, className }: P) =>
  svg(size, className, '0 0 24 24', <>
    <path d="M4 9h4l5-4v14l-5-4H4V9Z" />
    <path d="M16.5 8.5a5 5 0 0 1 0 7M19 6a8.5 8.5 0 0 1 0 12" />
  </>)

export const Check = ({ size = 14, className }: P) => svg(size, className, '0 0 24 24', <path d="m5 12 5 5L19 7" />)

export const FORMAT_ICON = { fisico: BookIcon, ebook: Tablet, audio: Headphones } as const

/** Marca de Amazon (como en btn-amazon del XD): cuadro negro, «a» blanca y sonrisa naranja. */
export const AmazonMark = ({ size = 28, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 32 32" className={className} aria-hidden="true" focusable="false">
    <rect width="32" height="32" rx="7" fill="#111" />
    <text x="16" y="19.5" textAnchor="middle" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="18" fill="#fff">
      a
    </text>
    <path d="M8.6 22.4c4.5 2.5 10.3 2.5 14.8 0" fill="none" stroke="#ff9900" strokeWidth="1.9" strokeLinecap="round" />
    <path d="M21.2 20.9l2.4 1.4-1.1 2.5" fill="none" stroke="#ff9900" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

/** Marca de Spotify: círculo verde con tres ondas. */
export const SpotifyMark = ({ size = 28, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="12" fill="#1ed760" />
    <path d="M6.3 9.2c3.9-1.2 8.3-.9 11.5 1M6.9 12.3c3.2-.9 6.8-.6 9.6.9M7.6 15.2c2.6-.6 5.3-.4 7.5.8" fill="none" stroke="#000" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)
