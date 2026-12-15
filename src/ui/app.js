// Arma la pantalla: título y dos pestañas (Registrar y Movimientos).
// Es el "esqueleto de la mesa de trabajo": coloca cada pieza y las conecta:
//  - al guardar en el formulario, la lista se actualiza;
//  - al tocar Editar en una ficha, se abre Registrar en modo edición;
//  - al guardar o cancelar esa edición, se vuelve a Movimientos;
//  - si se borra la ficha que se estaba editando, el formulario la suelta.

import { abrirBase } from '../datos/db.js';
import { crearFormulario } from './formulario.js';
import { crearLista } from './lista.js';
import { crearPestanas } from './pestanas.js';
import { crearRespaldoUI } from './respaldo.js';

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

  // La lista, el formulario y las pestañas se necesitan entre sí: se crean y
  // luego se enlazan.
  let formulario = null;
  let pestanas = null;
  const lista = crearLista({
    alEditar: (movimiento) => {
      // Primero se muestra la pestaña: un campo oculto no puede recibir el foco.
      pestanas.activar('registrar');
      formulario.editar(movimiento);
    },
    alBorrado: (id) => {
      if (formulario.idEnEdicion() === id) formulario.cancelar();
    },
  });
  formulario = crearFormulario({
    alGuardar: ({ editado }) => {
      lista.refrescar();
      if (editado) pestanas.activar('movimientos');
    },
    alCancelar: () => pestanas.activar('movimientos'),
  });
  // Movimientos: la lista y, al final, el respaldo.
  const panelMovimientos = elemento('div', { class: 'panel-movimientos' });
  panelMovimientos.append(lista.elemento, crearRespaldoUI({
      alImportar: async () => {
        // Se suelta cualquier edición abierta: la ficha puede haber desaparecido.
        if (formulario.idEnEdicion() !== null) formulario.cancelar();
        await lista.refrescar();
      },
    }).elemento);
  pestanas = crearPestanas([
    { id: 'registrar', rotulo: 'Registrar', contenido: formulario.elemento },
    { id: 'movimientos', rotulo: 'Movimientos', contenido: panelMovimientos },
  ]);

  pantalla.append(elemento('h1', {}, 'Gastos de casa'), avisoBase, ...pestanas.elementos);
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
