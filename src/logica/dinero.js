// Dinero: el monto siempre es un entero en pesos (COP, sin decimales).
// El formato con puntos de miles solo se aplica al mostrar (formatearCOP).

export const MONTO_MAXIMO = 100_000_000_000;

const SOLO_DIGITOS = /^[0-9]+$/;

const formato = new Intl.NumberFormat('es-CO', {
  style: 'currency',
  currency: 'COP',
  maximumFractionDigits: 0,
});

/** Muestra un entero en pesos, por ejemplo "$ 15.000". Solo para mostrar. */
export function formatearCOP(monto) {
  if (!Number.isSafeInteger(monto)) {
    throw new RangeError('El monto debe ser un entero en pesos');
  }
  return formato.format(monto);
}

/**
 * Valida lo que escribió el usuario en el campo de monto.
 * Acepta solo dígitos: "15000" sí; "15.000", "1,5", "-5" o "abc" no.
 * Devuelve { ok: true, valor } o { ok: false, error }.
 */
export function validarMonto(entrada) {
  if (entrada === null || entrada === undefined) {
    return { ok: false, error: 'Escribe el monto.' };
  }
  const texto = typeof entrada === 'number' ? String(entrada) : entrada;
  if (typeof texto !== 'string') {
    return { ok: false, error: 'Escribe el monto.' };
  }

  const limpio = texto.trim();
  if (limpio === '') {
    return { ok: false, error: 'Escribe el monto.' };
  }
  if (limpio.startsWith('-')) {
    return {
      ok: false,
      error: 'El monto no puede ser negativo. Escríbelo solo con números, sin puntos ni comas.',
    };
  }
  if (!SOLO_DIGITOS.test(limpio)) {
    return {
      ok: false,
      error: 'Escribe el monto solo con números, sin puntos ni comas. Ejemplo: 15000',
    };
  }

  const valor = Number(limpio);
  if (valor === 0) {
    return { ok: false, error: 'El monto debe ser mayor que cero.' };
  }
  if (valor > MONTO_MAXIMO) {
    return {
      ok: false,
      error: `El monto es demasiado grande (máximo ${formatearCOP(MONTO_MAXIMO)}).`,
    };
  }
  return { ok: true, valor };
}
