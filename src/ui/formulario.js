// Formulario para registrar un movimiento. Es el "mostrador de la libreta":
// recoge lo que escribe la persona, pide a la cabina de control (logica) que lo
// revise y, si todo está bien, se lo entrega al archivista (datos) para guardarlo.
// Todo el texto se pinta con textContent: nunca innerHTML.

import { hoyLocal } from '../logica/fechas.js';
import { categoriasPorTipo } from '../logica/categorias.js';
import { validarMovimiento } from '../logica/movimiento.js';
import { crear, ErrorValidacion } from '../datos/movimientos.js';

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
 * Construye el formulario y lo devuelve (un <form>).
 * `alGuardar` se llama, sin argumentos, cada vez que un movimiento se guarda.
 */
export function crearFormulario({ alGuardar } = {}) {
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

  formulario.append(grupoTipo, campoMonto, campoFecha, campoCategoria, campoNota, aviso, exito, boton);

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
    radios.gasto.checked = true;
    monto.value = '';
    fecha.value = hoyLocal();
    nota.value = '';
    llenarCategorias();
  }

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

    guardando = true;
    boton.disabled = true;
    try {
      await crear(entrada);
      reiniciar();
      exito.textContent = 'Guardado.';
      if (alGuardar) alGuardar();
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
  return formulario;
}
