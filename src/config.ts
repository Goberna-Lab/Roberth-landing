/**
 * IDs de servicios externos. No son secretos (se ven en el HTML publicado).
 * Si un valor queda vacío, ese servicio simplemente no se carga.
 */
export const SERVICES_CONFIG = {
  /**
   * Google Analytics 4: "ID de medición" (G-XXXXXXXXXX).
   * analytics.google.com → Administrar → Flujos de datos → Web.
   *
   * Es el RESPALDO: si en Bravo (Ajustes → SEO y medición) hay un ID de GA4, ese gana
   * (el build lo deja en el HTML). Así el ID se cambia desde el panel, sin código.
   */
  gaMeasurementId: 'G-7YHTJHB5Q4',

  /**
   * Microsoft Clarity (gratis): mapas de calor y grabaciones de sesión.
   * clarity.microsoft.com → Nuevo proyecto → Configuración → ID del proyecto.
   */
  clarityProjectId: '',

  /**
   * Disqus: comentarios en los artículos del blog. Es el "shortname" del sitio
   * (disqus.com/admin/create → "Website Name" → p. ej. "roberthestratega").
   */
  disqusShortname: '',

  /** URL pública con la que Disqus identifica cada artículo. */
  siteUrl: 'https://roberthestratega.com/',
}

/**
 * Vista previa del hilo de comentarios del XD con comentarios de muestra.
 * Solo en desarrollo (`npm run dev`) y con `?demo=comentarios` en la URL; en el
 * sitio publicado siempre es false, así nunca salen comentarios inventados.
 */
export const COMMENTS_DEMO =
  import.meta.env.DEV && new URLSearchParams(location.search).get('demo') === 'comentarios'
