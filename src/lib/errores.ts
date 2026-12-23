type ErrorSupabase = { message?: string; code?: string; status?: number; name?: string }

const POR_CODIGO: Record<string, string> = {
  invalid_credentials: 'Contraseña incorrecta. Inténtalo otra vez.',
  email_not_confirmed: 'Falta confirmar tu email. Abre el enlace que te enviamos.',
  user_already_exists: 'Ya hay una cuenta con este email. ¿Quieres entrar?',
  email_exists: 'Ya hay una cuenta con este email.',
  weak_password: 'Usa al menos 8 caracteres.',
  same_password: 'La contraseña nueva tiene que ser distinta de la actual.',
  email_address_invalid: 'Este email no es correcto.',
  validation_failed: 'Este email no es correcto.',
  over_email_send_rate_limit: 'Ya te hemos enviado varios correos. Espera un rato y vuelve a intentarlo.',
  over_request_rate_limit: 'Has hecho demasiados intentos. Espera un rato y vuelve a intentarlo.',
  signup_disabled: 'Ahora mismo no se pueden crear cuentas.',
  reauthentication_needed: 'Cierra sesión, vuelve a entrar y cambia la contraseña.',
}

export function esErrorDeRed(e: ErrorSupabase | null | undefined) {
  return (
    !navigator.onLine ||
    e?.name === 'AuthRetryableFetchError' ||
    /failed to fetch|load failed|networkerror/i.test(e?.message ?? '')
  )
}

/** Traduce los errores de Supabase, que llegan en inglés. */
export function mensajeError(e: ErrorSupabase): string {
  if (/email_no_permitido|database error saving new user/i.test(e.message ?? '')) {
    return 'Este email no está en la lista de la familia.'
  }
  if (e.code && POR_CODIGO[e.code]) return POR_CODIGO[e.code]
  if (esErrorDeRed(e)) return 'Parece que no tienes internet. Vuelve a intentarlo.'
  return 'Algo ha fallado. Inténtalo otra vez.'
}
