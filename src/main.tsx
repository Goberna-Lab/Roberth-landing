import { StrictMode } from 'react'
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

initDesignScale()
initAnalytics()
void loadBravoArticles()

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
