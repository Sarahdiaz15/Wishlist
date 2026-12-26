import assert from 'node:assert/strict'
import { test } from 'node:test'
import { esCalzado } from '../src/lib/calzado.ts'

test('reconoce el calzado por el nombre', () => {
  for (const n of [
    'Zapato salón destalonado', 'ZAPATILLAS RETRO', 'Bota tacón alto', 'Botín vaquero piel', 'Bota vaquera', 'Sandalias planas',
    'Mocasín antifaz', 'Bailarinas lazo', 'Nike Air Force 1', 'Zapatillas con calcetín', 'Tacones dorados', 'Adidas Samba OG',
  ])
    assert.ok(esCalzado(n), n)
})

test('no confunde la ropa ni otros productos con calzado', () => {
  for (const n of [
    null, '', 'Abrigo corto efecto pelo', 'Pantalón corte bota', 'Jeans bota ancha', 'Calcetines para zapatillas', 'Botella térmica',
    'Zapatero de madera', 'Spray para zapatos', 'Falda bailarina', 'Bolso piel', 'Kiss Me Lip Duo Warm Peach - Set para labios',
  ])
    assert.ok(!esCalzado(n), String(n))
})
