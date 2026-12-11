import { StrictMode, type ComponentType } from 'react'
import { createRoot } from 'react-dom/client'
import '@fontsource/montserrat/500.css'
import '@fontsource/montserrat/600.css'
import '@fontsource/montserrat/700.css'
import '@fontsource/montserrat/800.css'
import '@fontsource-variable/inter/opsz.css'
import '@fontsource-variable/inter/opsz-italic.css'
import '@fontsource/bodoni-moda/400-italic.css'
import '@fontsource-variable/bodoni-moda/opsz.css'
import './index.css'
import App from './App.tsx'
import { initDesignScale } from './scale.ts'
import { loadBravoArticles } from './bravo.ts'
import { initAnalytics } from './analytics.ts'

initAnalytics()

const mount = (Root: ComponentType) =>
  createRoot(document.getElementById('root')!).render(
    <StrictMode>
      <Root />
    </StrictMode>,
  )

// /libreria/… es la tienda de Goberna Editorial: página aparte, sin el lienzo escalado de la landing.
if (/^\/libreria(\/|$)/.test(location.pathname)) {
  void import('./libreria/Libreria.tsx').then((m) => mount(m.default))
} else {
  initDesignScale()
  void loadBravoArticles()
  mount(App)
}
