const CALZADO =
  'zapat(?:os?|on(?:es)?|illas?)|bot(?:as?|in(?:es)?)|sandalias?|bailarinas?|mocasin(?:es)?|tacon(?:es)?|deportivas|sneakers?|' +
  'zuecos?|mules?|alpargatas?|espadrilles?|chanclas?|nauticos|merceditas|stilettos?|slingbacks?|loafers?|boots|pantuflas?|' +
  'air force|air max|samba|gazelle|stan smith|converse|birkenstock|crocs|uggs?|dr\\.? martens'

// Si el nombre empieza por otra cosa, el calzado es solo un detalle: "Pantalón corte bota", "Spray para zapatos".
const OTRA_COSA =
  'pantalon(?:es)?|vaqueros?|jeans?|leggings?|mallas?|faldas?|vestidos?|monos?|petos?|camis(?:as?|etas?)|tops?|bod(?:y|ies)|' +
  'jerse(?:y|is)|sudaderas?|chaquetas?|abrigos?|chandal(?:es)?|calcetin(?:es)?|medias|bolsos?|bolsas?|mochilas?|fundas?|' +
  'cajas?|sprays?|cremas?|limpiador(?:es)?|cepillos?|cordones|plantillas?|hormas?|collar(?:es)?|colgantes?|pendientes?|pulseras?|llaveros?'

const PRIMERA = new RegExp(`(?<![a-z])(?:(${CALZADO})|(?:${OTRA_COSA}))(?![a-z])`)

/** Si el nombre de un deseo es de calzado. Manda la primera prenda que aparece. */
export function esCalzado(nombre: string | null): boolean {
  const limpio = (nombre ?? '')
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
  return !!limpio.match(PRIMERA)?.[1]
}
