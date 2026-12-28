export type Sitio = { columna: 0 | 1; arriba: number }

/** Coloca cada tarjeta, por orden, en la columna que va más corta. Si empatan, a la izquierda. */
export function repartir(alturas: number[], hueco: number): { sitios: Sitio[]; alto: number } {
  const largo = [0, 0]
  const sitios = alturas.map((altura): Sitio => {
    const columna = largo[1] < largo[0] ? 1 : 0
    const arriba = largo[columna]
    largo[columna] += altura + hueco
    return { columna, arriba }
  })
  return { sitios, alto: Math.max(0, Math.max(...largo) - hueco) }
}
