import { Navigate, Route, Routes, useLocation } from 'react-router-dom'
import { ProveedorDatos } from './lib/datos'
import { pantallaDeFondo } from './lib/fondo'
import { useSesion } from './lib/useSesion'
import { ClaveNueva, CrearCuenta, Entrar, Recuperar } from './pages/Acceso'
import { Anadir, CompletarPendiente, Editar, Importar } from './pages/Anadir'
import { AtajoIphone, Cuenta, MiPerfil } from './pages/Cuenta'
import Detalle from './pages/Detalle'
import { Arranque, CargandoLista, SinDatos } from './pages/Estados'
import Guia from './pages/Guia'
import Inicio from './pages/Inicio'
import Lista from './pages/Lista'
import Regalar from './pages/Regalar'

export default function App() {
  const { sesion, recuperando, caducada, finRecuperar } = useSesion()
  const lugar = useLocation()
  const fondo = pantallaDeFondo(lugar)
  const enCuenta = lugar.pathname === '/cuenta'

  if (sesion === undefined) return <Arranque />
  if (sesion && recuperando) return <ClaveNueva alTerminar={finRecuperar} />
  if (!sesion) {
    return (
      <Routes>
        <Route path="/registro" element={<CrearCuenta />} />
        <Route path="/recuperar" element={<Recuperar />} />
        {/* Conserva la dirección: si venía de compartir, sigue ahí al entrar. */}
        <Route path="*" element={<Entrar caducada={caducada} />} />
      </Routes>
    )
  }
  return (
    <ProveedorDatos
      key={sesion.user.id}
      usuario={sesion.user.id}
      cargando={fondo.startsWith('/lista/') ? <CargandoLista /> : <Arranque />}
      fallo={(sinInternet, reintentar) => <SinDatos sinInternet={sinInternet} reintentar={reintentar} />}
    >
      <div inert={enCuenta}>
        <Routes location={enCuenta ? fondo : lugar}>
          <Route path="/" element={<Inicio />} />
          <Route path="/lista/:id" element={<Lista />} />
          <Route path="/deseo/:id" element={<Detalle />} />
          <Route path="/deseo/:id/editar" element={<Editar />} />
          <Route path="/nuevo" element={<Anadir />} />
          <Route path="/importar" element={<Importar />} />
          <Route path="/completar/:id" element={<CompletarPendiente />} />
          <Route path="/regalar" element={<Regalar />} />
          <Route path="/perfil" element={<MiPerfil usuario={sesion.user} />} />
          <Route path="/atajo" element={<AtajoIphone />} />
          <Route path="/guia" element={<Guia />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </div>
      {enCuenta && <Cuenta fondo={fondo} />}
    </ProveedorDatos>
  )
}
