import { describe, it, expect } from 'vitest';
import { validarMonto, formatearCOP, MONTO_MAXIMO } from './dinero.js';

describe('validarMonto — válidos', () => {
  it.each([
    ['1', 1],
    ['15000', 15000],
    ['  15000  ', 15000],
    ['007', 7],
    [String(MONTO_MAXIMO), MONTO_MAXIMO],
  ])('acepta %j', (entrada, esperado) => {
    expect(validarMonto(entrada)).toEqual({ ok: true, valor: esperado });
  });

  it('acepta un número entero positivo', () => {
    expect(validarMonto(2500)).toEqual({ ok: true, valor: 2500 });
  });
});

describe('validarMonto — inválidos', () => {
  it.each([
    ['vacío', ''],
    ['solo espacios', '   '],
    ['undefined', undefined],
    ['null', null],
    ['objeto', {}],
    ['arreglo', ['5']],
  ])('rechaza %s', (_nombre, entrada) => {
    const r = validarMonto(entrada);
    expect(r.ok).toBe(false);
    expect(r.error).toBe('Escribe el monto.');
  });

  it.each(['0', '00', '000'])('rechaza cero (%j)', (entrada) => {
    const r = validarMonto(entrada);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/mayor que cero/);
  });

  it.each(['-5', '-0', '-15000', ' -5'])('rechaza negativos (%j)', (entrada) => {
    const r = validarMonto(entrada);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/negativo/);
  });

  it('rechaza un número negativo', () => {
    expect(validarMonto(-5).ok).toBe(false);
  });

  it.each([
    '1.5',
    '1,5',
    '15.000',
    '15,000',
    '1.500.000',
    '0.5',
    '.5',
    '5.',
    '1e3',
    '+5',
    'abc',
    '12abc',
    '1 5',
    '０５', // dígitos de ancho completo
  ])('rechaza decimales, puntos, comas y otros caracteres (%j) con mensaje claro', (entrada) => {
    const r = validarMonto(entrada);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/sin puntos ni comas/);
  });

  it('rechaza un número con decimales', () => {
    const r = validarMonto(1.5);
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/sin puntos ni comas/);
  });

  it('rechaza NaN e Infinity', () => {
    expect(validarMonto(NaN).ok).toBe(false);
    expect(validarMonto(Infinity).ok).toBe(false);
  });

  it('rechaza lo que pasa del máximo', () => {
    const r = validarMonto(String(MONTO_MAXIMO + 1));
    expect(r.ok).toBe(false);
    expect(r.error).toMatch(/demasiado grande/);
  });

  it('rechaza una cadena enorme de dígitos', () => {
    expect(validarMonto('9'.repeat(400)).ok).toBe(false);
  });
});

describe('formatearCOP', () => {
  const normal = (s) => s.replace(/\s/g, ' ');

  it('usa puntos de miles y no muestra decimales', () => {
    expect(normal(formatearCOP(15000))).toBe('$ 15.000');
    expect(normal(formatearCOP(1500000))).toBe('$ 1.500.000');
    expect(normal(formatearCOP(7))).toBe('$ 7');
  });

  it('formatea el máximo permitido', () => {
    expect(normal(formatearCOP(MONTO_MAXIMO))).toBe('$ 100.000.000.000');
  });

  it('se niega a formatear algo que no sea un entero en pesos', () => {
    expect(() => formatearCOP(1.5)).toThrow(RangeError);
    expect(() => formatearCOP(NaN)).toThrow(RangeError);
    expect(() => formatearCOP('15000')).toThrow(RangeError);
  });
});
