import { describe, it, expect } from 'vitest';
import { categoriasPorTipo, nombreCategoria, validarCategoria } from './categorias.js';

describe('categoriasPorTipo', () => {
  it('devuelve las 10 de gasto y las 2 de ingreso', () => {
    expect(categoriasPorTipo('gasto')).toHaveLength(10);
    expect(categoriasPorTipo('ingreso').map((c) => c.nombre)).toEqual(['Salario', 'Otros ingresos']);
  });

  it('un tipo desconocido devuelve lista vacía', () => {
    expect(categoriasPorTipo('transferencia')).toEqual([]);
    expect(categoriasPorTipo('')).toEqual([]);
    expect(categoriasPorTipo(undefined)).toEqual([]);
    expect(categoriasPorTipo('__proto__')).toEqual([]);
    expect(categoriasPorTipo('constructor')).toEqual([]);
  });

  it('los ids son únicos entre gastos e ingresos', () => {
    const ids = [...categoriasPorTipo('gasto'), ...categoriasPorTipo('ingreso')].map((c) => c.id);
    expect(new Set(ids).size).toBe(ids.length);
  });

  it('la lista no se puede alterar desde fuera', () => {
    expect(() => categoriasPorTipo('gasto').push({ id: 'x', nombre: 'X' })).toThrow();
    expect(Object.isFrozen(categoriasPorTipo('gasto')[0])).toBe(true);
  });
});

describe('nombreCategoria', () => {
  it('devuelve el nombre para mostrar', () => {
    expect(nombreCategoria('educacion')).toBe('Educación');
    expect(nombreCategoria('salario')).toBe('Salario');
  });

  it('devuelve null si no existe', () => {
    expect(nombreCategoria('inventada')).toBeNull();
    expect(nombreCategoria('')).toBeNull();
    expect(nombreCategoria(undefined)).toBeNull();
  });
});

describe('validarCategoria', () => {
  it('acepta una categoría de gasto para un gasto', () => {
    expect(validarCategoria('gasto', 'comida')).toEqual({ ok: true, valor: 'comida' });
  });

  it('acepta una categoría de ingreso para un ingreso', () => {
    expect(validarCategoria('ingreso', 'salario')).toEqual({ ok: true, valor: 'salario' });
  });

  it('rechaza una categoría de gasto en un ingreso, y al revés', () => {
    expect(validarCategoria('ingreso', 'comida')).toEqual({
      ok: false,
      error: 'La categoría no corresponde al tipo elegido.',
    });
    expect(validarCategoria('gasto', 'salario').ok).toBe(false);
  });

  it.each([
    ['vacía', ''],
    ['undefined', undefined],
    ['null', null],
    ['número', 1],
    ['objeto', { id: 'comida' }],
  ])('rechaza categoría %s pidiendo elegir una', (_nombre, id) => {
    expect(validarCategoria('gasto', id)).toEqual({ ok: false, error: 'Elige una categoría.' });
  });

  it('rechaza una categoría inexistente', () => {
    expect(validarCategoria('gasto', 'inventada').ok).toBe(false);
    expect(validarCategoria('gasto', 'Comida').ok).toBe(false); // el id es 'comida', no el nombre
    expect(validarCategoria('gasto', '__proto__').ok).toBe(false);
  });

  it('rechaza si el tipo no es válido', () => {
    expect(validarCategoria('transferencia', 'comida').ok).toBe(false);
    expect(validarCategoria(undefined, 'comida').ok).toBe(false);
  });
});
