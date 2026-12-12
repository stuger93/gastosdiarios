// Abre (y crea si hace falta) la base de datos local "finanzas".
// Es la "llave del archivador": solo este archivo sabe cómo abrir el cajón.

import { openDB } from 'idb';

export const NOMBRE_BASE = 'finanzas';
export const VERSION_BASE = 1;
export const ALMACEN_MOVIMIENTOS = 'movimientos';

let promesaBase = null;

/**
 * Devuelve la base abierta. Se abre una sola vez y se reutiliza.
 * Si falla al abrir (p. ej. navegación privada restrictiva), la promesa se
 * descarta para poder reintentar y el error le llega a quien la pidió.
 */
export function abrirBase() {
  if (!promesaBase) {
    promesaBase = openDB(NOMBRE_BASE, VERSION_BASE, {
      upgrade(db, versionAnterior) {
        // Versión 1: se crea el almacén. Futuras versiones migran con
        // `if (versionAnterior < N)` sin borrar nada (regla 5 de tech.md).
        if (versionAnterior < 1) {
          const almacen = db.createObjectStore(ALMACEN_MOVIMIENTOS, {
            keyPath: 'id',
            autoIncrement: true,
          });
          almacen.createIndex('fecha', 'fecha');
        }
      },
      blocking() {
        // Otra pestaña quiere subir de versión: soltamos la nuestra.
        cerrarBase();
      },
    }).catch((error) => {
      promesaBase = null;
      throw error;
    });
  }
  return promesaBase;
}

/** Cierra la conexión y olvida la base abierta (útil al terminar o en pruebas). */
export async function cerrarBase() {
  if (!promesaBase) return;
  const pendiente = promesaBase;
  promesaBase = null;
  try {
    (await pendiente).close();
  } catch {
    // Si nunca abrió, no hay nada que cerrar.
  }
}
