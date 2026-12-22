import { StrictMode } from 'react'
import { createRoot } from 'react-dom/client'
/* Tipografías autoalojadas (SIL OFL 1.1): sin peticiones a Google Fonts. */
import '@fontsource/inter/400.css'
import '@fontsource/inter/500.css'
import '@fontsource/inter/600.css'
import '@fontsource/inter/700.css'
import '@fontsource/spectral/300.css'
import '@fontsource/spectral/400.css'
import '@fontsource/spectral/500.css'
import '@fontsource/spectral/600.css'
import '@fontsource/spectral/300-italic.css'
import '@fontsource/spectral/400-italic.css'
import './index.css'
import App from './App.tsx'
import './plantilla.css' // después de App.css: el marco común manda

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <App />
  </StrictMode>,
)
