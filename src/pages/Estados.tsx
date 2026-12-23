import { BotonVolver, Logo, Menu, Titulo, Trama } from '../ui/piezas'
import { Icono } from '../ui/Icono'

export function Arranque() {
  return (
    <main className="pantalla estado arranque" role="status" aria-label="Cargando Wishnest">
      <Trama />
      <img src="/icon-192.png" alt="" />
      <Logo tam={34} />
      <div className="puntos" aria-hidden="true">
        <i />
        <i />
        <i />
      </div>
    </main>
  )
}

export function SinDatos({ sinInternet, reintentar }: { sinInternet: boolean; reintentar: () => void }) {
  return (
    <main className="pantalla estado">
      <Logo tam={24} />
      <span className="estado-icono">
        <Icono nombre={sinInternet ? 'sinred' : 'nube'} tam={42} grosor={1.6} />
      </span>
      {sinInternet ? (
        <Titulo fina="Sin" negrita="conexión" tam={32} />
      ) : (
        <Titulo fina="No disponible" negrita="ahora mismo" tam={32} />
      )}
      <p className="sub">
        {sinInternet
          ? 'Parece que no tienes internet. Revisa el wifi o los datos y vuelve a intentarlo.'
          : 'Estamos teniendo un problema para cargar Wishnest. Inténtalo de nuevo en unos minutos.'}
      </p>
      <button className="boton auto" onClick={reintentar}>
        Reintentar
      </button>
    </main>
  )
}

export function CargandoLista() {
  const tarjeta = (alto: number) => (
    <div className="tarjeta-caja" style={{ paddingBottom: 22 }}>
      <div className="hueso" style={{ height: alto }} />
      <div className="hueso" style={{ height: 14, width: '80%', margin: '10px 0' }} />
      <div className="hueso" style={{ height: 20, width: '45%' }} />
    </div>
  )
  return (
    <main className="pantalla con-menu lista" aria-busy="true">
      <div className="barra">
        <BotonVolver a="/" />
        <span className="hueso" style={{ width: 44, height: 44, borderRadius: '50%' }} />
      </div>
      <p role="status" className="sub" style={{ marginTop: 18 }}>
        Cargando deseos…
      </p>
      <div className="columnas">
        <div>
          {tarjeta(206)}
          {tarjeta(140)}
        </div>
        <div>
          {tarjeta(140)}
          {tarjeta(206)}
        </div>
      </div>
      <Menu />
    </main>
  )
}

