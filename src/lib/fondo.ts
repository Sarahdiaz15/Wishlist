import type { Location } from 'react-router-dom'

/**
 * Pantalla que se ve. "Mi cuenta" es un panel que se abre sobre otra, y esa otra
 * va en el estado de la navegación: así sigue debajo tal como estaba.
 */
export function pantallaDeFondo({ pathname, state }: Location): string {
  if (pathname !== '/cuenta') return pathname
  return typeof state?.fondo === 'string' && state.fondo !== '/cuenta' ? state.fondo : '/'
}
