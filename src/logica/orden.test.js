import { describe, it, expect } from 'vitest';
import { ordenarRecientes } from './orden.js';

const mov = (id, fecha) => ({ id, fecha });

describe('ordenarRecientes', () => {
  it('pone primero la fecha más nueva', () => {
    const lista = [mov(1, '2026-01-10'), mov(2, '2026-03-05'), mov(3, '2025-12-31')];
    expect(ordenarRecientes(lista).map((m) => m.id)).toEqual([2, 1, 3]);
  });

  it('con la misma fecha, va primero el de mayor id (el registrado después)', () => {
    const lista = [mov(1, '2026-05-01'), mov(3, '2026-05-01'), mov(2, '2026-05-01')];
    expect(ordenarRecientes(lista).map((m) => m.id)).toEqual([3, 2, 1]);
  });

  it('mezcla fechas distintas y repetidas', () => {
    const lista = [mov(1, '2026-05-01'), mov(2, '2026-06-01'), mov(3, '2026-05-01'), mov(4, '2026-06-01')];
    expect(ordenarRecientes(lista).map((m) => m.id)).toEqual([4, 2, 3, 1]);
  });

  it('ordena bien cambios de mes y de año', () => {
    const lista = [mov(1, '2026-01-31'), mov(2, '2026-02-01'), mov(3, '2025-12-31'), mov(4, '2026-10-02')];
    expect(ordenarRecientes(lista).map((m) => m.fecha)).toEqual([
      '2026-10-02',
      '2026-02-01',
      '2026-01-31',
      '2025-12-31',
    ]);
  });

  it('una lista vacía devuelve una lista vacía', () => {
    expect(ordenarRecientes([])).toEqual([]);
  });

  it('una lista de un solo elemento queda igual', () => {
    expect(ordenarRecientes([mov(1, '2026-01-01')])).toEqual([mov(1, '2026-01-01')]);
  });

  it('no modifica la lista original y devuelve otra lista', () => {
    const lista = [mov(1, '2026-01-10'), mov(2, '2026-03-05')];
    const copia = lista.map((m) => ({ ...m }));
    const resultado = ordenarRecientes(lista);
    expect(lista).toEqual(copia);
    expect(resultado).not.toBe(lista);
  });
});
