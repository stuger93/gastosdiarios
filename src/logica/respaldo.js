// Respaldo: armar, nombrar y revisar el archivo JSON. Es la "aduana": mira el
// archivo completo y, ante el primer problema, lo devuelve entero. No toca la
// base ni la pantalla.

import { hoyLocal, validarFecha } from './fechas.js';
import { validarMovimiento } from './movimiento.js';

export const APP_RESPALDO = 'gastos-casa';
export const VERSION_RESPALDO = 1;
export const TAMANO_MAXIMO = 10 * 1024 * 1024;
export const ID_MAXIMO = 1_000_000_000;

const CAMPOS_ARCHIVO = ['app', 'version', 'exportado', 'movimientos'];
const CAMPOS_MOVIMIENTO = [
  'id',
  'tipo',
  'monto',
  'fecha',
  'categoriaId',
  'cuentaId',
  'cuentaDestinoId',
  'nota',
];

// En el orden en que se informan.
const MENSAJES = [
  ['tipo', 'el tipo debe ser "ingreso" o "gasto".'],
  ['monto', 'el monto debe ser un entero mayor que cero y hasta 100.000.000.000.'],
  ['fecha', 'la fecha debe ser real, con formato AAAA-MM-DD y año entre 1900 y 2100.'],
  ['categoriaId', 'la categoría no existe o no corresponde al tipo.'],
];

/** Nombre del archivo, con la fecha local. */
export function nombreRespaldo(ahora = new Date()) {
  return `respaldo-${hoyLocal(ahora)}.json`;
}

/** Arma el contenido del respaldo copiando solo los campos conocidos. */
export function crearRespaldo(movimientos, ahora = new Date()) {
  return {
    app: APP_RESPALDO,
    version: VERSION_RESPALDO,
    exportado: hoyLocal(ahora),
    movimientos: movimientos.map((m) =>
      Object.fromEntries(CAMPOS_MOVIMIENTO.map((campo) => [campo, m[campo]])),
    ),
  };
}

/** Se revisa con el tamaño del archivo, antes de leerlo. */
export function validarTamano(bytes) {
  if (Number.isSafeInteger(bytes) && bytes >= 0 && bytes <= TAMANO_MAXIMO) {
    return { ok: true, error: '' };
  }
  return { ok: false, error: 'El archivo es demasiado grande (máximo 10 MB).' };
}

function esObjeto(valor) {
  return valor !== null && typeof valor === 'object' && !Array.isArray(valor);
}

// El nombre de un campo sale del archivo: se recorta para no llenar la pantalla.
function citar(nombre) {
  return nombre.length > 30 ? `"${nombre.slice(0, 30)}…"` : `"${nombre}"`;
}

const campoFaltante = (objeto, campos) => campos.find((c) => !Object.hasOwn(objeto, c));
const campoSobrante = (objeto, campos) => Object.keys(objeto).find((c) => !campos.includes(c));

/** Devuelve { movimiento } si está bien, o { problema } con el motivo. */
function revisarMovimiento(m) {
  if (!esObjeto(m)) return { problema: 'no es un movimiento (debe ser un objeto).' };

  const falta = campoFaltante(m, CAMPOS_MOVIMIENTO);
  if (falta) return { problema: `le falta el campo ${citar(falta)}.` };
  const sobra = campoSobrante(m, CAMPOS_MOVIMIENTO);
  if (sobra !== undefined) return { problema: `tiene un campo que no se reconoce: ${citar(sobra)}.` };

  // Aquí los tipos deben ser exactos. El formulario es más tolerante (acepta
  // "15000" como texto y pone la cuenta él mismo), así que esto va primero.
  if (!Number.isInteger(m.id) || m.id < 1 || m.id > ID_MAXIMO) {
    return { problema: 'el id debe ser un número entero entre 1 y 1.000.000.000.' };
  }
  if (typeof m.monto !== 'number') return { problema: 'el monto debe ser un número, sin comillas.' };
  if (m.cuentaId !== 'Efectivo') return { problema: 'la cuenta debe ser "Efectivo".' };
  if (m.cuentaDestinoId !== null) return { problema: 'el campo cuentaDestinoId debe ser null.' };
  if (typeof m.nota !== 'string') return { problema: 'la nota debe ser texto.' };
  if (m.nota.length > 200) return { problema: 'la nota puede tener hasta 200 caracteres.' };

  // Rangos y categorías: las mismas reglas que el formulario.
  const revision = validarMovimiento(m);
  if (!revision.ok) {
    const [, mensaje] = MENSAJES.find(([campo]) => revision.errores[campo]);
    return { problema: mensaje };
  }
  return { movimiento: { id: m.id, ...revision.movimiento } };
}

/**
 * Revisa la lista de movimientos, incluidos los ids repetidos.
 * Devuelve { ok, movimientos, error }. Es todo o nada.
 */
export function validarMovimientosRespaldo(lista) {
  const mal = (error) => ({ ok: false, movimientos: null, error });
  if (!Array.isArray(lista)) return mal('El campo "movimientos" debe ser una lista.');

  const movimientos = [];
  const posiciones = new Map(); // id -> posición (contando desde 1)
  for (const [indice, elemento] of lista.entries()) {
    const posicion = indice + 1;
    const { movimiento, problema } = revisarMovimiento(elemento);
    if (problema) return mal(`Movimiento ${posicion}: ${problema}`);
    if (posiciones.has(movimiento.id)) {
      return mal(
        `Movimiento ${posicion}: el id ${movimiento.id} está repetido (ya lo usa el movimiento ${posiciones.get(movimiento.id)}).`,
      );
    }
    posiciones.set(movimiento.id, posicion);
    movimientos.push(movimiento);
  }
  return { ok: true, movimientos, error: '' };
}

/** Revisa el texto de un archivo. Devuelve { ok, respaldo, error }. */
export function leerRespaldo(texto) {
  const mal = (error) => ({ ok: false, respaldo: null, error });

  if (typeof texto !== 'string' || texto.trim() === '') return mal('El archivo está vacío.');

  let datos;
  try {
    datos = JSON.parse(texto);
  } catch {
    return mal('El archivo no es un JSON válido o está incompleto.');
  }
  if (!esObjeto(datos)) return mal('El archivo no es un respaldo de esta app.');

  const falta = campoFaltante(datos, CAMPOS_ARCHIVO);
  if (falta) return mal(`Al archivo le falta el campo "${falta}".`);
  if (datos.app !== APP_RESPALDO) return mal('El archivo no es de esta app.');

  // La versión se mira antes que los campos de más: un formato nuevo puede
  // traer campos que aquí no se conocen.
  if (Number.isInteger(datos.version) && datos.version > VERSION_RESPALDO) {
    return mal('El respaldo viene de una versión más nueva de la app. Actualízala e intenta de nuevo.');
  }
  if (datos.version !== VERSION_RESPALDO) return mal('El campo "version" debe ser el número 1.');

  const sobra = campoSobrante(datos, CAMPOS_ARCHIVO);
  if (sobra !== undefined) return mal(`El archivo tiene un campo que no se reconoce: ${citar(sobra)}.`);
  if (!validarFecha(datos.exportado).ok) return mal('La fecha "exportado" no es válida.');

  const revision = validarMovimientosRespaldo(datos.movimientos);
  if (!revision.ok) return mal(revision.error);

  return {
    ok: true,
    respaldo: {
      app: APP_RESPALDO,
      version: VERSION_RESPALDO,
      exportado: datos.exportado,
      movimientos: revision.movimientos,
    },
    error: '',
  };
}

/**
 * Texto de la pregunta antes de reemplazar. `actuales` es cuántos movimientos
 * hay ahora; `respaldo` es el ya revisado por `leerRespaldo`.
 */
export function textoConfirmacion(actuales, respaldo) {
  const [anio, mes, dia] = respaldo.exportado.split('-'); // sin crear fechas
  return [
    '¿Reemplazar los movimientos con este respaldo?',
    '',
    `Movimientos actuales: ${actuales}`,
    `Movimientos en el archivo: ${respaldo.movimientos.length}`,
    `Fecha del respaldo: ${dia}/${mes}/${anio}`,
    '',
    'Se reemplazarán TODOS los movimientos actuales. Esto no se puede deshacer.',
    'Si no tienes una copia de lo actual, cancela y exporta primero.',
  ].join('\n');
}
