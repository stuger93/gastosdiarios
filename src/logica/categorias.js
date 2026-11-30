// Categorías fijas del sprint 1. En el sprint 2 pasan a la tabla `categoria`
// (con migración) y se podrán crear y editar; los ids de aquí se conservan.

const CATEGORIAS = Object.freeze({
  gasto: Object.freeze([
    Object.freeze({ id: 'comida', nombre: 'Comida' }),
    Object.freeze({ id: 'mercado', nombre: 'Mercado' }),
    Object.freeze({ id: 'transporte', nombre: 'Transporte' }),
    Object.freeze({ id: 'vivienda', nombre: 'Vivienda' }),
    Object.freeze({ id: 'servicios', nombre: 'Servicios' }),
    Object.freeze({ id: 'salud', nombre: 'Salud' }),
    Object.freeze({ id: 'educacion', nombre: 'Educación' }),
    Object.freeze({ id: 'ocio', nombre: 'Ocio' }),
    Object.freeze({ id: 'ropa', nombre: 'Ropa' }),
    Object.freeze({ id: 'otros-gastos', nombre: 'Otros gastos' }),
  ]),
  ingreso: Object.freeze([
    Object.freeze({ id: 'salario', nombre: 'Salario' }),
    Object.freeze({ id: 'otros-ingresos', nombre: 'Otros ingresos' }),
  ]),
});

/** Categorías que se ofrecen para un tipo. Un tipo desconocido devuelve una lista vacía. */
export function categoriasPorTipo(tipo) {
  if (tipo === 'gasto' || tipo === 'ingreso') {
    return CATEGORIAS[tipo];
  }
  return [];
}

/** Nombre para mostrar de una categoría, o null si no existe. */
export function nombreCategoria(id) {
  for (const lista of [CATEGORIAS.gasto, CATEGORIAS.ingreso]) {
    const encontrada = lista.find((c) => c.id === id);
    if (encontrada) return encontrada.nombre;
  }
  return null;
}

/**
 * Valida que la categoría exista y corresponda al tipo (un gasto no puede
 * llevar "Salario"). Devuelve { ok: true, valor } o { ok: false, error }.
 */
export function validarCategoria(tipo, categoriaId) {
  if (typeof categoriaId !== 'string' || categoriaId === '') {
    return { ok: false, error: 'Elige una categoría.' };
  }
  const existe = categoriasPorTipo(tipo).some((c) => c.id === categoriaId);
  if (!existe) {
    return { ok: false, error: 'La categoría no corresponde al tipo elegido.' };
  }
  return { ok: true, valor: categoriaId };
}
