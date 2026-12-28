import assert from 'node:assert/strict'
import { test } from 'node:test'
import { repartir } from '../src/lib/repartir.ts'

test('cada tarjeta va a la columna más corta', () => {
  const { sitios, alto } = repartir([300, 100, 100, 100], 10)
  assert.deepEqual(sitios.map((s) => s.columna), [0, 1, 1, 1])
  assert.deepEqual(sitios.map((s) => s.arriba), [0, 0, 110, 220])
  assert.equal(alto, 320)
})

test('las columnas nunca se separan más de una tarjeta y su hueco', () => {
  // Altas siempre en las posiciones pares: el reparto alterno las juntaba todas a la izquierda.
  const alturas = Array.from({ length: 17 }, (_, i) => (i % 2 ? 250 : 400))
  const fin = [0, 0]
  repartir(alturas, 14).sitios.forEach((s, i) => (fin[s.columna] = s.arriba + alturas[i]))
  assert.ok(Math.abs(fin[0] - fin[1]) <= 414)
})

test('lista vacía', () => {
  assert.deepEqual(repartir([], 14), { sitios: [], alto: 0 })
})
