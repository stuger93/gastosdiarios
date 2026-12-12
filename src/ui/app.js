// Arma la pantalla única: título, formulario y lista.
// Es el "esqueleto de la mesa de trabajo": coloca cada pieza y las conecta:
//  - al guardar en el formulario, la lista se actualiza;
//  - al tocar una ficha de la lista, el formulario pasa a modo edición;
//  - si se borra la ficha que se estaba editando, el formulario la suelta.

import { abrirBase } from '../datos/db.js';
import { crearFormulario } from './formulario.js';
import { crearLista } from './lista.js';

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

  // La lista y el formulario se necesitan entre sí: se crean y luego se enlazan.
  let formulario = null;
  const lista = crearLista({
    alEditar: (movimiento) => formulario.editar(movimiento),
    alBorrado: (id) => {
      if (formulario.idEnEdicion() === id) formulario.cancelar();
    },
  });
  formulario = crearFormulario({ alGuardar: () => lista.refrescar() });

  pantalla.append(elemento('h1', {}, 'Gastos de casa'), avisoBase, formulario.elemento, lista.elemento);
  raiz.replaceChildren(pantalla);

  // Al arrancar se muestran los movimientos ya guardados.
  lista.refrescar();

  // Si la base no abre (p. ej. navegación privada restrictiva), se avisa claro.
  abrirBase().catch(() => {
    avisoBase.textContent =
      'No se pudo abrir el almacenamiento del dispositivo. Los movimientos no se podrán guardar. ' +
      'Si estás en navegación privada, abre la app en una pestaña normal.';
  });
}
