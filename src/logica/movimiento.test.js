import { describe, it, expect } from 'vitest';
import { validarMovimiento, NOTA_MAXIMA } from './movimiento.js';

const valido = () => ({
  tipo: 'gasto',
  monto: '15000',
  fecha: '2026-11-29',
  categoriaId: 'comida',
  nota: 'Almuerzo',
});

describe('validarMovimiento — válidos', () => {
  it('acepta un gasto correcto y arma el movimiento a guardar', () => {
    const r = validarMovimiento(valido());
    expect(r.ok).toBe(true);
    expect(r.errores).toEqual({});
    expect(r.movimiento).toEqual({
      tipo: 'gasto',
      monto: 15000,
      fecha: '2026-11-29',
      categoriaId: 'comida',
      cuentaId: 'Efectivo',
      cuentaDestinoId: null,
      nota: 'Almuerzo',
    });
  });

  it('acepta un ingreso correcto', () => {
    const r = validarMovimiento({ ...valido(), tipo: 'ingreso', categoriaId: 'salario' });
    expect(r.ok).toBe(true);
    expect(r.movimiento.tipo).toBe('ingreso');
  });

  it('la nota es opcional: ausente, null o vacía queda como texto vacío', () => {
    for (const nota of [undefined, null, '', '   ']) {
      const r = validarMovimiento({ ...valido(), nota });
      expect(r.ok).toBe(true);
      expect(r.movimiento.nota).toBe('');
    }
  });

  it('recorta los espacios de la nota', () => {
    const r = validarMovimiento({ ...valido(), nota: '  Almuerzo  ' });
    expect(r.movimiento.nota).toBe('Almuerzo');
  });

  it('una nota de 200 caracteres pasa', () => {
    const r = validarMovimiento({ ...valido(), nota: 'a'.repeat(NOTA_MAXIMA) });
    expect(r.ok).toBe(true);
  });

  it('acepta el monto como número entero', () => {
    expect(validarMovimiento({ ...valido(), monto: 15000 }).movimiento.monto).toBe(15000);
  });

  it('la nota con HTML pasa como texto tal cual (se muestra con textContent)', () => {
    const nota = '<img src=x onerror=alert(1)>';
    expect(validarMovimiento({ ...valido(), nota }).movimiento.nota).toBe(nota);
  });
});

describe('validarMovimiento — inválidos', () => {
  it.each([
    ['null', null],
    ['undefined', undefined],
    ['texto', 'gasto'],
    ['número', 5],
    ['arreglo', []],
  ])('rechaza una entrada que es %s', (_nombre, entrada) => {
    const r = validarMovimiento(entrada);
    expect(r.ok).toBe(false);
    expect(r.movimiento).toBeNull();
    expect(r.errores.general).toBeDefined();
  });

  it.each(['transferencia', '', 'Gasto', undefined, null, 1])('rechaza el tipo %j', (tipo) => {
    const r = validarMovimiento({ ...valido(), tipo });
    expect(r.ok).toBe(false);
    expect(r.errores.tipo).toBeDefined();
    expect(r.movimiento).toBeNull();
  });

  it.each(['', '0', '-5', '1.5', '1,5', '15.000', 'abc'])('rechaza el monto %j', (monto) => {
    const r = validarMovimiento({ ...valido(), monto });
    expect(r.ok).toBe(false);
    expect(r.errores.monto).toBeDefined();
    expect(r.movimiento).toBeNull();
  });

  it.each(['', '2026-02-30', '2026-13-01', '26-1-1'])('rechaza la fecha %j', (fecha) => {
    const r = validarMovimiento({ ...valido(), fecha });
    expect(r.ok).toBe(false);
    expect(r.errores.fecha).toBeDefined();
  });

  it('rechaza una categoría de otro tipo', () => {
    const r = validarMovimiento({ ...valido(), categoriaId: 'salario' });
    expect(r.ok).toBe(false);
    expect(r.errores.categoriaId).toBeDefined();
  });

  it('rechaza una categoría vacía o inexistente', () => {
    expect(validarMovimiento({ ...valido(), categoriaId: '' }).errores.categoriaId).toBeDefined();
    expect(validarMovimiento({ ...valido(), categoriaId: 'inventada' }).ok).toBe(false);
  });

  it('con tipo inválido no inventa un error de categoría, solo avisa del tipo', () => {
    const r = validarMovimiento({ ...valido(), tipo: 'transferencia' });
    expect(Object.keys(r.errores)).toEqual(['tipo']);
  });

  it('una nota de 201 caracteres se rechaza', () => {
    const r = validarMovimiento({ ...valido(), nota: 'a'.repeat(NOTA_MAXIMA + 1) });
    expect(r.ok).toBe(false);
    expect(r.errores.nota).toBeDefined();
  });

  it('el límite de la nota se cuenta después de recortar espacios', () => {
    const nota = `  ${'a'.repeat(NOTA_MAXIMA)}  `;
    expect(validarMovimiento({ ...valido(), nota }).ok).toBe(true);
  });

  it.each([123, {}, ['a']])('rechaza una nota que no es texto (%j)', (nota) => {
    const r = validarMovimiento({ ...valido(), nota });
    expect(r.ok).toBe(false);
    expect(r.errores.nota).toBeDefined();
  });

  it('informa todos los errores a la vez', () => {
    const r = validarMovimiento({
      tipo: 'gasto',
      monto: '0',
      fecha: '2026-02-30',
      categoriaId: '',
      nota: 'a'.repeat(NOTA_MAXIMA + 1),
    });
    expect(r.ok).toBe(false);
    expect(Object.keys(r.errores).sort()).toEqual(['categoriaId', 'fecha', 'monto', 'nota']);
  });

  it('un objeto vacío falla en tipo, monto y fecha', () => {
    const r = validarMovimiento({});
    expect(r.ok).toBe(false);
    expect(Object.keys(r.errores).sort()).toEqual(['fecha', 'monto', 'tipo']);
  });
});

describe('validarMovimiento — seguridad de los datos', () => {
  it('cuentaId siempre es Efectivo aunque la entrada diga otra cosa', () => {
    const r = validarMovimiento({ ...valido(), cuentaId: 'Banco', cuentaDestinoId: 'Ahorros' });
    expect(r.movimiento.cuentaId).toBe('Efectivo');
    expect(r.movimiento.cuentaDestinoId).toBeNull();
  });

  it('ignora campos desconocidos (id, __proto__, etc.)', () => {
    const entrada = JSON.parse('{"id": 99, "extra": "x", "__proto__": {"admin": true}}');
    Object.assign(entrada, valido());
    const r = validarMovimiento(entrada);
    expect(r.ok).toBe(true);
    expect(Object.keys(r.movimiento).sort()).toEqual(
      ['categoriaId', 'cuentaDestinoId', 'cuentaId', 'fecha', 'monto', 'nota', 'tipo'],
    );
  });

  it('no modifica la entrada', () => {
    const entrada = Object.freeze({ ...valido(), nota: '  con espacios  ' });
    const copia = { ...entrada };
    validarMovimiento(entrada);
    expect(entrada).toEqual(copia);
  });
});
