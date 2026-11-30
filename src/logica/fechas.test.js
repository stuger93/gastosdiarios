import { describe, it, expect } from 'vitest';
import { hoyLocal, validarFecha } from './fechas.js';

describe('hoyLocal', () => {
  it('a las 23:30 devuelve el mismo día, no el siguiente', () => {
    expect(hoyLocal(new Date(2026, 10, 29, 23, 30))).toBe('2026-11-29');
  });

  it('a las 00:30 devuelve el día que empezó', () => {
    expect(hoyLocal(new Date(2026, 11, 1, 0, 30))).toBe('2026-12-01');
  });

  it('rellena con ceros mes y día', () => {
    expect(hoyLocal(new Date(2026, 0, 5, 12, 0))).toBe('2026-01-05');
  });

  it('usa la hora local y no la UTC (no depende de toISOString)', () => {
    // Un "reloj" cuyo día local es 29 pero cuyo UTC ya es 30: lo que pasa de noche en Colombia.
    const reloj = {
      getFullYear: () => 2026,
      getMonth: () => 10,
      getDate: () => 29,
      toISOString: () => '2026-11-30T04:30:00.000Z',
    };
    expect(hoyLocal(reloj)).toBe('2026-11-29');
  });

  it('sin argumento usa la fecha actual y devuelve el formato correcto', () => {
    expect(hoyLocal()).toMatch(/^[0-9]{4}-[0-9]{2}-[0-9]{2}$/);
  });
});

describe('validarFecha — válidas', () => {
  it.each(['2026-02-28', '2028-02-29', '2026-12-31', '2026-01-01', '1900-01-01', '2100-12-31'])(
    'acepta %s',
    (f) => {
      expect(validarFecha(f)).toEqual({ ok: true, valor: f });
    },
  );

  it('acepta fechas futuras', () => {
    expect(validarFecha('2099-06-15').ok).toBe(true);
  });
});

describe('validarFecha — inválidas', () => {
  it.each([
    ['vacía', ''],
    ['undefined', undefined],
    ['null', null],
    ['número', 20260101],
    ['objeto Date', new Date()],
  ])('rechaza %s pidiendo una fecha', (_nombre, f) => {
    const r = validarFecha(f);
    expect(r.ok).toBe(false);
    expect(r.error).toBe('Elige una fecha.');
  });

  it.each([
    '2026-02-30',
    '2027-02-29',
    '2026-04-31',
    '2026-13-01',
    '2026-00-10',
    '2026-01-00',
    '2026-01-32',
    '26-1-1',
    '2026-1-1',
    '2026/01/01',
    '01-01-2026',
    '2026-01-01T10:00:00',
    ' 2026-01-01',
    '2026-01-01 ',
    'hoy',
    '２０２６-01-01', // año con dígitos de ancho completo
  ])('rechaza %j', (f) => {
    const r = validarFecha(f);
    expect(r.ok).toBe(false);
    expect(r.error).toBe('La fecha no es válida.');
  });

  it.each(['1899-12-31', '2101-01-01', '0000-01-01', '0099-05-05'])(
    'rechaza año fuera de rango (%s)',
    (f) => {
      const r = validarFecha(f);
      expect(r.ok).toBe(false);
      expect(r.error).toMatch(/año/);
    },
  );
});
