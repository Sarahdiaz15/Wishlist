import { StrictMode, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { Avisos } from './lib/avisos.tsx'

/** Cada pantalla empieza arriba. */
function AlPrincipio() {
  const { pathname } = useLocation()
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
  }, [pathname])
  return null
}

createRoot(document.getElementById('root')!).render(
  <StrictMode>
    <BrowserRouter>
      <AlPrincipio />
      <Avisos>
        <App />
      </Avisos>
    </BrowserRouter>
  </StrictMode>,
)
