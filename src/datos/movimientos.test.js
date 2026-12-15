import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest';
import { deleteDB } from 'idb';
import { NOMBRE_BASE, cerrarBase, abrirBase, ALMACEN_MOVIMIENTOS } from './db.js';
import { crear, listar, obtener, actualizar, borrar, reemplazarTodo, ErrorValidacion } from './movimientos.js';
import { crearRespaldo, leerRespaldo } from '../logica/respaldo.js';

function gasto(extra = {}) {
  return { tipo: 'gasto', monto: '15000', fecha: '2026-03-10', categoriaId: 'comida', nota: 'Almuerzo', ...extra };
}

// Cada prueba parte de una base nueva y vacía.
beforeEach(async () => {
  await cerrarBase();
  await deleteDB(NOMBRE_BASE);
});
afterEach(async () => {
  await cerrarBase();
});

describe('abrirBase', () => {
  it('crea el almacén movimientos con el índice por fecha', async () => {
    const db = await abrirBase();
    expect(db.version).toBe(1);
    expect(db.objectStoreNames.contains(ALMACEN_MOVIMIENTOS)).toBe(true);
    const almacen = db.transaction(ALMACEN_MOVIMIENTOS).store;
    expect(almacen.indexNames.contains('fecha')).toBe(true);
    expect(almacen.autoIncrement).toBe(true);
  });

  it('reutiliza la misma conexión en llamadas seguidas', async () => {
    const a = await abrirBase();
    const b = await abrirBase();
    expect(a).toBe(b);
  });
});

describe('crear y listar', () => {
  it('lista vacía al inicio', async () => {
    expect(await listar()).toEqual([]);
  });

  it('crea un movimiento y lo lista con su id', async () => {
    const creado = await crear(gasto());
    expect(creado.id).toBeGreaterThan(0);
    expect(creado).toMatchObject({
      tipo: 'gasto',
      monto: 15000,
      fecha: '2026-03-10',
      categoriaId: 'comida',
      cuentaId: 'Efectivo',
      nota: 'Almuerzo',
    });
    expect(await listar()).toEqual([creado]);
  });

  it('asigna ids crecientes', async () => {
    const a = await crear(gasto());
    const b = await crear(gasto());
    expect(b.id).toBeGreaterThan(a.id);
  });

  it('guarda la nota recortada y fija la cuenta Efectivo aunque la entrada traiga otra', async () => {
    const creado = await crear(gasto({ nota: '  hola  ', cuentaId: 'Banco' }));
    expect(creado.nota).toBe('hola');
    expect(creado.cuentaId).toBe('Efectivo');
  });

  it('un movimiento inválido lanza ErrorValidacion con errores por campo y no escribe', async () => {
    const error = await crear(gasto({ monto: '0', fecha: '2026-02-30' })).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorValidacion);
    expect(Object.keys(error.errores).sort()).toEqual(['fecha', 'monto']);
    expect(await listar()).toEqual([]);
  });

  it.each([
    ['monto vacío', { monto: '' }],
    ['monto negativo', { monto: '-5' }],
    ['monto decimal', { monto: '1.5' }],
    ['tipo transferencia', { tipo: 'transferencia' }],
    ['categoría de otro tipo', { categoriaId: 'salario' }],
    ['categoría inexistente', { categoriaId: 'xyz' }],
    ['nota de 201 caracteres', { nota: 'a'.repeat(201) }],
  ])('rechaza %s sin escribir', async (_nombre, cambio) => {
    await expect(crear(gasto(cambio))).rejects.toBeInstanceOf(ErrorValidacion);
    expect(await listar()).toEqual([]);
  });

  it.each([[null], [undefined], ['texto'], [[]]])('rechaza una entrada que no es objeto (%s)', async (entrada) => {
    await expect(crear(entrada)).rejects.toBeInstanceOf(ErrorValidacion);
    expect(await listar()).toEqual([]);
  });

  it('un inválido no afecta a los ya guardados', async () => {
    const ok = await crear(gasto());
    await expect(crear(gasto({ monto: 'abc' }))).rejects.toBeInstanceOf(ErrorValidacion);
    expect(await listar()).toEqual([ok]);
  });

  it('los datos persisten al cerrar y reabrir la conexión', async () => {
    const creado = await crear(gasto());
    await cerrarBase();
    expect(await listar()).toEqual([creado]);
  });
});

describe('obtener', () => {
  it('devuelve el movimiento por id', async () => {
    const creado = await crear(gasto());
    expect(await obtener(creado.id)).toEqual(creado);
  });

  it('devuelve undefined si el id no existe', async () => {
    expect(await obtener(999)).toBeUndefined();
  });

  it.each([[undefined], [null], ['1'], [1.5], [0], [-1], [NaN]])('devuelve undefined con id no válido (%s)', async (id) => {
    await crear(gasto());
    expect(await obtener(id)).toBeUndefined();
  });
});

describe('actualizar', () => {
  it('un cambio válido modifica el registro y conserva el id', async () => {
    const creado = await crear(gasto());
    const nuevo = await actualizar(
      creado.id,
      gasto({ monto: '20000', categoriaId: 'mercado', fecha: '2026-03-11', nota: 'Cambiado' }),
    );
    expect(nuevo).toMatchObject({ id: creado.id, monto: 20000, categoriaId: 'mercado', fecha: '2026-03-11', nota: 'Cambiado' });
    expect(await obtener(creado.id)).toEqual(nuevo);
    expect(await listar()).toHaveLength(1);
  });

  it('puede cambiar el tipo si la categoría es coherente', async () => {
    const creado = await crear(gasto());
    const nuevo = await actualizar(creado.id, { tipo: 'ingreso', monto: '100', fecha: '2026-03-10', categoriaId: 'salario' });
    expect(nuevo.tipo).toBe('ingreso');
    expect(nuevo.nota).toBe('');
  });

  it('uno inválido lanza ErrorValidacion y deja el original intacto', async () => {
    const creado = await crear(gasto());
    const error = await actualizar(creado.id, gasto({ monto: '0' })).catch((e) => e);
    expect(error).toBeInstanceOf(ErrorValidacion);
    expect(error.errores).toHaveProperty('monto');
    expect(await obtener(creado.id)).toEqual(creado);
  });

  it('un id inexistente lanza error y no crea nada', async () => {
    await expect(actualizar(999, gasto())).rejects.toThrow('no existe');
    expect(await listar()).toEqual([]);
  });

  it.each([[undefined], [null], ['1'], [1.5], [0], [-1]])('un id no válido (%s) lanza error y no modifica', async (id) => {
    const creado = await crear(gasto());
    await expect(actualizar(id, gasto({ monto: '1' }))).rejects.toThrow();
    expect(await listar()).toEqual([creado]);
  });

  it('no modifica solo el que se pide: los demás quedan igual', async () => {
    const a = await crear(gasto());
    const b = await crear(gasto({ monto: '5000' }));
    await actualizar(a.id, gasto({ monto: '1' }));
    expect(await obtener(b.id)).toEqual(b);
  });
});

describe('borrar', () => {
  it('quita el movimiento', async () => {
    const creado = await crear(gasto());
    await borrar(creado.id);
    expect(await obtener(creado.id)).toBeUndefined();
    expect(await listar()).toEqual([]);
  });

  it('borrar un id inexistente no rompe nada ni toca a los demás', async () => {
    const creado = await crear(gasto());
    await expect(borrar(999)).resolves.toBeUndefined();
    expect(await listar()).toEqual([creado]);
  });

  it.each([[undefined], [null], ['1'], [1.5], [0], [-1]])('borrar con id no válido (%s) no hace nada', async (id) => {
    const creado = await crear(gasto());
    await expect(borrar(id)).resolves.toBeUndefined();
    expect(await listar()).toEqual([creado]);
  });

  it('borra solo el pedido', async () => {
    const a = await crear(gasto());
    const b = await crear(gasto({ monto: '5000' }));
    await borrar(a.id);
    expect(await listar()).toEqual([b]);
  });

  it('borrar dos veces el mismo id no rompe', async () => {
    const creado = await crear(gasto());
    await borrar(creado.id);
    await expect(borrar(creado.id)).resolves.toBeUndefined();
  });
});

describe('reemplazarTodo', () => {
  // Movimiento tal como viene en un respaldo (con id y los 8 campos).
  function deRespaldo(id, extra = {}) {
    return {
      id,
      tipo: 'gasto',
      monto: 1000 * id,
      fecha: '2026-03-10',
      categoriaId: 'comida',
      cuentaId: 'Efectivo',
      cuentaDestinoId: null,
      nota: `nota ${id}`,
      ...extra,
    };
  }

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it('reemplaza lo anterior y conserva los ids del archivo', async () => {
    await crear(gasto());
    await crear(gasto());
    const lista = [deRespaldo(7), deRespaldo(42), deRespaldo(3)];
    expect(await reemplazarTodo(lista)).toBe(3);
    const guardados = (await listar()).sort((a, b) => a.id - b.id);
    expect(guardados).toEqual([deRespaldo(3), deRespaldo(7), deRespaldo(42)]);
  });

  it.each([
    ['un dato inválido', [deRespaldo(1), deRespaldo(2, { monto: 0 })]],
    ['un id repetido', [deRespaldo(1), deRespaldo(1)]],
    ['un campo de más', [deRespaldo(1, { extra: 'x' })]],
    ['algo que no es una lista', { movimientos: [] }],
    ['null', null],
  ])('un archivo rechazado (%s) deja la base igual', async (_nombre, lista) => {
    const a = await crear(gasto());
    const b = await crear(gasto({ monto: '5000' }));
    await expect(reemplazarTodo(lista)).rejects.toThrow();
    expect((await listar()).sort((x, y) => x.id - y.id)).toEqual([a, b]);
  });

  it('si falla a la mitad quedan los datos anteriores', async () => {
    const a = await crear(gasto());
    const b = await crear(gasto({ monto: '5000' }));

    // Hace fallar la segunda escritura de movimientos importados.
    const original = IDBObjectStore.prototype.add;
    let llamadas = 0;
    vi.spyOn(IDBObjectStore.prototype, 'add').mockImplementation(function (...args) {
      llamadas += 1;
      if (llamadas === 2) throw new Error('fallo forzado');
      return original.apply(this, args);
    });

    await expect(reemplazarTodo([deRespaldo(10), deRespaldo(11), deRespaldo(12)])).rejects.toThrow('fallo forzado');
    expect(llamadas).toBe(2);
    vi.restoreAllMocks();

    expect((await listar()).sort((x, y) => x.id - y.id)).toEqual([a, b]);
  });

  it('con una lista vacía deja la base vacía', async () => {
    await crear(gasto());
    expect(await reemplazarTodo([])).toBe(0);
    expect(await listar()).toEqual([]);
  });

  it('con una lista vacía sobre una base vacía no falla', async () => {
    expect(await reemplazarTodo([])).toBe(0);
    expect(await listar()).toEqual([]);
  });

  it('crear después de importar da un id mayor que los importados y no pisa ninguno', async () => {
    await reemplazarTodo([deRespaldo(5), deRespaldo(20)]);
    const nuevo = await crear(gasto());
    expect(nuevo.id).toBeGreaterThan(20);
    const ids = (await listar()).map((m) => m.id).sort((x, y) => x - y);
    expect(ids).toEqual([5, 20, nuevo.id]);
  });

  it('el id nuevo es mayor que cualquiera usado antes, aunque ese movimiento ya no exista', async () => {
    await crear(gasto());
    await crear(gasto());
    const ultimo = await crear(gasto()); // id 3
    await reemplazarTodo([deRespaldo(1)]); // los ids 2 y 3 desaparecen
    const nuevo = await crear(gasto());
    expect(nuevo.id).toBeGreaterThan(ultimo.id);
  });

  it('crear después de reemplazar con lista vacía tampoco reutiliza ids viejos', async () => {
    const viejo = await crear(gasto());
    await reemplazarTodo([]);
    const nuevo = await crear(gasto());
    expect(nuevo.id).toBeGreaterThan(viejo.id);
  });

  it('ida y vuelta: exportar, cambiar e importar deja exactamente lo mismo', async () => {
    await crear(gasto());
    await crear(gasto({ tipo: 'ingreso', categoriaId: 'salario', monto: '2000000', nota: '' }));
    await crear(gasto({ monto: '8000', fecha: '2026-04-01', nota: '<b>hola</b>' }));
    const antes = (await listar()).sort((x, y) => x.id - y.id);

    const texto = JSON.stringify(crearRespaldo(await listar()));

    // Se cambia la base: se borra uno, se edita otro y se crea uno nuevo.
    await borrar(antes[0].id);
    await actualizar(antes[1].id, gasto({ monto: '1' }));
    await crear(gasto({ monto: '999' }));

    const leido = leerRespaldo(texto);
    expect(leido.ok).toBe(true);
    await reemplazarTodo(leido.respaldo.movimientos);

    expect((await listar()).sort((x, y) => x.id - y.id)).toEqual(antes);
  });
});
