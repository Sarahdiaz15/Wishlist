import { useState, type CSSProperties, type ReactNode } from 'react'
import { useNavigate } from 'react-router-dom'
import { esAndroid, estaInstalada } from '../lib/plataforma'
import { BotonCopiarClave, BotonInstalarAtajo, useClave } from '../ui/Atajo'
import { DibujoApps, DibujoAtajo, DibujoCompartir, DibujoFormulario, DibujoNavegador, DibujoProducto } from '../ui/dibujos'
import { BotonVolver, Trama } from '../ui/piezas'
import { Icono } from '../ui/Icono'

type Paso = { dibujo: ReactNode; texto: ReactNode; conAtajo?: boolean }

const ANDROID: Paso[] = [
  {
    dibujo: <DibujoNavegador sistema="android" anillo={[4, 30, 138, 32]} />,
    texto: <>Abre <b>Chrome</b> y entra en la web de Wishnest.</>,
  },
  {
    dibujo: <DibujoNavegador sistema="android" anillo={[134, 30, 32, 32]} />,
    texto: <>Toca los <b>tres puntitos</b> de arriba a la derecha.</>,
  },
  {
    dibujo: <DibujoNavegador sistema="android" abierto="menu" anillo={[10, 116, 150, 32, 10]} />,
    texto: <>Toca <b>"Añadir a pantalla de inicio"</b>.</>,
  },
  {
    dibujo: <DibujoNavegador sistema="android" abierto="instalar" anillo={[97, 161, 54, 26]} />,
    texto: <>Toca <b>"Instalar"</b>. Wishnest saldrá con el resto de tus apps.</>,
  },
  { dibujo: <DibujoApps />, texto: <><b>¡Ya está!</b> Ahora vamos a añadir tu primer deseo.</> },
  { dibujo: <DibujoProducto sistema="android" />, texto: <>Abre la prenda que te gusta en <b>Zara, Sephora, Bershka…</b></> },
  { dibujo: <DibujoProducto sistema="android" anillo={[132, 26, 32, 32]} />, texto: <>Toca el botón de <b>compartir</b>.</> },
  { dibujo: <DibujoCompartir sistema="android" anillo={[4, 183, 50, 58, 14]} />, texto: <>Busca <b>Wishnest</b> y tócalo.</> },
  {
    dibujo: <DibujoFormulario tienda="Zara" precio="39,95 €" dato="Talla" falta="Falta la talla" />,
    texto: <>Si falta algo, como la <b>talla</b>, rellénalo y toca <b>Guardar</b>.</>,
  },
]

const IPHONE: Paso[] = [
  {
    dibujo: <DibujoNavegador sistema="iphone" anillo={[4, 227, 156, 30, 12]} />,
    texto: <>Abre <b>Safari</b> y entra en la web de Wishnest.</>,
  },
  {
    dibujo: <DibujoNavegador sistema="iphone" anillo={[68, 256, 28, 28]} />,
    texto: <>Toca el botón de <b>compartir</b>: el cuadrado con la flecha.</>,
  },
  {
    dibujo: <DibujoCompartir sistema="iphone" instalar anillo={[4, 155, 156, 30, 10]} />,
    texto: <>Baja y toca <b>"Añadir a pantalla de inicio"</b>.</>,
  },
  {
    dibujo: <DibujoAtajo anillo={[14, 172, 136, 38, 12]} />,
    texto: <>Copia tu clave, toca <b>"Instalar el atajo"</b> y pégala cuando te la pida.</>,
    conAtajo: true,
  },
  { dibujo: <DibujoApps ios />, texto: <><b>¡Ya está!</b> Ahora vamos a añadir tu primer deseo.</> },
  { dibujo: <DibujoProducto sistema="iphone" />, texto: <>Abre el producto que te gusta en <b>Sephora, Zara, Bershka…</b></> },
  { dibujo: <DibujoProducto sistema="iphone" anillo={[132, 26, 32, 32]} />, texto: <>Toca el botón de <b>compartir</b>.</> },
  { dibujo: <DibujoCompartir sistema="iphone" anillo={[4, 209, 156, 30, 10]} />, texto: <>Baja y toca <b>Wishnest</b>.</> },
  {
    dibujo: <DibujoFormulario tienda="Sephora" precio="32,00 €" dato="Tamaño" falta="Falta el tamaño" ios />,
    texto: <>Abre Wishnest: si falta algo, como el <b>tamaño</b>, rellénalo y toca <b>Guardar</b>.</>,
  },
]

// El paso 4 (contando desde 0) es "¡Ya está!" y no suma en el contador.
const YA_ESTA = 4
const ULTIMO = 8

const PREGUNTAS: [string, ReactNode][] = [
  [
    'No me aparece Wishnest al compartir',
    <>
      <b>Android:</b> primero haz los pasos 1 a 4 de esta guía. Luego, al compartir, desliza la lista de apps hasta el final.
      <br />
      <br />
      <b>iPhone:</b> baja hasta el final de la lista y toca "Editar acciones". Busca Wishnest y toca el + verde.
    </>,
  ],
  [
    '¿Puedo añadirlo sin compartir?',
    <>
      Sí. Copia el enlace de la prenda, abre Wishnest, toca el botón <b>+</b> y pégalo.
    </>,
  ],
  ['Me dice que falta la talla o el precio', 'Algunas tiendas no dan todos los datos. Escríbelos tú antes de guardar.'],
]

export default function Guia() {
  const navegar = useNavigate()
  const [ios, setIos] = useState(false)
  // En un Android con la app ya instalada se va directo a cómo añadir.
  const [paso, setPaso] = useState(esAndroid && estaInstalada ? YA_ESTA + 1 : 0)
  const actual = (ios ? IPHONE : ANDROID)[paso]
  const n = paso < YA_ESTA ? paso + 1 : paso

  const cambiar = (v: boolean) => {
    setIos(v)
    setPaso(0)
  }

  return (
    <main className="pantalla guia">
      <Trama />
      <div className="barra-centrada">
        <BotonVolver a="/cuenta" />
        <h1>
          Cómo <b>añadir</b>
        </h1>
      </div>
      <div role="group" aria-label="Tu móvil" className="selector">
        <button aria-pressed={!ios} onClick={() => cambiar(false)}>
          Android
        </button>
        <button aria-pressed={ios} onClick={() => cambiar(true)}>
          iPhone
        </button>
      </div>
      <section className="guia-paso" aria-live="polite">
        <div className="contador" aria-label={`Paso ${n} de 8`}>
          {n}
          <small>/8</small>
        </div>
        <div className="guia-barra" aria-hidden="true">
          <i style={{ width: `${(n / 8) * 100}%` } as CSSProperties} />
        </div>
        {actual.dibujo}
        <p className="guia-texto">{actual.texto}</p>
        {actual.conAtajo && <BotonesAtajo />}
        <div className="fila navegar">
          <button className="boton claro" disabled={paso === 0} onClick={() => setPaso(paso - 1)}>
            Atrás
          </button>
          <button className="boton" onClick={() => (paso === ULTIMO ? navegar('/') : setPaso(paso + 1))}>
            {paso === ULTIMO ? '¡Listo!' : paso === YA_ESTA ? 'Vamos a añadir' : 'Siguiente'}
          </button>
        </div>
      </section>
      <h2 className="seccion">Preguntas frecuentes</h2>
      {PREGUNTAS.map(([pregunta, respuesta]) => (
        <details key={pregunta} name="preguntas" className="desplegable">
          <summary>
            <span>{pregunta}</span>
            <Icono nombre="abajo" tam={18} grosor={1.8} />
          </summary>
          <div>{respuesta}</div>
        </details>
      ))}
    </main>
  )
}

function BotonesAtajo() {
  const { clave } = useClave()
  return (
    <div className="fila">
      <BotonCopiarClave clave={clave} className="boton claro corto">
        Copiar mi clave
      </BotonCopiarClave>
      <BotonInstalarAtajo>Instalar el atajo</BotonInstalarAtajo>
    </div>
  )
}
