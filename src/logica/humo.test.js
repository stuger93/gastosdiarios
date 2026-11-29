import { describe, it, expect } from 'vitest';

// Prueba de humo: confirma que Vitest corre en este proyecto.
describe('proyecto', () => {
  it('ejecuta pruebas', () => {
    expect(1 + 1).toBe(2);
  });
});
