import type { ReactNode } from 'react'

const TRAZOS = {
  volver: <path d="M15 6l-6 6 6 6" />,
  cerrar: <path d="M6 6l12 12M18 6 6 18" />,
  flecha: <path d="M5 12h14m-6-6 6 6-6 6" />,
  derecha: <path d="m9 6 6 6-6 6" />,
  abajo: <path d="m6 9 6 6 6-6" />,
  hecho: <path d="m5 12 5 5 9-10" />,
  mas: <path d="M12 5v14M5 12h14" />,
  lapiz: <path d="M4 20h4L19 9l-4-4L4 16z" />,
  papelera: <path d="M4 7h16M9 7V4h6v3M6 7l1 13h10l1-13" />,
  instalar: <path d="M12 4v11M7 10l5 5 5-5M5 20h14" />,
  externo: <path d="M14 4h6v6M20 4l-9 9M18 14v4a2 2 0 0 1-2 2H6a2 2 0 0 1-2-2V8a2 2 0 0 1 2-2h4" />,
  enlace: <path d="M10 14a4 4 0 0 0 5.7 0l3-3a4 4 0 0 0-5.7-5.7l-1 1M14 10a4 4 0 0 0-5.7 0l-3 3a4 4 0 0 0 5.7 5.7l1-1" />,
  salir: <path d="M14 4h4a2 2 0 0 1 2 2v12a2 2 0 0 1-2 2h-4M10 16l-4-4 4-4M6 12h10" />,
  sinred: <path d="M2 8.5a15 15 0 0 1 20 0M5 12a10 10 0 0 1 14 0M8.5 15.5a5 5 0 0 1 7 0M12 19h.01M3 3l18 18" />,
  falta: <path d="M12 5v9M12 18.5v.5" />,
  inicio: (
    <path d="M4 10.5 12 4l8 6.5V19a1.5 1.5 0 0 1-1.5 1.5H15v-6H9v6H5.5A1.5 1.5 0 0 1 4 19v-8.5Z" />
  ),
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 8v5M12 16.5v.5" />
    </>
  ),
  copiar: (
    <>
      <rect x="8" y="8" width="12" height="12" rx="3" />
      <path d="M16 8V6a2 2 0 0 0-2-2H6a2 2 0 0 0-2 2v8a2 2 0 0 0 2 2h2" />
    </>
  ),
  camara: (
    <>
      <path d="M4 8h3l2-3h6l2 3h3v11H4z" />
      <circle cx="12" cy="13" r="3.5" />
    </>
  ),
  persona: (
    <>
      <circle cx="12" cy="8" r="3.5" />
      <path d="M4.5 20v-1.3c0-3 3.4-5.4 7.5-5.4s7.5 2.4 7.5 5.4V20" />
    </>
  ),
  correo: (
    <>
      <rect x="3" y="5" width="18" height="14" rx="3" />
      <path d="m4.5 7 6.4 5a1.8 1.8 0 0 0 2.2 0l6.4-5" />
    </>
  ),
  candado: (
    <>
      <rect x="4.5" y="10" width="15" height="11" rx="3" />
      <path d="M8 10V7a4 4 0 1 1 8 0v3" />
    </>
  ),
  ojo: (
    <>
      <path d="M2 12s3.4-6.4 10-6.4S22 12 22 12s-3.4 6.4-10 6.4S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
    </>
  ),
  ojoTachado: (
    <>
      <path d="M2 12s3.4-6.4 10-6.4S22 12 22 12s-3.4 6.4-10 6.4S2 12 2 12Z" />
      <circle cx="12" cy="12" r="2.5" />
      <path d="M4 4l16 16" />
    </>
  ),
  guia: (
    <>
      <path d="M12 3v12m0 0-4-4m4 4 4-4" />
      <path d="M5 14v4a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-4" />
    </>
  ),
  movil: (
    <>
      <rect x="7" y="3" width="10" height="18" rx="2.5" />
      <path d="M11 18h2" />
    </>
  ),
  nube: (
    <>
      <path d="M7 18a4.5 4.5 0 0 1-.6-9A6 6 0 0 1 18 9.5a4 4 0 0 1-.5 8.5z" />
      <path d="M12 11v3M12 16.5v.5" />
    </>
  ),
  regalo: (
    <>
      <rect x="3.5" y="8" width="17" height="4" rx="1" />
      <path d="M5 12v8h14v-8M12 8v12M12 8c-1.5-3-5-4-5.5-2S9 8 12 8c3 0 6-1 5.5-2S13.5 5 12 8" />
    </>
  ),
  regaloMenu: (
    <>
      <rect x="3.5" y="9" width="17" height="11.5" rx="2" />
      <path d="M12 9v11.5M3.5 13.5h17M12 9c-2-4-6-4-6-1.5S9 9 12 9Zm0 0c2-4 6-4 6-1.5S15 9 12 9Z" />
    </>
  ),
  menuAndroid: (
    <>
      <circle cx="12" cy="5" r="1.3" fill="currentColor" />
      <circle cx="12" cy="12" r="1.3" fill="currentColor" />
      <circle cx="12" cy="19" r="1.3" fill="currentColor" />
    </>
  ),
  compartirAndroid: (
    <>
      <circle cx="18" cy="5" r="2.5" />
      <circle cx="6" cy="12" r="2.5" />
      <circle cx="18" cy="19" r="2.5" />
      <path d="m8.2 10.8 7.6-4.4M8.2 13.2l7.6 4.4" />
    </>
  ),
  compartirIos: (
    <>
      <path d="M12 3v12M8 7l4-4 4 4" />
      <path d="M6 10H5v10h14V10h-1" />
    </>
  ),
  pestanas: <path d="M4 5h7v14H4zM13 5h7v14h-7z" />,
  cuadro: <rect x="5" y="5" width="14" height="14" rx="3" />,
} satisfies Record<string, ReactNode>

export type NombreIcono = keyof typeof TRAZOS

export function Icono({ nombre, tam = 20, grosor = 1.9 }: { nombre: NombreIcono; tam?: number; grosor?: number }) {
  return (
    <svg
      width={tam}
      height={tam}
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth={grosor}
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden="true"
    >
      {TRAZOS[nombre]}
    </svg>
  )
}

export function IconoGoogle() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="currentColor" aria-hidden="true">
      <path d="M21.81 12.23c0-.71-.06-1.4-.18-2.07H12v3.92h5.5a4.7 4.7 0 0 1-2.04 3.08v2.56h3.3c1.93-1.78 3.05-4.4 3.05-7.49ZM12 22.2c2.75 0 5.06-.91 6.75-2.48l-3.3-2.56c-.92.62-2.1.98-3.45.98-2.66 0-4.92-1.8-5.73-4.21H2.86v2.64A10.2 10.2 0 0 0 12 22.2ZM6.27 13.93a6.13 6.13 0 0 1 0-3.86V7.43H2.86a10.2 10.2 0 0 0 0 9.14l3.41-2.64ZM12 5.86c1.5 0 2.84.52 3.9 1.52l2.93-2.93A9.81 9.81 0 0 0 12 1.8a10.2 10.2 0 0 0-9.14 5.63l3.41 2.64A6.05 6.05 0 0 1 12 5.86Z" />
    </svg>
  )
}
