// Pestañas. Son como los separadores de una carpeta: todas las hojas siguen
// dentro, y al tocar un separador solo cambia cuál se ve. Los paneles se ocultan
// con `hidden` (no se destruyen), así no se pierde lo que se estaba escribiendo.

function elemento(etiqueta, atributos = {}, texto) {
  const nodo = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    nodo.setAttribute(nombre, valor);
  }
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

/**
 * Recibe una lista de { id, rotulo, contenido } y devuelve:
 *  - elementos: la barra de pestañas y los paneles, para colgar en la pantalla;
 *  - activar(id): muestra ese panel y oculta los demás.
 * La primera de la lista queda activa al empezar.
 */
export function crearPestanas(pestanas) {
  const barra = elemento('div', { class: 'pestanas', role: 'tablist', 'aria-label': 'Secciones' });

  const piezas = pestanas.map(({ id, rotulo, contenido }) => {
    const boton = elemento(
      'button',
      { type: 'button', class: 'pestana', role: 'tab', id: `pestana-${id}`, 'aria-controls': `panel-${id}` },
      rotulo,
    );
    const panel = elemento('div', { role: 'tabpanel', id: `panel-${id}`, 'aria-labelledby': `pestana-${id}` });
    panel.append(contenido);
    boton.addEventListener('click', () => activar(id));
    barra.append(boton);
    return { id, boton, panel };
  });

  function activar(idActivo) {
    for (const { id, boton, panel } of piezas) {
      const activa = id === idActivo;
      boton.setAttribute('aria-selected', String(activa));
      panel.hidden = !activa;
    }
  }

  activar(piezas[0].id);
  return { elementos: [barra, ...piezas.map((p) => p.panel)], activar };
}
