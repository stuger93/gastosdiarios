// Arma la pantalla única: título, formulario y lista.
// Es el "esqueleto de la mesa de trabajo": coloca cada pieza y las conecta
// (al guardar en el formulario, la lista se actualiza).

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

  const lista = crearLista();

  const tarjetaFormulario = elemento('section', { class: 'tarjeta' });
  tarjetaFormulario.append(
    elemento('h2', {}, 'Nuevo movimiento'),
    crearFormulario({ alGuardar: () => lista.refrescar() }),
  );

  pantalla.append(elemento('h1', {}, 'Gastos de casa'), avisoBase, tarjetaFormulario, lista.elemento);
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
