import { useState } from 'react'
import { Link, useNavigate } from 'react-router-dom'
import { useDatos } from '../lib/datos'
import { faltan } from '../lib/faltan'
import { esAndroid, esIphone, estaInstalada } from '../lib/plataforma'
import type { Deseo, Persona } from '../lib/supabase'
import { Avatar, Foto, Logo, Menu } from '../ui/piezas'
import { Icono } from '../ui/Icono'

export default function Inicio() {
  const { yo, familia, pendientes } = useDatos()
  const conBanner = pendientes.length > 0 || (!estaInstalada && (esIphone || esAndroid))
  return (
    <main className={conBanner ? 'pantalla con-menu inicio con-banner' : 'pantalla con-menu inicio'}>
      <header className="barra">
        <Logo />
        <Link to="/cuenta" aria-label="Mi cuenta">
          <Avatar nombre={yo.name} foto={yo.avatar_url} tam={40} />
        </Link>
      </header>
      {pendientes.length > 0 ? <BannerPendiente deseos={pendientes} /> : conBanner && <BannerInstalar />}
      <div className="portada">
        <h1 className="titulo" style={{ fontSize: 40 }}>
          <b>Los deseos</b>
          <br />
          de la familia
        </h1>
        {!conBanner && <p className="sub">Toca una lista para verla.</p>}
      </div>
      <Abanico familia={familia} yo={yo.id} />
      <Menu />
    </main>
  )
}

function BannerPendiente({ deseos }: { deseos: Deseo[] }) {
  const d = deseos[0]
  const datos = faltan(d)
  return (
    <Link to={`/completar/${d.id}`} className="banner pendiente">
      <span className="banner-icono">
        <Foto src={d.image_url} />
        <em>{deseos.length}</em>
      </span>
      <span className="banner-texto">
        <b>{deseos.length === 1 ? 'Tienes 1 deseo por completar' : `Tienes ${deseos.length} deseos por completar`}</b>
        <span>
          {[d.title, d.store].filter(Boolean).join(' · ')}. {datos.texto}
        </span>
      </span>
      <Icono nombre="derecha" tam={16} grosor={2.4} />
    </Link>
  )
}

function BannerInstalar() {
  return (
    <Link to="/guia" className="banner">
      <span className="banner-icono">
        <Icono nombre="instalar" grosor={2} />
      </span>
      <span className="banner-texto">
        <b>Instala Wishnest en tu móvil</b>
        <span>Así podrás añadir deseos desde las tiendas.</span>
      </span>
      <Icono nombre="derecha" tam={16} grosor={2.4} />
    </Link>
  )
}

function Abanico({ familia, yo }: { familia: Persona[]; yo: string }) {
  const navegar = useNavigate()
  const [centro, setCentro] = useState(0)
  const actual = familia[centro]
  const total = familia.length

  const nombre = (p: Persona) => (p.id === yo ? 'Mi lista' : p.name)
  const pose = (i: number) => {
    // 0 en el centro, 1 a la derecha, -1 a la izquierda; el resto queda detrás.
    const hueco = (i - centro + total) % total
    const lado = hueco === 0 ? 0 : hueco === 1 ? 1 : hueco === total - 1 ? -1 : 0
    if (hueco === 0) return { zIndex: 3, transform: 'translate(-50%, -50%)' }
    return {
      zIndex: lado ? 1 : 0,
      transform: `translate(calc(-50% + ${lado * 116}px), calc(-50% + 14px)) rotate(${lado * 11}deg)`,
    }
  }

  return (
    <>
      <div className="abanico">
        {familia.map((p, i) => (
          <button
            key={p.id ?? p.name}
            aria-label={p.id === yo ? 'Mi lista' : `La lista de ${p.name}`}
            aria-current={i === centro || undefined}
            style={pose(i)}
            onClick={() => (i !== centro ? setCentro(i) : p.id && navegar(`/lista/${p.id}`))}
          >
            {p.avatar_url ? (
              <Foto src={p.avatar_url} />
            ) : (
              <span className="abanico-inicial">
                <Avatar nombre={p.name} tam={72} />
                {!p.id && 'Aún no se ha unido'}
              </span>
            )}
            <span className="abanico-nombre">
              {nombre(p)}
              {!p.id && p.avatar_url && <small>Aún no se ha unido</small>}
            </span>
          </button>
        ))}
      </div>
      {actual.id ? (
        <Link to={`/lista/${actual.id}`} className="boton auto">
          {actual.id === yo ? 'Ver mi lista' : `Ver la lista de ${actual.name}`}
        </Link>
      ) : (
        <span className="boton auto" aria-disabled="true">
          Ver la lista de {actual.name}
        </span>
      )}
    </>
  )
}
