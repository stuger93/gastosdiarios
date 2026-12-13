// Formulario para registrar o corregir un movimiento. Es el "mostrador de la
// libreta": recoge lo que escribe la persona, pide a la cabina de control
// (logica) que lo revise y, si todo está bien, se lo entrega al archivista
// (datos) para guardarlo. El mismo mostrador sirve para apuntar una ficha nueva
// o para corregir una vieja (modo edición).
// Todo el texto se pinta con textContent: nunca innerHTML.

import { hoyLocal } from '../logica/fechas.js';
import { categoriasPorTipo } from '../logica/categorias.js';
import { validarMovimiento } from '../logica/movimiento.js';
import { crear, actualizar, ErrorValidacion } from '../datos/movimientos.js';

const CAMPOS = ['tipo', 'monto', 'fecha', 'categoriaId', 'nota'];

function elemento(etiqueta, atributos = {}, texto) {
  const nodo = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    nodo.setAttribute(nombre, valor);
  }
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

/**
 * Construye la tarjeta del formulario. Devuelve:
 *  - elemento: la tarjeta lista para colgar en la pantalla;
 *  - editar(movimiento): pasa al modo edición con los datos de ese movimiento;
 *  - cancelar(): sale del modo edición y deja el formulario como nuevo;
 *  - idEnEdicion(): id del movimiento en edición, o null.
 * `alGuardar({ editado })` se llama cada vez que se guarda; `editado` dice si
 * era una corrección. `alCancelar` se llama solo cuando la persona pulsa
 * Cancelar (no cuando otra parte de la app suelta la edición con cancelar()).
 */
export function crearFormulario({ alGuardar, alCancelar } = {}) {
  const formulario = elemento('form', { class: 'formulario', novalidate: '' });

  // ---- Tipo: dos botones grandes (Gasto / Ingreso) ----
  const grupoTipo = elemento('fieldset', { class: 'campo' });
  grupoTipo.append(elemento('legend', {}, 'Tipo'));
  const opciones = elemento('div', { class: 'tipo-opciones' });
  const radios = {};
  for (const [valor, rotulo] of [
    ['gasto', 'Gasto'],
    ['ingreso', 'Ingreso'],
  ]) {
    const etiqueta = elemento('label', { class: 'opcion-tipo' });
    const radio = elemento('input', { type: 'radio', name: 'tipo', value: valor });
    radios[valor] = radio;
    etiqueta.append(radio, elemento('span', {}, rotulo));
    opciones.append(etiqueta);
  }
  grupoTipo.append(opciones, elemento('p', { class: 'error', id: 'error-tipo' }));

  // ---- Monto: teclado numérico, pero tipo texto para poder explicar "1,5" ----
  const campoMonto = elemento('div', { class: 'campo' });
  const monto = elemento('input', {
    type: 'text',
    id: 'monto',
    name: 'monto',
    inputmode: 'numeric',
    autocomplete: 'off',
    placeholder: 'Ej: 15000',
    'aria-describedby': 'error-monto',
  });
  campoMonto.append(
    elemento('label', { for: 'monto' }, 'Monto (pesos)'),
    monto,
    elemento('p', { class: 'error', id: 'error-monto' }),
  );

  // ---- Fecha: hoy por defecto (hora local) ----
  const campoFecha = elemento('div', { class: 'campo' });
  const fecha = elemento('input', {
    type: 'date',
    id: 'fecha',
    name: 'fecha',
    'aria-describedby': 'error-fecha',
  });
  campoFecha.append(
    elemento('label', { for: 'fecha' }, 'Fecha'),
    fecha,
    elemento('p', { class: 'error', id: 'error-fecha' }),
  );

  // ---- Categoría: cambia según el tipo ----
  const campoCategoria = elemento('div', { class: 'campo' });
  const categoria = elemento('select', {
    id: 'categoriaId',
    name: 'categoriaId',
    'aria-describedby': 'error-categoriaId',
  });
  campoCategoria.append(
    elemento('label', { for: 'categoriaId' }, 'Categoría'),
    categoria,
    elemento('p', { class: 'error', id: 'error-categoriaId' }),
  );

  // ---- Nota (opcional) ----
  const campoNota = elemento('div', { class: 'campo' });
  const nota = elemento('input', {
    type: 'text',
    id: 'nota',
    name: 'nota',
    autocomplete: 'off',
    'aria-describedby': 'error-nota',
  });
  campoNota.append(
    elemento('label', { for: 'nota' }, 'Nota (opcional)'),
    nota,
    elemento('p', { class: 'error', id: 'error-nota' }),
  );

  // ---- Mensajes generales y botón ----
  const aviso = elemento('p', { class: 'aviso', role: 'alert' });
  const exito = elemento('p', { class: 'exito', role: 'status' });
  const boton = elemento('button', { type: 'submit', class: 'boton' }, 'Guardar');
  const botonCancelar = elemento('button', { type: 'button', class: 'boton boton-secundario', hidden: '' }, 'Cancelar');
  const acciones = elemento('div', { class: 'acciones' });
  acciones.append(boton, botonCancelar);

  formulario.append(grupoTipo, campoMonto, campoFecha, campoCategoria, campoNota, aviso, exito, acciones);

  const titulo = elemento('h2', {}, 'Nuevo movimiento');
  const tarjeta = elemento('section', { class: 'tarjeta' });
  tarjeta.append(titulo, formulario);

  // id del movimiento que se está corrigiendo; null = movimiento nuevo.
  let editandoId = null;

  function ponerModo(id) {
    editandoId = id;
    titulo.textContent = id === null ? 'Nuevo movimiento' : 'Editar movimiento';
    boton.textContent = id === null ? 'Guardar' : 'Guardar cambios';
    botonCancelar.hidden = id === null;
  }

  const controles = { tipo: radios.gasto, monto, fecha, categoriaId: categoria, nota };
  const mensajes = {};
  for (const campo of CAMPOS) {
    mensajes[campo] = formulario.querySelector(`#error-${campo}`);
  }

  function tipoElegido() {
    return radios.ingreso.checked ? 'ingreso' : 'gasto';
  }

  function llenarCategorias() {
    categoria.replaceChildren(elemento('option', { value: '' }, 'Elige una categoría'));
    for (const c of categoriasPorTipo(tipoElegido())) {
      categoria.append(elemento('option', { value: c.id }, c.nombre));
    }
    categoria.value = '';
  }

  function limpiarErrores() {
    for (const campo of CAMPOS) {
      mensajes[campo].textContent = '';
      controles[campo].removeAttribute('aria-invalid');
    }
    radios.ingreso.removeAttribute('aria-invalid');
    aviso.textContent = '';
  }

  function mostrarErrores(errores) {
    let primero = null;
    for (const campo of CAMPOS) {
      if (!errores[campo]) continue;
      mensajes[campo].textContent = errores[campo];
      controles[campo].setAttribute('aria-invalid', 'true');
      if (campo === 'tipo') radios.ingreso.setAttribute('aria-invalid', 'true');
      if (!primero) primero = controles[campo];
    }
    if (errores.general) aviso.textContent = errores.general;
    if (primero) primero.focus();
  }

  function reiniciar() {
    ponerModo(null);
    radios.gasto.checked = true;
    monto.value = '';
    fecha.value = hoyLocal();
    nota.value = '';
    llenarCategorias();
  }

  function editar(movimiento) {
    limpiarErrores();
    exito.textContent = '';
    ponerModo(movimiento.id);
    radios[movimiento.tipo === 'ingreso' ? 'ingreso' : 'gasto'].checked = true;
    llenarCategorias();
    categoria.value = movimiento.categoriaId;
    monto.value = String(movimiento.monto);
    fecha.value = movimiento.fecha;
    nota.value = movimiento.nota || '';
    tarjeta.scrollIntoView({ block: 'start' });
    monto.focus();
  }

  function cancelar() {
    limpiarErrores();
    exito.textContent = '';
    reiniciar();
  }

  botonCancelar.addEventListener('click', () => {
    cancelar();
    if (alCancelar) alCancelar();
  });

  radios.gasto.addEventListener('change', llenarCategorias);
  radios.ingreso.addEventListener('change', llenarCategorias);
  formulario.addEventListener('input', () => {
    exito.textContent = '';
  });

  let guardando = false;

  formulario.addEventListener('submit', async (evento) => {
    evento.preventDefault();
    if (guardando) return;

    limpiarErrores();
    exito.textContent = '';

    const entrada = {
      tipo: tipoElegido(),
      monto: monto.value,
      fecha: fecha.value,
      categoriaId: categoria.value,
      nota: nota.value,
    };

    const revision = validarMovimiento(entrada);
    if (!revision.ok) {
      mostrarErrores(revision.errores);
      return;
    }

    const id = editandoId;
    guardando = true;
    boton.disabled = true;
    try {
      if (id === null) {
        await crear(entrada);
      } else {
        await actualizar(id, entrada);
      }
      reiniciar();
      // Tras una edición se sale de esta pestaña: un aviso aquí quedaría viejo.
      if (id === null) exito.textContent = 'Guardado.';
      if (alGuardar) alGuardar({ editado: id !== null });
    } catch (error) {
      if (error instanceof ErrorValidacion) {
        mostrarErrores(error.errores);
      } else {
        aviso.textContent = 'No se pudo guardar. Intenta de nuevo.';
      }
    } finally {
      guardando = false;
      boton.disabled = false;
    }
  });

  reiniciar();
  return { elemento: tarjeta, editar, cancelar, idEnEdicion: () => editandoId };
}
