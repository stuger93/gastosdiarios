// Sección "Respaldo": Exportar e Importar. Es la "fotocopiadora" y la "aduana":
// Exportar saca una copia de todas las fichas; Importar recibe una copia, la
// revisa entera, pregunta y solo entonces cambia la libreta de una vez.
// Todo el texto se pinta con textContent: nada del archivo se toma como HTML.

import { listar, reemplazarTodo } from '../datos/movimientos.js';
import {
  crearRespaldo,
  nombreRespaldo,
  validarTamano,
  leerRespaldo,
  textoConfirmacion,
} from '../logica/respaldo.js';

function elemento(etiqueta, atributos = {}, texto) {
  const nodo = document.createElement(etiqueta);
  for (const [nombre, valor] of Object.entries(atributos)) {
    nodo.setAttribute(nombre, valor);
  }
  if (texto !== undefined) nodo.textContent = texto;
  return nodo;
}

/** Entrega el texto como archivo descargable (en memoria, sin servidor). */
function descargar(nombre, texto) {
  const archivo = new Blob([texto], { type: 'application/json' });
  const direccion = URL.createObjectURL(archivo);
  const enlace = elemento('a', { href: direccion, download: nombre });
  document.body.append(enlace);
  enlace.click();
  enlace.remove();
  // Se libera después: algunos navegadores aún están leyendo el archivo.
  setTimeout(() => URL.revokeObjectURL(direccion), 10_000);
}

/**
 * Crea la sección Respaldo. Devuelve { elemento }.
 *  - alImportar(): se llama después de reemplazar los movimientos, para que la
 *    pantalla se actualice y suelte cualquier edición abierta.
 */
export function crearRespaldoUI({ alImportar = async () => {} } = {}) {
  const seccion = elemento('section', { class: 'tarjeta' });
  const aviso = elemento('p', { class: 'aviso', role: 'alert' });
  const exito = elemento('p', { class: 'exito', role: 'status' });
  const botonExportar = elemento('button', { type: 'button', class: 'boton' }, 'Exportar respaldo');
  const botonImportar = elemento('button', { type: 'button', class: 'boton boton-secundario' }, 'Importar respaldo');
  const selector = elemento('input', {
    type: 'file',
    accept: '.json,application/json',
    hidden: '',
    'aria-label': 'Elegir archivo de respaldo',
  });
  const advertencia = elemento('p', { class: 'nota-respaldo' }, 'El archivo no está cifrado. No lo compartas.');
  const acciones = elemento('div', { class: 'acciones-respaldo' });
  acciones.append(botonExportar, botonImportar);

  seccion.append(elemento('h2', {}, 'Respaldo'), acciones, advertencia, aviso, exito, selector);

  function ocupado(si) {
    botonExportar.disabled = si;
    botonImportar.disabled = si;
  }

  function limpiar() {
    aviso.textContent = '';
    exito.textContent = '';
  }

  botonExportar.addEventListener('click', async () => {
    limpiar();
    ocupado(true);
    try {
      const ahora = new Date();
      const movimientos = await listar();
      const texto = JSON.stringify(crearRespaldo(movimientos, ahora), null, 2);
      const nombre = nombreRespaldo(ahora);
      descargar(nombre, texto);
      exito.textContent = `Respaldo exportado: ${nombre}.`;
    } catch {
      aviso.textContent = 'No se pudo exportar el respaldo. Intenta de nuevo; tus movimientos no cambiaron.';
    } finally {
      ocupado(false);
    }
  });

  botonImportar.addEventListener('click', () => selector.click());

  selector.addEventListener('change', async () => {
    const archivo = selector.files[0];
    if (!archivo) return;
    limpiar();
    ocupado(true);
    try {
      // 1. El tamaño se mira antes de leer el archivo.
      const tamano = validarTamano(archivo.size);
      if (!tamano.ok) {
        aviso.textContent = tamano.error;
        return;
      }
      // 2. Se revisa entero; ante el primer problema no se cambia nada.
      const revision = leerRespaldo(await archivo.text());
      if (!revision.ok) {
        aviso.textContent = revision.error;
        return;
      }
      // 3. Se pregunta con los dos números.
      const actuales = (await listar()).length;
      if (!confirm(textoConfirmacion(actuales, revision.respaldo))) {
        exito.textContent = 'Importación cancelada. No se cambió nada.';
        return;
      }
      // 4. Todo o nada.
      const cantidad = await reemplazarTodo(revision.respaldo.movimientos);
      await alImportar();
      exito.textContent = `Se importaron ${cantidad} ${cantidad === 1 ? 'movimiento' : 'movimientos'}.`;
    } catch {
      aviso.textContent = 'No se pudo importar el respaldo. Tus movimientos no cambiaron.';
    } finally {
      selector.value = ''; // permite elegir el mismo archivo otra vez
      ocupado(false);
    }
  });

  return { elemento: seccion };
}
