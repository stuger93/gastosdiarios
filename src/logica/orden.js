// Orden de la lista: del movimiento más reciente al más antiguo.

/**
 * Devuelve una copia ordenada por fecha (la más nueva primero). Si dos
 * movimientos tienen la misma fecha, va primero el registrado después
 * (el de mayor id). No modifica la lista original.
 */
export function ordenarRecientes(movimientos) {
  return [...movimientos].sort((a, b) => {
    if (a.fecha !== b.fecha) {
      // AAAA-MM-DD se ordena bien como texto.
      return a.fecha < b.fecha ? 1 : -1;
    }
    return b.id - a.id;
  });
}
