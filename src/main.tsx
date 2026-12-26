import { StrictMode, useLayoutEffect } from 'react'
import { createRoot } from 'react-dom/client'
import { BrowserRouter, useLocation } from 'react-router-dom'
import './index.css'
import App from './App.tsx'
import { aplicarVersionNueva, vigilarVersiones } from './lib/actualizar.ts'
import { Avisos } from './lib/avisos.tsx'
import { pantallaDeFondo } from './lib/fondo.ts'

/** Cada pantalla empieza arriba. Abrir o cerrar el panel de Mi cuenta no mueve la de debajo. */
function AlPrincipio() {
  const pantalla = pantallaDeFondo(useLocation())
  useLayoutEffect(() => {
    window.scrollTo(0, 0)
    aplicarVersionNueva()
  }, [pantalla])
  return null
}

vigilarVersiones()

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
