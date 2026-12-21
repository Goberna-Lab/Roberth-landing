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

/** Flecha diagonal ↗ de enlace externo. */
export const ExternalArrow = ({ size = 16, className }: P) => svg(size, className, '0 0 24 24', <path d="M7 17 17 7M8 7h9v9" />)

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

/** Logotipo «amazon» con la sonrisa naranja de la «a» a la «z»; en blanco, o con `ink` en el color del texto. */
export const AmazonLogo = ({ size = 84, className, ink }: P & { ink?: boolean }) => (
  <svg width={size} height={size * 0.3} viewBox="0 0 100 30" className={className} aria-hidden="true" focusable="false">
    <text x="1" y="19" textLength="97" lengthAdjust="spacingAndGlyphs" fontFamily="Arial, Helvetica, sans-serif" fontWeight="700" fontSize="25" fill={ink ? 'currentColor' : '#fff'}>
      amazon
    </text>
    <path d="M6 22.5c17 7.4 39 7.4 57 0.6" fill="none" stroke="#ff9900" strokeWidth="3" strokeLinecap="round" />
    <path d="M57.5 20.4l6.2 2.4-2.6 5.9" fill="none" stroke="#ff9900" strokeWidth="2.8" strokeLinecap="round" strokeLinejoin="round" />
  </svg>
)

const HOTMART_LLAMA = 'M3038 7331 c-482 -191 -850 -603 -1132 -1267 -50 -119 -87 -214 -227 -598 -64 -177 -127 -296 -169 -324 -39 -27 -89 -25 -121 4 -65 59 -45 271 50 502 23 57 26 74 16 82 -33 27 -374 -408 -552 -705 -433 -721 -668 -1496 -667 -2200 0 -300 37 -526 130 -805 235 -703 769 -1277 1450 -1559 531 -220 1115 -257 1669 -105 912 250 1623 995 1829 1916 77 342 86 770 26 1199 -74 531 -259 1107 -509 1584 -142 272 -215 371 -201 275 3 -19 5 -78 5 -130 0 -72 -5 -103 -18 -128 -26 -47 -72 -72 -135 -72 -74 0 -122 27 -154 87 -30 56 -37 84 -78 305 -51 280 -108 437 -216 599 -86 129 -318 349 -368 349 -20 0 -20 4 4 -82 60 -216 17 -444 -94 -501 -193 -100 -460 179 -573 601 -24 89 -27 114 -27 292 -1 173 2 206 23 290 32 126 62 206 122 318 27 51 49 97 49 102 0 18 -33 10 -132 -29z m-103 -3316 c44 -3 121 -16 171 -29 337 -91 602 -306 759 -618 88 -175 125 -334 125 -537 0 -512 -321 -958 -808 -1121 -237 -79 -516 -81 -747 -4 -418 138 -726 494 -801 925 -22 127 -15 380 15 490 134 510 551 861 1066 899 50 3 101 5 115 4 14 -2 61 -6 105 -9z'

/** Llama de Hotmart en el color del texto. */
export const HotmartMark = ({ size = 24, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 560 760" className={className} aria-hidden="true" focusable="false">
    <path transform="matrix(.1 0 0 -.1 0 760)" fill="currentColor" d={HOTMART_LLAMA} />
  </svg>
)

/**
 * Logo de WhatsApp (glifo de simple-icons): a color, globo verde con el aro y el teléfono en blanco;
 * con `mono`, solo el glifo en el color del texto (para fondos verdes).
 */
export const WhatsAppMark = ({ size = 20, className, mono }: P & { mono?: boolean }) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    {!mono && (
      <>
        <circle cx="12.05" cy="11.9" r="11.8" fill="#25d366" />
        <path d="M1.9 17.6.06 24l6.5-1.7Z" fill="#25d366" />
      </>
    )}
    <path fill={mono ? 'currentColor' : '#fff'} d="M17.47 14.38c-.3-.15-1.76-.87-2.03-.97-.27-.1-.47-.15-.67.15-.2.3-.77.97-.94 1.16-.17.2-.35.22-.64.08-.3-.15-1.26-.46-2.39-1.48-.88-.79-1.48-1.76-1.65-2.06-.17-.3-.02-.46.13-.6.13-.14.3-.35.45-.52.15-.18.2-.3.3-.5.1-.2.05-.37-.03-.52-.07-.15-.67-1.61-.92-2.2-.24-.58-.49-.5-.67-.51h-.57c-.2 0-.52.07-.79.37-.27.3-1.04 1.02-1.04 2.48s1.07 2.88 1.21 3.07c.15.2 2.1 3.2 5.08 4.49.71.31 1.26.49 1.7.63.71.22 1.36.19 1.87.12.57-.09 1.76-.72 2-1.42.25-.69.25-1.29.18-1.41-.08-.13-.28-.2-.57-.35m-5.42 7.4h-.01a9.87 9.87 0 0 1-5.03-1.38l-.36-.21-3.74.98 1-3.65-.24-.37a9.86 9.86 0 0 1-1.51-5.26c0-5.45 4.44-9.88 9.89-9.88 2.64 0 5.12 1.03 6.99 2.9a9.83 9.83 0 0 1 2.89 6.99c0 5.45-4.44 9.88-9.89 9.88m8.41-18.3A11.82 11.82 0 0 0 12.05 0C5.5 0 .16 5.34.16 11.89c0 2.1.55 4.14 1.59 5.95L.06 24l6.3-1.65a11.88 11.88 0 0 0 5.68 1.45h.01c6.55 0 11.89-5.34 11.89-11.89a11.82 11.82 0 0 0-3.48-8.41Z" />
  </svg>
)

/** Marca de Spotify: círculo verde con tres ondas. */
export const SpotifyMark = ({ size = 28, className }: P) => (
  <svg width={size} height={size} viewBox="0 0 24 24" className={className} aria-hidden="true" focusable="false">
    <circle cx="12" cy="12" r="12" fill="#1ed760" />
    <path d="M6.3 9.2c3.9-1.2 8.3-.9 11.5 1M6.9 12.3c3.2-.9 6.8-.6 9.6.9M7.6 15.2c2.6-.6 5.3-.4 7.5.8" fill="none" stroke="#000" strokeWidth="1.8" strokeLinecap="round" />
  </svg>
)
