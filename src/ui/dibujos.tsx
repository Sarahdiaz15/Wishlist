// Dibujos de móviles para la guía. Todo es decorativo: el texto de cada paso lo explica.
import type { CSSProperties, ReactNode } from 'react'
import { Icono, type NombreIcono } from './Icono'
import { Logo } from './piezas'
import './dibujos.css'

/** Izquierda, arriba, ancho, alto y redondeo de lo que hay que tocar. */
type Anillo = [number, number, number, number, number?]
type Sistema = 'android' | 'iphone'

function Movil({ ios, anillo, children }: { ios?: boolean; anillo?: Anillo; children: ReactNode }) {
  return (
    <div className="movil" aria-hidden="true">
      {children}
      {anillo && (
        <span
          className="anillo"
          style={{ left: anillo[0], top: anillo[1], width: anillo[2], height: anillo[3], borderRadius: anillo[4] ?? 999 }}
        />
      )}
      <span className={ios ? 'camara isla' : 'camara'} />
    </div>
  )
}

const Marca = ({ tam }: { tam: number }) => (
  <img src="/icon-192.png" alt="" width={tam} height={tam} style={{ borderRadius: tam * 0.28 }} />
)

const web = window.location.host

function Pagina({ sistema }: { sistema: Sistema }) {
  return (
    <>
      <div className="d-pagina" style={{ top: sistema === 'android' ? 64 : 26 }}>
        <Logo tam={16} />
        <div className="d-titulo">
          <b>Los deseos</b>
          <br />
          de la familia
        </div>
        <div className="d-cartas">
          <i />
          <i />
          <i />
        </div>
      </div>
      {sistema === 'android' ? (
        <div className="d-chrome">
          <span>{web}</span>
          <Icono nombre="menuAndroid" tam={18} grosor={2} />
        </div>
      ) : (
        <div className="d-safari">
          <span>{web}</span>
          <div>
            {(['volver', 'derecha', 'compartirIos', 'pestanas', 'cuadro'] as NombreIcono[]).map((i) => (
              <Icono key={i} nombre={i} tam={15} grosor={2} />
            ))}
          </div>
        </div>
      )}
    </>
  )
}

export function DibujoNavegador({ sistema, abierto, anillo }: { sistema: Sistema; abierto?: 'menu' | 'instalar'; anillo: Anillo }) {
  return (
    <Movil ios={sistema === 'iphone'} anillo={anillo}>
      <Pagina sistema={sistema} />
      {abierto && <div className="d-sombra" />}
      {abierto === 'menu' && (
        <div className="d-menu">
          <span>Nueva pestaña</span>
          <span>Historial</span>
          <span>Descargas</span>
          <b>Añadir a pantalla de inicio</b>
          <span>Compartir…</span>
          <span>Ajustes</span>
        </div>
      )}
      {abierto === 'instalar' && (
        <div className="d-instalar">
          <b>Instalar aplicación</b>
          <span>
            <Marca tam={28} />
            Wishnest
          </span>
          <em>
            <span>Cancelar</span>
            <span>Instalar</span>
          </em>
        </div>
      )}
    </Movil>
  )
}

const COLORES = ['#D6E4FF', '#FFE1D6', '#D8F5DD', '#EEE', '#FFF1B5', '#D6E4FF', '#EEE']

export function DibujoApps({ ios }: { ios?: boolean }) {
  return (
    <Movil ios={ios}>
      <div className="d-fondo" />
      <div className="d-apps">
        {COLORES.map((c, i) => (
          <i key={i} style={{ background: c }} />
        ))}
        <Marca tam={30} />
      </div>
    </Movil>
  )
}

function Producto({ sistema }: { sistema: Sistema }) {
  const android = sistema === 'android'
  return (
    <div className="d-producto">
      <header>
        <b>{android ? 'ZARA' : 'SEPHORA'}</b>
        <Icono nombre={android ? 'compartirAndroid' : 'compartirIos'} tam={16} grosor={2} />
      </header>
      <div className="d-prenda">
        {android ? (
          <svg width="70" height="110" viewBox="0 0 70 110">
            <path d="M24 4h22l4 14-8 8 18 80H10l18-80-8-8z" fill="#C9B79C" />
          </svg>
        ) : (
          <svg width="60" height="110" viewBox="0 0 60 110">
            <rect x="22" y="4" width="16" height="26" rx="4" fill="#43302E" />
            <rect x="10" y="30" width="40" height="76" rx="10" fill="#D9C3A8" />
          </svg>
        )}
      </div>
      <span>{android ? 'Vestido de lino' : 'Sérum hidratante'}</span>
      <strong>{android ? '39,95 €' : '32,00 €'}</strong>
      <footer>AÑADIR</footer>
    </div>
  )
}

export function DibujoProducto({ sistema, anillo }: { sistema: Sistema; anillo?: Anillo }) {
  return (
    <Movil ios={sistema === 'iphone'} anillo={anillo}>
      <Producto sistema={sistema} />
    </Movil>
  )
}

function Contacto({ nombre, color }: { nombre: string; color?: string }) {
  return (
    <span>
      {color ? <i style={{ background: color }} /> : <Marca tam={34} />}
      {color ? nombre : <b>{nombre}</b>}
    </span>
  )
}

export function DibujoCompartir({ sistema, instalar, anillo }: { sistema: Sistema; instalar?: boolean; anillo: Anillo }) {
  if (sistema === 'android') {
    return (
      <Movil anillo={anillo}>
        <Producto sistema="android" />
        <div className="d-sombra" />
        <div className="d-hoja" style={{ height: 150 }}>
          <hr />
          <p>Compartir</p>
          <div className="d-contactos">
            <Contacto nombre="Wishnest" />
            <Contacto nombre="Mensajes" color="#D6E4FF" />
            <Contacto nombre="Correo" color="#FFE1D6" />
            <Contacto nombre="Copiar" color="#EEE" />
          </div>
        </div>
      </Movil>
    )
  }
  const filas: [string, boolean][] = instalar
    ? [['Copiar', false], ['Añadir a pantalla de inicio', true], ['Añadir a favoritos', false]]
    : [['Copiar', false], ['Añadir a favoritos', false], ['Wishnest', true]]
  return (
    <Movil ios anillo={anillo}>
      {instalar ? <Pagina sistema="iphone" /> : <Producto sistema="iphone" />}
      <div className="d-sombra" />
      <div className="d-hoja d-ios" style={{ top: instalar ? 64 : 92 }}>
        <div className="d-contactos">
          <Contacto nombre="AirDrop" color="#D6E4FF" />
          <Contacto nombre="Mensajes" color="#D8F5DD" />
          <Contacto nombre="Mail" color="#D6E4FF" />
          <Contacto nombre="Notas" color="#FFF1B5" />
        </div>
        <div className="d-lista">
          {filas.map(([t, b]) => (
            <div key={t} style={{ fontWeight: b ? 700 : 400 }}>
              {t}
              <i style={b ? { background: '#43302E' } : undefined} />
            </div>
          ))}
        </div>
      </div>
    </Movil>
  )
}

export function DibujoAtajo({ anillo }: { anillo: Anillo }) {
  return (
    <Movil ios anillo={anillo}>
      <div className="d-fondo" style={{ background: '#F2F2F7' }} />
      <div className="d-atajo">
        <Marca tam={44} />
        <b>Wishnest</b>
        <span>Aparecerá al tocar Compartir</span>
        <em>Añadir atajo</em>
      </div>
    </Movil>
  )
}

export function DibujoFormulario(p: { tienda: string; precio: string; dato: string; falta: string; ios?: boolean }) {
  const campo = (top: number, nombre: string, valor: string, estilo?: CSSProperties) => (
    <div className="d-campo" style={{ top }}>
      {nombre}
      <span style={estilo}>{valor}</span>
    </div>
  )
  return (
    <Movil ios={p.ios} anillo={[6, 153, 152, 32, 10]}>
      <div className="d-fondo" style={{ background: '#FFF9DD' }} />
      <div className="d-casi">
        Casi <b>listo</b>
      </div>
      {campo(58, 'Tienda', p.tienda)}
      {campo(100, 'Precio', p.precio)}
      {campo(142, p.dato, p.falta, { borderColor: '#43302E', fontWeight: 700 })}
      <div className="d-guardar">Guardar</div>
    </Movil>
  )
}
