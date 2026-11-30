// Fechas: siempre en hora local, como texto AAAA-MM-DD.
// Nunca se usa toISOString() para sacar el día: convierte a UTC y, de noche
// en Colombia (UTC-5), devolvería el día siguiente.

export const ANIO_MINIMO = 1900;
export const ANIO_MAXIMO = 2100;

const FORMATO = /^([0-9]{4})-([0-9]{2})-([0-9]{2})$/;

function dos(n) {
  return String(n).padStart(2, '0');
}

/** El día de hoy en hora local, como "AAAA-MM-DD". `ahora` se puede inyectar en pruebas. */
export function hoyLocal(ahora = new Date()) {
  return `${ahora.getFullYear()}-${dos(ahora.getMonth() + 1)}-${dos(ahora.getDate())}`;
}

/**
 * Valida una fecha "AAAA-MM-DD" que exista de verdad en el calendario
 * (rechaza 2026-02-30, 2027-02-29, mes 13, etc.).
 * Devuelve { ok: true, valor } o { ok: false, error }.
 */
export function validarFecha(entrada) {
  if (typeof entrada !== 'string' || entrada === '') {
    return { ok: false, error: 'Elige una fecha.' };
  }
  const partes = FORMATO.exec(entrada);
  if (!partes) {
    return { ok: false, error: 'La fecha no es válida.' };
  }

  const anio = Number(partes[1]);
  const mes = Number(partes[2]);
  const dia = Number(partes[3]);
  if (anio < ANIO_MINIMO || anio > ANIO_MAXIMO) {
    return { ok: false, error: `El año debe estar entre ${ANIO_MINIMO} y ${ANIO_MAXIMO}.` };
  }

  // Si el día no existe, Date lo "corre" (30 de febrero pasa a marzo) y lo detectamos.
  const fecha = new Date(anio, mes - 1, dia);
  const existe =
    fecha.getFullYear() === anio && fecha.getMonth() === mes - 1 && fecha.getDate() === dia;
  if (!existe) {
    return { ok: false, error: 'La fecha no es válida.' };
  }
  return { ok: true, valor: entrada };
}
