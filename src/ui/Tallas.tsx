import { useState } from 'react'

const TALLAS = ['XS', 'S', 'M', 'L', 'XL']

/** null: sin elegir. '': sin talla. */
export function Tallas({
  valor,
  alCambiar,
  opcional,
  falta,
}: {
  valor: string | null
  alCambiar: (v: string | null) => void
  opcional?: boolean
  falta?: boolean
}) {
  const esOtra = !!valor && !TALLAS.includes(valor)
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
        {TALLAS.map((t) => (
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
              placeholder="Ej. 38 o 50 ml"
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
