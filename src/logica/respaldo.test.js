import { describe, it, expect } from 'vitest';
import {
  APP_RESPALDO,
  VERSION_RESPALDO,
  TAMANO_MAXIMO,
  ID_MAXIMO,
  nombreRespaldo,
  crearRespaldo,
  validarTamano,
  leerRespaldo,
  validarMovimientosRespaldo,
  textoConfirmacion,
} from './respaldo.js';
import { validarMovimiento } from './movimiento.js';

function movimiento(extra = {}) {
  return {
    id: 1,
    tipo: 'gasto',
    monto: 15000,
    fecha: '2026-12-10',
    categoriaId: 'comida',
    cuentaId: 'Efectivo',
    cuentaDestinoId: null,
    nota: 'Almuerzo',
    ...extra,
  };
}

function archivo(extra = {}) {
  return { app: 'gastos-casa', version: 1, exportado: '2026-12-12', movimientos: [movimiento()], ...extra };
}

const leer = (objeto) => leerRespaldo(JSON.stringify(objeto));
const sin = (objeto, campo) => {
  const copia = { ...objeto };
  delete copia[campo];
  return copia;
};

/** El archivo se rechaza, sin datos, con un mensaje que cumple el patrón. */
function rechazado(resultado, patron) {
  expect(resultado.ok).toBe(false);
  expect(resultado.respaldo).toBeNull();
  expect(resultado.error).toMatch(patron);
}

describe('nombreRespaldo', () => {
  it('usa la fecha local a las 23:30', () => {
    expect(nombreRespaldo(new Date(2026, 11, 12, 23, 30))).toBe('respaldo-2026-12-12.json');
  });

  it('usa la fecha local a las 00:30', () => {
    expect(nombreRespaldo(new Date(2026, 0, 5, 0, 30))).toBe('respaldo-2026-01-05.json');
  });
});

describe('crearRespaldo', () => {
  const ahora = new Date(2026, 11, 12, 23, 30);

  it('incluye app, version, exportado y los 8 campos de cada movimiento', () => {
    const respaldo = crearRespaldo([movimiento()], ahora);
    expect(respaldo).toEqual(archivo());
    expect(respaldo.app).toBe(APP_RESPALDO);
    expect(respaldo.version).toBe(VERSION_RESPALDO);
  });

  it('copia solo los campos conocidos y no modifica la entrada', () => {
    const original = [movimiento({ sobrante: 'x' })];
    const copia = structuredClone(original);
    const respaldo = crearRespaldo(original, ahora);
    expect(respaldo.movimientos[0]).not.toHaveProperty('sobrante');
    expect(respaldo.movimientos[0]).not.toBe(original[0]);
    expect(original).toEqual(copia);
  });

  it('acepta la lista vacía', () => {
    const respaldo = crearRespaldo([], ahora);
    expect(respaldo.movimientos).toEqual([]);
    expect(leer(respaldo).ok).toBe(true);
  });

  it('lo que guarda la app se puede volver a leer igual, con tildes y ñ', () => {
    const guardados = [
      { tipo: 'gasto', monto: '100000000000', fecha: '2028-02-29', categoriaId: 'educacion', nota: '  Año ñ á  ' },
      { tipo: 'ingreso', monto: '1', fecha: '1900-01-01', categoriaId: 'salario' },
    ].map((entrada, i) => ({ ...validarMovimiento(entrada).movimiento, id: i + 1 }));
    const resultado = leerRespaldo(JSON.stringify(crearRespaldo(guardados, ahora), null, 2));
    expect(resultado.ok).toBe(true);
    expect(resultado.respaldo.movimientos).toEqual(guardados);
    expect(resultado.respaldo.movimientos[0].nota).toBe('Año ñ á');
  });
});

describe('validarTamano', () => {
  it('acepta hasta 10 MB', () => {
    expect(TAMANO_MAXIMO).toBe(10 * 1024 * 1024);
    expect(validarTamano(0).ok).toBe(true);
    expect(validarTamano(TAMANO_MAXIMO).ok).toBe(true);
  });

  it.each([TAMANO_MAXIMO + 1, -1, NaN, undefined, '100'])('rechaza %s', (bytes) => {
    const resultado = validarTamano(bytes);
    expect(resultado.ok).toBe(false);
    expect(resultado.error).toMatch(/10 MB/);
  });
});

describe('leerRespaldo: el archivo', () => {
  it('acepta un respaldo correcto', () => {
    const resultado = leer(archivo());
    expect(resultado).toEqual({ ok: true, respaldo: archivo(), error: '' });
  });

  it.each(['', '   ', '\n\t', undefined, null, 5])('rechaza un archivo vacío o sin texto: %j', (texto) => {
    rechazado(leerRespaldo(texto), /vacío/);
  });

  it.each([
    ['texto suelto', 'hola'],
    ['JSON cortado', '{"app":"gastos-casa","version":1,"movimientos":['],
    ['coma sobrante', '{"app":"gastos-casa",}'],
    ['comillas simples', "{'app':'gastos-casa'}"],
  ])('rechaza %s', (_nombre, texto) => {
    rechazado(leerRespaldo(texto), /no es un JSON válido|incompleto/);
  });

  it.each(['[]', '[{}]', '5', '"texto"', 'null', 'true'])('rechaza la raíz %s', (texto) => {
    rechazado(leerRespaldo(texto), /no es un respaldo/);
  });

  it.each(['app', 'version', 'exportado', 'movimientos'])('rechaza si falta "%s"', (campo) => {
    rechazado(leer(sin(archivo(), campo)), new RegExp(`falta el campo "${campo}"`));
  });

  it('rechaza un campo de más', () => {
    rechazado(leer(archivo({ cuentas: [] })), /no se reconoce: "cuentas"/);
  });

  it('rechaza un campo "__proto__"', () => {
    const texto = JSON.stringify(archivo()).replace('{', '{"__proto__":{"x":1},');
    rechazado(leerRespaldo(texto), /no se reconoce/);
  });

  it.each(['otra-app', '', 'Gastos-Casa', 1, null])('rechaza app %j', (app) => {
    rechazado(leer(archivo({ app })), /no es de esta app/);
  });

  it.each([2, 99])('rechaza la versión %s diciendo que es más nueva', (version) => {
    rechazado(leer(archivo({ version })), /versión más nueva/);
  });

  it('dice que es más nueva aunque traiga campos que no conoce', () => {
    rechazado(leer(archivo({ version: 2, cuentas: [] })), /versión más nueva/);
  });

  it.each(['1', 0, -1, 1.5, null, true])('rechaza la versión %j', (version) => {
    rechazado(leer(archivo({ version })), /"version" debe ser el número 1/);
  });

  it.each(['2026-02-30', '12/12/2026', '', 20261212, null])('rechaza exportado %j', (exportado) => {
    rechazado(leer(archivo({ exportado })), /exportado/);
  });

  it.each([{}, 'x', 5, null])('rechaza movimientos %j', (movimientos) => {
    rechazado(leer(archivo({ movimientos })), /debe ser una lista/);
  });
});

describe('leerRespaldo: cada movimiento', () => {
  const con = (extra) => leer(archivo({ movimientos: [movimiento(extra)] }));
  const unoMalo = (extra, patron) => {
    const resultado = con(extra);
    rechazado(resultado, patron);
    expect(resultado.error).toMatch(/^Movimiento 1:/);
  };

  it.each([null, 5, 'x', []])('rechaza un elemento que no es un objeto: %j', (elemento) => {
    rechazado(leer(archivo({ movimientos: [elemento] })), /^Movimiento 1:.*objeto/);
  });

  it.each(Object.keys(movimiento()))('rechaza si falta "%s"', (campo) => {
    rechazado(
      leer(archivo({ movimientos: [sin(movimiento(), campo)] })),
      new RegExp(`^Movimiento 1: le falta el campo "${campo}"`),
    );
  });

  it('rechaza un campo de más', () => {
    unoMalo({ color: 'rojo' }, /no se reconoce: "color"/);
  });

  it('recorta en el mensaje un nombre de campo muy largo', () => {
    const resultado = con({ ['x'.repeat(500)]: 1 });
    expect(resultado.error.length).toBeLessThan(120);
  });

  it.each(['15000', '', null, true, [15000]])('rechaza el monto que no es un número: %j', (monto) => {
    unoMalo({ monto }, /monto debe ser un número/);
  });

  it.each([0, -5, 1.5, 100_000_000_001, 1e21])('rechaza el monto %s', (monto) => {
    unoMalo({ monto }, /monto debe ser un entero mayor que cero/);
  });

  it('rechaza un monto que JSON convierte en infinito', () => {
    const texto = JSON.stringify(archivo()).replace('"monto":15000', '"monto":1e999');
    rechazado(leerRespaldo(texto), /^Movimiento 1: el monto/);
  });

  it.each(['2026-02-30', '2027-02-29', '2026-13-01', '26-1-1', '1899-12-31', '2101-01-01', '', 20261210, null])(
    'rechaza la fecha %j',
    (fecha) => {
      unoMalo({ fecha }, /fecha/);
    },
  );

  it.each(['transferencia', 'Gasto', '', null])('rechaza el tipo %j', (tipo) => {
    unoMalo({ tipo }, /tipo debe ser "ingreso" o "gasto"/);
  });

  it.each(['inventada', '', null, 3, 'salario'])('rechaza la categoría %j en un gasto', (categoriaId) => {
    unoMalo({ categoriaId }, /categoría no existe o no corresponde/);
  });

  it('rechaza una categoría de gasto en un ingreso', () => {
    unoMalo({ tipo: 'ingreso', categoriaId: 'comida' }, /categoría/);
  });

  it.each(['Banco', 'efectivo', '', null])('rechaza la cuenta %j', (cuentaId) => {
    unoMalo({ cuentaId }, /cuenta debe ser "Efectivo"/);
  });

  it.each(['Efectivo', '', 0, false])('rechaza cuentaDestinoId %j', (cuentaDestinoId) => {
    unoMalo({ cuentaDestinoId }, /cuentaDestinoId/);
  });

  it('acepta una nota vacía o de 200 caracteres', () => {
    expect(con({ nota: '' }).ok).toBe(true);
    expect(con({ nota: 'a'.repeat(200) }).ok).toBe(true);
  });

  it.each(['a'.repeat(201), `${'a'.repeat(200)} `])('rechaza una nota de 201 caracteres (%#)', (nota) => {
    unoMalo({ nota }, /hasta 200 caracteres/);
  });

  it.each([null, 5, {}, ['x']])('rechaza la nota que no es texto: %j', (nota) => {
    unoMalo({ nota }, /nota debe ser texto/);
  });

  it('deja el HTML de una nota como texto', () => {
    const nota = '<img src=x onerror=alert(1)>';
    expect(con({ nota }).respaldo.movimientos[0].nota).toBe(nota);
  });

  it.each([0, -1, 1.5, '1', null, ID_MAXIMO + 1])('rechaza el id %j', (id) => {
    unoMalo({ id }, /id debe ser un número entero entre 1 y 1\.000\.000\.000/);
  });

  it('acepta los ids de los extremos', () => {
    const movimientos = [movimiento({ id: 1 }), movimiento({ id: ID_MAXIMO })];
    expect(leer(archivo({ movimientos })).ok).toBe(true);
  });

  it('rechaza ids repetidos y dice cuáles', () => {
    const movimientos = [movimiento({ id: 7 }), movimiento({ id: 8 }), movimiento({ id: 7 })];
    rechazado(leer(archivo({ movimientos })), /^Movimiento 3: el id 7 está repetido.*movimiento 1/);
  });

  it('un movimiento malo entre buenos rechaza todo el archivo y dice cuál', () => {
    const movimientos = [movimiento({ id: 1 }), movimiento({ id: 2, monto: -5 }), movimiento({ id: 3 })];
    rechazado(leer(archivo({ movimientos })), /^Movimiento 2: el monto/);
  });
});

describe('validarMovimientosRespaldo', () => {
  it('devuelve copias de los movimientos válidos', () => {
    const lista = [movimiento()];
    const resultado = validarMovimientosRespaldo(lista);
    expect(resultado).toEqual({ ok: true, movimientos: lista, error: '' });
    expect(resultado.movimientos[0]).not.toBe(lista[0]);
  });

  it('con un dato inválido no devuelve ningún movimiento', () => {
    const resultado = validarMovimientosRespaldo([movimiento(), movimiento({ id: 2, monto: 0 })]);
    expect(resultado.ok).toBe(false);
    expect(resultado.movimientos).toBeNull();
    expect(resultado.error).toMatch(/^Movimiento 2:/);
  });

  it('rechaza algo que no es una lista', () => {
    expect(validarMovimientosRespaldo(undefined).ok).toBe(false);
  });
});

describe('textoConfirmacion', () => {
  const respaldo = { exportado: '2026-12-05', movimientos: [{ id: 1 }, { id: 2 }, { id: 3 }] };

  it('muestra los movimientos actuales y los del archivo', () => {
    const texto = textoConfirmacion(7, respaldo);
    expect(texto).toContain('Movimientos actuales: 7');
    expect(texto).toContain('Movimientos en el archivo: 3');
  });

  it('muestra la fecha del respaldo como DD/MM/AAAA', () => {
    expect(textoConfirmacion(0, respaldo)).toContain('Fecha del respaldo: 05/12/2026');
  });

  it('avisa que se reemplazan TODOS y que no se puede deshacer', () => {
    const texto = textoConfirmacion(7, respaldo);
    expect(texto).toContain('Se reemplazarán TODOS los movimientos actuales.');
    expect(texto).toContain('Esto no se puede deshacer.');
  });

  it('termina con la línea de exportar primero', () => {
    const lineas = textoConfirmacion(7, respaldo).split('\n');
    expect(lineas.at(-1)).toBe('Si no tienes una copia de lo actual, cancela y exporta primero.');
  });

  it('funciona con 0 actuales y archivo vacío', () => {
    const texto = textoConfirmacion(0, { exportado: '2026-01-31', movimientos: [] });
    expect(texto).toContain('Movimientos actuales: 0');
    expect(texto).toContain('Movimientos en el archivo: 0');
  });
});
