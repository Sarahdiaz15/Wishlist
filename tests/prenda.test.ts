import assert from 'node:assert/strict'
import { test } from 'node:test'
import { tipoDeTalla } from '../src/lib/prenda.ts'

test('reconoce el calzado por el nombre', () => {
  for (const n of [
    'Zapato salón destalonado', 'ZAPATILLAS RETRO', 'Bota tacón alto', 'Botín vaquero piel', 'Bota vaquera', 'Sandalias planas',
    'Mocasín antifaz', 'Bailarinas lazo', 'Nike Air Force 1', 'Zapatillas con calcetín', 'Tacones dorados', 'Adidas Samba OG',
  ])
    assert.equal(tipoDeTalla(n), 'calzado', n)
})

test('el resto de la ropa y otros productos llevan tallas de ropa', () => {
  for (const n of [
    null, '', 'Abrigo corto efecto pelo', 'Calcetines para zapatillas', 'Botella térmica',
    'Zapatero de madera', 'Spray para zapatos', 'Falda bailarina', 'Falda pantalon abertura lateral', 'Vestido vaquero', 'Pijama con pantalón', 'Chaqueta vaquera', 'Bolso piel', 'Kiss Me Lip Duo Warm Peach - Set para labios',
  ])
    assert.equal(tipoDeTalla(n), 'ropa', String(n))
})

test('reconoce los pantalones por el nombre', () => {
  for (const n of ['Pantalón barrel felpa cintura vuelta', 'Pantalón corte bota', 'Jeans bota ancha', 'VAQUEROS RECTOS', 'Short vaquero', 'Bermudas lino'])
    assert.equal(tipoDeTalla(n), 'pantalon', n)
})
