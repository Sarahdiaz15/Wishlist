import assert from 'node:assert/strict'
import { test } from 'node:test'
import { buscarEnlace, desdeUrl, leerHtml, leerProducto, nombreDelTexto, precio, tienda, urlPublica } from '../supabase/functions/_shared/producto.ts'

const zara = new URL('https://www.zara.com/es/es/vestido-midi-lino-p02731044.html?v1=1')

test('precio en varios formatos', () => {
  assert.equal(precio('39,95 €'), 39.95)
  assert.equal(precio('39.95'), 39.95)
  assert.equal(precio('1.234,50 €'), 1234.5)
  assert.equal(precio('1.200'), 1200)
  assert.equal(precio(25), 25)
  assert.equal(precio('gratis'), null)
})

test('encuentra el enlace dentro de un texto compartido', () => {
  assert.equal(buscarEnlace(null, 'Mira esto: https://www.zara.com/x.html.'), 'https://www.zara.com/x.html')
  assert.equal(buscarEnlace('hola'), null)
})

test('nombre y enlace sin https, como los copia Sephora', () => {
  const t = 'Pocket Blush - Colorete en crema modulable hidratante\nwww.sephora.es/p/821695.html'
  assert.equal(buscarEnlace(t), 'https://www.sephora.es/p/821695.html')
  assert.equal(nombreDelTexto(t), 'Pocket Blush - Colorete en crema modulable hidratante')
  assert.equal(nombreDelTexto(t.replace('www', 'https://www')), 'Pocket Blush - Colorete en crema modulable hidratante')
  assert.equal(nombreDelTexto('https://www.zara.com/x.html'), null)
  assert.equal(nombreDelTexto('Mira esto: https://www.zara.com/x.html'), null)
})

test('quita la presentación que añade la tienda al compartir', () => {
  const hola = '¡Hola! Haz clic en este/os enlace/s para descubrir este/os producto/s: '
  const duo = 'Kiss Me Lip Duo Warm Peach - Set para labios'
  assert.equal(nombreDelTexto(`${hola}${duo} https://www.sephora.es/p/824116.html`), duo)
  assert.equal(nombreDelTexto(`${hola}\n${duo}\nwww.sephora.es/p/824116.html\nOtro www.sephora.es/p/1.html`), duo)
  assert.equal(nombreDelTexto(`${hola}https://www.sephora.es/p/824116.html`), null)
  assert.equal(nombreDelTexto('Mira esto: Vestido rojo https://www.zara.com/x.html'), 'Vestido rojo')
  assert.equal(nombreDelTexto('Hola - Polvos bronceadores www.sephora.es/p/1.html'), 'Hola - Polvos bronceadores')
})

test('solo direcciones públicas', () => {
  for (const u of ['http://localhost/a', 'http://127.0.0.1/', 'http://169.254.169.254/x', 'http://[::1]/', 'ftp://a.com', 'https://a.com:8080', 'http://x.internal/'])
    assert.equal(urlPublica(u), null, u)
  assert.ok(urlPublica('https://www.sephora.es/p/x.html'))
})

test('nombre y referencia de Zara desde la dirección', () => {
  assert.deepEqual(desdeUrl(zara), { title: 'Vestido midi lino', reference: '2731/044' })
  assert.equal(tienda(zara), 'Zara')
  assert.equal(tienda(new URL('https://www.pullandbear.com/es')), 'Pull&Bear')
  assert.equal(tienda(new URL('https://www2.hm.com/es')), 'H&M')
  assert.equal(tienda(new URL('https://www.miniso.es/a')), 'Miniso')
})

test('nombre y referencia de Stradivarius desde la dirección, con el color', () => {
  const de = (ruta: string) => desdeUrl(new URL(ruta))
  assert.deepEqual(de('https://www.stradivarius.com/es/jersey-punto-manga-japonesa-cuello-mao-l05005702?colorId=004&style=0&categoryId=0'), {
    title: 'Jersey punto manga japonesa cuello mao',
    reference: '5005/702/004',
  })
  assert.equal(de('https://www.stradivarius.com/es/falda-pantalon-abertura-lateral-l04799768?colorId=001&pelement=549202589').reference, '4799/768/001')
  assert.equal(de('https://www.stradivarius.com/es/falda-pantalon-l04799768').reference, '4799/768')
  assert.equal(de('https://www.zara.com/es/es/botin-tacon-piel-p12108910.html').reference, '12108/910')
  // Bershka solo trae un número interno.
  assert.deepEqual(de('https://www.bershka.com/es/jersey-cuello-panadero-perkins-c0p231065702.html?colorId=300'), {
    title: 'Jersey cuello panadero perkins',
    reference: null,
  })
})

test('lee JSON-LD', () => {
  const html = `<script type="application/ld+json">{"@graph":[{"@type":"BreadcrumbList"},{"@type":"Product","name":"S&eacute;rum &amp; crema","image":["//img.x.com/a.jpg"],"sku":"P123","offers":[{"@type":"Offer","price":"32.00"}]}]}</script>`
  const p = leerHtml(html, new URL('https://www.sephora.es/p/serum-P123.html'))
  assert.equal(p.price, 32)
  assert.equal(p.reference, 'P123')
  assert.equal(p.image_url, 'https://img.x.com/a.jpg')
  assert.equal(p.store, 'Sephora')
})

test('lee ProductGroup y etiquetas meta', () => {
  const g = leerHtml(
    `<script type='application/ld+json'>[{"@type":"ProductGroup","name":"Vaquero","hasVariant":[{"@type":"Product","name":"Vaquero 38","image":"https://i.com/v.jpg","offers":{"price":25.99}}]}]</script>`,
    new URL('https://www.bershka.com/es/vaquero-c0p123456789.html'),
  )
  assert.equal(g.title, 'Vaquero')
  assert.equal(g.price, 25.99)
  const m = leerHtml(
    `<meta property="og:type" content="product"><meta property="og:title" content="Bolso rojo | Mango España"><meta content="49,99" property="product:price:amount"><meta property="og:image" content="/b.jpg">`,
    new URL('https://shop.mango.com/es/p/1'),
  )
  assert.deepEqual([m.title, m.price, m.image_url], ['Bolso rojo', 49.99, 'https://shop.mango.com/b.jpg'])
})

test('si la tienda bloquea la lectura, aprovecha la dirección', async () => {
  const r = await leerProducto(zara, async () => new Response('Access Denied', { status: 403 }))
  assert.equal(r.leido, false)
  assert.equal(r.producto.title, 'Vestido midi lino')
  assert.equal(r.producto.price, null)
})

test('no sigue redirecciones a redes internas', async () => {
  const pedidas: string[] = []
  await leerProducto(zara, async (u) => {
    pedidas.push(String(u))
    return new Response(null, { status: 302, headers: { location: 'http://169.254.169.254/' } })
  })
  assert.equal(pedidas.length, 1)
})
