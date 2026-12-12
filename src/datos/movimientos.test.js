import 'fake-indexeddb/auto';
import { describe, it, expect, beforeEach, afterEach } from 'vitest';
import { deleteDB } from 'idb';
import { NOMBRE_BASE, cerrarBase, abrirBase, ALMACEN_MOVIMIENTOS } from './db.js';
import { crear, listar, obtener, actualizar, borrar, ErrorValidacion } from './movimientos.js';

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
