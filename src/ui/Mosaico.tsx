import { Children, useLayoutEffect, useRef, type ReactNode } from 'react'
import { repartir } from '../lib/repartir'

const HUECO = 14

/**
 * Dos columnas equilibradas. Se colocan según la altura real de cada tarjeta, que cambia
 * cuando carga su foto. Las tarjetas no cambian de sitio en el DOM: así no se recarga
 * la foto al moverlas y se leen en el orden de la lista.
 */
export function Mosaico({ children }: { children: ReactNode }) {
  const ref = useRef<HTMLDivElement>(null)

  // En cada render: así cuenta también si se añade, se quita o se reordena algún deseo.
  useLayoutEffect(() => {
    const caja = ref.current!
    const piezas = [...caja.children] as HTMLElement[]
    const colocar = () => {
      const { sitios, alto } = repartir(
        piezas.map((p) => p.offsetHeight),
        HUECO,
      )
      sitios.forEach(({ columna, arriba }, i) => {
        piezas[i].style.top = `${arriba}px`
        piezas[i].classList.toggle('derecha', columna === 1)
      })
      caja.style.height = `${alto}px`
    }
    colocar()
    const vigia = new ResizeObserver(colocar)
    piezas.forEach((p) => vigia.observe(p))
    return () => vigia.disconnect()
  })

  return (
    <div className="mosaico" ref={ref}>
      {Children.map(children, (hijo) => (
        <div>{hijo}</div>
      ))}
    </div>
  )
}
