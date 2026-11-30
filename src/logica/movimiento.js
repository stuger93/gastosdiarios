// Validación central de un movimiento. Es la "cabina de control": nada se
// guarda sin pasar por aquí (la UI y también src/datos).

import { validarMonto } from './dinero.js';
import { validarFecha } from './fechas.js';
import { validarCategoria } from './categorias.js';

export const TIPOS = Object.freeze(['ingreso', 'gasto']);
export const NOTA_MAXIMA = 200;
export const CUENTA_POR_DEFECTO = 'Efectivo';

function validarNota(entrada) {
  if (entrada === undefined || entrada === null) {
    return { ok: true, valor: '' };
  }
  if (typeof entrada !== 'string') {
    return { ok: false, error: 'La nota debe ser texto.' };
  }
  const nota = entrada.trim();
  if (nota.length > NOTA_MAXIMA) {
    return { ok: false, error: `La nota puede tener hasta ${NOTA_MAXIMA} caracteres.` };
  }
  return { ok: true, valor: nota };
}

/**
 * Revisa todos los campos de un movimiento.
 * Devuelve { ok, errores, movimiento }:
 *  - si todo es válido: ok true, errores {}, movimiento listo para guardar;
 *  - si no: ok false, un mensaje por campo en `errores` y movimiento null.
 * No modifica la entrada. Solo copia los campos conocidos; `cuentaId` siempre
 * es "Efectivo" en este sprint y no se toma de la entrada.
 */
export function validarMovimiento(entrada) {
  if (entrada === null || typeof entrada !== 'object' || Array.isArray(entrada)) {
    return { ok: false, errores: { general: 'Faltan los datos del movimiento.' }, movimiento: null };
  }

  const errores = {};

  const tipoValido = TIPOS.includes(entrada.tipo);
  if (!tipoValido) {
    errores.tipo = 'Elige si es ingreso o gasto.';
  }

  const monto = validarMonto(entrada.monto);
  if (!monto.ok) errores.monto = monto.error;

  const fecha = validarFecha(entrada.fecha);
  if (!fecha.ok) errores.fecha = fecha.error;

  // Sin tipo válido no se puede saber qué categorías le corresponden.
  let categoria = { ok: false };
  if (tipoValido) {
    categoria = validarCategoria(entrada.tipo, entrada.categoriaId);
    if (!categoria.ok) errores.categoriaId = categoria.error;
  }

  const nota = validarNota(entrada.nota);
  if (!nota.ok) errores.nota = nota.error;

  if (Object.keys(errores).length > 0) {
    return { ok: false, errores, movimiento: null };
  }

  return {
    ok: true,
    errores: {},
    movimiento: {
      tipo: entrada.tipo,
      monto: monto.valor,
      fecha: fecha.valor,
      categoriaId: categoria.valor,
      cuentaId: CUENTA_POR_DEFECTO,
      cuentaDestinoId: null,
      nota: nota.valor,
    },
  };
}
