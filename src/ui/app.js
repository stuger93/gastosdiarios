// Arma la pantalla única: título, formulario y (por ahora) un espacio para la lista.
// Es el "esqueleto de la mesa de trabajo": coloca cada pieza en su lugar.

import { abrirBase } from '../datos/db.js';
import { crearFormulario } from './formulario.js';

function elemento(etiqueta, atributos = {}, texto) {
  const nodo = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    nodo.setAttribute(nombre, valor);
  }
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

export function montarApp(raiz) {
  const pantalla = elemento('main', { class: 'pantalla' });

  const avisoBase = elemento('p', { class: 'aviso', role: 'alert' });

  const tarjetaFormulario = elemento('section', { class: 'tarjeta' });
  tarjetaFormulario.append(elemento('h2', {}, 'Nuevo movimiento'), crearFormulario());

  // Relleno hasta la tarea de la lista (T13).
  const tarjetaLista = elemento('section', { class: 'tarjeta' });
  tarjetaLista.append(elemento('h2', {}, 'Movimientos'), elemento('p', { class: 'vacio' }, 'Aún no hay movimientos.'));

  pantalla.append(elemento('h1', {}, 'Gastos de casa'), avisoBase, tarjetaFormulario, tarjetaLista);
  raiz.replaceChildren(pantalla);

  // Si la base no abre (p. ej. navegación privada restrictiva), se avisa claro.
  abrirBase().catch(() => {
    avisoBase.textContent =
      'No se pudo abrir el almacenamiento del dispositivo. Los movimientos no se podrán guardar. ' +
      'Si estás en navegación privada, abre la app en una pestaña normal.';
  });
}
