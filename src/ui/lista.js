// Lista de movimientos. Es el "tablero de anuncios": cada vez que se lo pide,
// va al archivo (datos), trae las fichas, las ordena (logica) y las cuelga de
// nuevo, la más reciente arriba. Cada ficha lleva dos botones: Editar (la carga
// en el formulario) y Borrar (que antes pregunta con confirm()).
// Todo el texto se pinta con textContent.

import { listar, borrar } from '../datos/movimientos.js';
import { ordenarRecientes } from '../logica/orden.js';
import { formatearCOP } from '../logica/dinero.js';
import { nombreCategoria } from '../logica/categorias.js';

function elemento(etiqueta, atributos = {}, texto) {
  const nodo = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    nodo.setAttribute(nombre, valor);
  }
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

// AAAA-MM-DD -> DD/MM/AAAA, cortando el texto (sin crear fechas: evita husos horarios).
function fechaParaMostrar(fecha) {
  const [anio, mes, dia] = String(fecha).split('-');
  return `${dia}/${mes}/${anio}`;
}

function crearFila(movimiento, { alEditar, alBorrar }) {
  const esIngreso = movimiento.tipo === 'ingreso';
  const fila = elemento('li', { class: `fila ${esIngreso ? 'fila-ingreso' : 'fila-gasto'}` });

  const datos = elemento('span', { class: 'fila-datos' });
  datos.append(
    elemento('span', { class: 'fila-categoria' }, nombreCategoria(movimiento.categoriaId) || movimiento.categoriaId),
    elemento('span', { class: 'fila-fecha' }, fechaParaMostrar(movimiento.fecha)),
  );
  if (movimiento.nota) {
    datos.append(elemento('span', { class: 'fila-nota' }, movimiento.nota));
  }

  // Signo y palabra, no solo color: se distingue también sin ver el color.
  const monto = elemento(
    'span',
    { class: 'fila-monto' },
    `${esIngreso ? '+' : '−'} ${formatearCOP(movimiento.monto)} (${esIngreso ? 'ingreso' : 'gasto'})`,
  );

  // La ficha solo informa; las acciones son botones aparte.
  const info = elemento('div', { class: 'fila-info' });
  info.append(datos, monto);

  const botonEditar = elemento('button', { type: 'button', class: 'fila-editar' }, 'Editar');
  botonEditar.setAttribute(
    'aria-label',
    `Editar ${nombreCategoria(movimiento.categoriaId) || 'movimiento'} ${formatearCOP(movimiento.monto)}`,
  );
  botonEditar.addEventListener('click', () => alEditar(movimiento));

  const botonBorrar = elemento('button', { type: 'button', class: 'fila-borrar' }, 'Borrar');
  botonBorrar.addEventListener('click', () => alBorrar(movimiento));

  const acciones = elemento('div', { class: 'fila-acciones' });
  acciones.append(botonEditar, botonBorrar);

  fila.append(info, acciones);
  return fila;
}

/**
 * Crea la sección de la lista. Devuelve { elemento, refrescar }.
 *  - alEditar(movimiento): se llama al pulsar el botón Editar de una ficha.
 *  - alBorrado(id): se llama después de borrar una ficha, para que quien
 *    la estuviera editando suelte la edición.
 */
export function crearLista({ alEditar = () => {}, alBorrado = () => {} } = {}) {
  const seccion = elemento('section', { class: 'tarjeta' });
  const aviso = elemento('p', { class: 'aviso', role: 'alert' });
  const vacio = elemento('p', { class: 'vacio' }, 'Aún no hay movimientos.');
  const filas = elemento('ul', { class: 'filas' });
  seccion.append(elemento('h2', {}, 'Movimientos'), aviso, vacio, filas);

  // Si dos refrescos se cruzan, solo vale el último que empezó.
  let ultimoPedido = 0;

  async function refrescar() {
    const pedido = ++ultimoPedido;
    try {
      const ordenados = ordenarRecientes(await listar());
      if (pedido !== ultimoPedido) return;
      filas.replaceChildren(...ordenados.map((m) => crearFila(m, { alEditar, alBorrar })));
      vacio.hidden = ordenados.length > 0;
      aviso.textContent = '';
    } catch {
      if (pedido !== ultimoPedido) return;
      aviso.textContent = 'No se pudieron cargar los movimientos.';
    }
  }

  async function alBorrar(movimiento) {
    const categoria = nombreCategoria(movimiento.categoriaId) || 'sin categoría';
    const texto = `¿Borrar este movimiento?
${categoria} · ${formatearCOP(movimiento.monto)} · ${fechaParaMostrar(movimiento.fecha)}`;
    if (!confirm(texto)) return; // cancelar no toca nada
    try {
      await borrar(movimiento.id);
      aviso.textContent = '';
      alBorrado(movimiento.id);
    } catch {
      aviso.textContent = 'No se pudo borrar. Intenta de nuevo.';
    }
    await refrescar();
  }

  return { elemento: seccion, refrescar };
}
