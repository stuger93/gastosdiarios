// Operaciones sobre los movimientos guardados. Es el "archivista": recibe
// pedidos de la interfaz, pide el visto bueno a la cabina de control
// (validarMovimiento) y solo entonces archiva, cambia o saca una ficha.

import { abrirBase, ALMACEN_MOVIMIENTOS } from './db.js';
import { validarMovimiento } from '../logica/movimiento.js';
import { validarMovimientosRespaldo } from '../logica/respaldo.js';

/** Error que lleva los mensajes por campo para que la UI los muestre. */
export class ErrorValidacion extends Error {
  constructor(errores) {
    super('El movimiento no es válido.');
    this.name = 'ErrorValidacion';
    this.errores = errores;
  }
}

function validarOLanzar(datos) {
  const resultado = validarMovimiento(datos);
  if (!resultado.ok) throw new ErrorValidacion(resultado.errores);
  return resultado.movimiento;
}

// Los id son enteros positivos que genera la base. Cualquier otra cosa
// (texto, decimales, null) no puede corresponder a una ficha.
function idValido(id) {
  return Number.isSafeInteger(id) && id > 0;
}

/** Guarda un movimiento nuevo. Devuelve la ficha guardada, con su `id`. */
export async function crear(datos) {
  const movimiento = validarOLanzar(datos); // si es inválido, no se toca la base
  const db = await abrirBase();
  const id = await db.add(ALMACEN_MOVIMIENTOS, movimiento);
  return { ...movimiento, id };
}

/** Todos los movimientos, sin orden garantizado (ordenar es de `logica/orden`). */
export async function listar() {
  const db = await abrirBase();
  return db.getAll(ALMACEN_MOVIMIENTOS);
}

/** Un movimiento por id, o `undefined` si no existe o el id no es válido. */
export async function obtener(id) {
  if (!idValido(id)) return undefined;
  const db = await abrirBase();
  return db.get(ALMACEN_MOVIMIENTOS, id);
}

/**
 * Reemplaza un movimiento existente. Valida igual que `crear`; si es inválido
 * o el id no existe, lanza error y el original queda intacto.
 */
export async function actualizar(id, datos) {
  if (!idValido(id)) throw new Error('Identificador de movimiento no válido.');
  const movimiento = validarOLanzar(datos);
  const db = await abrirBase();
  // Una sola transacción: revisar que exista y escribir van juntos.
  const tx = db.transaction(ALMACEN_MOVIMIENTOS, 'readwrite');
  const existente = await tx.store.get(id);
  if (!existente) {
    await tx.done;
    throw new Error('El movimiento no existe.');
  }
  const actualizado = { ...movimiento, id };
  await tx.store.put(actualizado);
  await tx.done;
  return actualizado;
}

/**
 * Cambia TODOS los movimientos por los de un respaldo, todo o nada.
 * Conserva los ids del archivo. Devuelve cuántos quedaron guardados.
 *
 * Toda la revisión va antes de abrir la transacción; dentro solo se hacen
 * operaciones de IndexedDB (si se esperara otra cosa, la transacción podría
 * cerrarse sola a la mitad).
 */
export async function reemplazarTodo(lista) {
  const revision = validarMovimientosRespaldo(lista); // segunda barrera
  if (!revision.ok) throw new Error(revision.error);

  const db = await abrirBase();
  const tx = db.transaction(ALMACEN_MOVIMIENTOS, 'readwrite');
  const pendientes = [tx.done];
  try {
    pendientes.push(tx.store.clear());
    for (const movimiento of revision.movimientos) {
      pendientes.push(tx.store.add(movimiento));
    }
    await Promise.all(pendientes);
  } catch (error) {
    // Un error lanzado antes de que la base reciba la orden no cancela solo.
    try {
      tx.abort();
    } catch {
      // Ya estaba cancelada o terminada.
    }
    // Las promesas sueltas fallarán por la cancelación: ya no importan.
    for (const p of pendientes) p.catch(() => {});
    throw error;
  }
  return revision.movimientos.length;
}

/** Borra un movimiento. Si el id no existe o no es válido, no hace nada. */
export async function borrar(id) {
  if (!idValido(id)) return;
  const db = await abrirBase();
  await db.delete(ALMACEN_MOVIMIENTOS, id);
}
