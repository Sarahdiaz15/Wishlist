let nuevaLista = false

/**
 * Cambia a la versión nueva si ya está descargada. Solo en el inicio, para no
 * borrar lo que alguien esté escribiendo en otra pantalla.
 */
export function aplicarVersionNueva() {
  if (nuevaLista && location.pathname === '/') location.reload()
}

/**
 * En el iPhone la app instalada se queda abierta en segundo plano y no busca
 * versiones nuevas por su cuenta: se busca cada vez que se vuelve a ella.
 */
export function vigilarVersiones() {
  if (!('serviceWorker' in navigator) || import.meta.env.DEV) return
  // La primera instalación también avisa del cambio, pero no hay nada que recargar.
  let instalada = !!navigator.serviceWorker.controller
  navigator.serviceWorker.addEventListener('controllerchange', () => {
    nuevaLista = instalada
    instalada = true
    aplicarVersionNueva()
  })
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return
    const registro = await navigator.serviceWorker.getRegistration()
    // Sin internet falla; se volverá a buscar la próxima vez.
    registro?.update().catch(() => {})
  })
}
