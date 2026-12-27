const CALZADO =
  'zapat(?:os?|on(?:es)?|illas?)|bot(?:as?|in(?:es)?)|sandalias?|bailarinas?|mocasin(?:es)?|tacon(?:es)?|deportivas|sneakers?|' +
  'zuecos?|mules?|alpargatas?|espadrilles?|chanclas?|nauticos|merceditas|stilettos?|slingbacks?|loafers?|boots|pantuflas?|' +
  'air force|air max|samba|gazelle|stan smith|converse|birkenstock|crocs|uggs?|dr\\.? martens'

const PANTALON = 'pantalon(?:es)?|vaqueros?|jeans?|shorts?|bermudas?|chinos'

// Si el nombre empieza por otra cosa, lo demás es solo un detalle: "Falda pantalón", "Spray para zapatos".
const OTRA_COSA =
  'leggings?|mallas?|pijamas?|conjuntos?|cintur(?:on|ones)|faldas?|vestidos?|monos?|petos?|camis(?:as?|etas?)|tops?|bod(?:y|ies)|' +
  'jerse(?:y|is)|sudaderas?|chaquetas?|abrigos?|chandal(?:es)?|calcetin(?:es)?|medias|bolsos?|bolsas?|mochilas?|fundas?|' +
  'cajas?|sprays?|cremas?|limpiador(?:es)?|cepillos?|cordones|plantillas?|hormas?|collar(?:es)?|colgantes?|pendientes?|pulseras?|llaveros?'

const PRIMERA = new RegExp(`(?<![a-z])(?:(${CALZADO})|(${PANTALON})|(?:${OTRA_COSA}))(?![a-z])`)

/** Qué tallas usa un deseo según su nombre. Manda la primera prenda que aparece. */
export function tipoDeTalla(nombre: string | null): 'calzado' | 'pantalon' | 'ropa' {
  const limpio = (nombre ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  const m = limpio.match(PRIMERA)
  return m?.[1] ? 'calzado' : m?.[2] ? 'pantalon' : 'ropa'
}
