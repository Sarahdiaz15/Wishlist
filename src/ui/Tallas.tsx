import { useState } from 'react'
import { tipoDeTalla } from '../lib/prenda'

const TALLAS = {
  ropa: ['XS', 'S', 'M', 'L', 'XL'],
  pantalon: ['32', '34', '36', '38', '40', '42', '44', '46', '48', '50'],
  calzado: ['35', '36', '37', '38', '39', '40', '41', '42', '43', '44'],
}
const EJEMPLO = { ropa: 'Ej. 38 o 50 ml', pantalon: 'Ej. S o W28', calzado: 'Ej. 38,5' }

/** null: sin elegir. '': sin talla. */
export function Tallas({
  nombre,
  valor,
  alCambiar,
  opcional,
  falta,
}: {
  /** Nombre del deseo: los pantalones y el calzado llevan números. */
  nombre: string | null
  valor: string | null
  alCambiar: (v: string | null) => void
  opcional?: boolean
  falta?: boolean
}) {
  const tipo = tipoDeTalla(nombre)
  const tallas = TALLAS[tipo]
  const esOtra = !!valor && !tallas.includes(valor)
  const [otra, setOtra] = useState(esOtra)
  const abierta = otra || esOtra
  const elegir = (v: string) => {
    setOtra(false)
    alCambiar(valor === v && !abierta ? null : v)
  }
  return (
    <div className="campo">
      <div className="campo-etiqueta">
        <span>Talla {opcional && <span>(opcional)</span>}</span>
        {falta && <span className="falta">Falta</span>}
      </div>
      <div role="group" aria-label="Talla" className={falta ? 'tallas mal' : 'tallas'}>
        {tallas.map((t) => (
          <button type="button" key={t} aria-pressed={!abierta && valor === t} onClick={() => elegir(t)}>
            {t}
          </button>
        ))}
        <button type="button" className="ancho" aria-pressed={!abierta && valor === ''} onClick={() => elegir('')}>
          Sin talla
        </button>
        <button
          type="button"
          className="ancho"
          aria-pressed={abierta}
          onClick={() => {
            setOtra(!abierta)
            alCambiar(null)
          }}
        >
          Otra
        </button>
        {abierta && (
          <div className="recuadro">
            <input
              autoFocus={!esOtra}
              aria-label="Otra talla"
              placeholder={EJEMPLO[tipo]}
              maxLength={30}
              value={valor ?? ''}
              onChange={(e) => {
                setOtra(true)
                alCambiar(e.target.value || null)
              }}
            />
          </div>
        )}
      </div>
    </div>
  )
}
