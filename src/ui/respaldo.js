// Sección "Respaldo" (por ahora solo Exportar). Es la "fotocopiadora": pide a
// la base todas las fichas, las pone en una hoja con el formato del respaldo y
// entrega la copia como descarga. No cambia ninguna ficha.
// Todo el texto se pinta con textContent.

import { listar } from '../datos/movimientos.js';
import { crearRespaldo, nombreRespaldo } from '../logica/respaldo.js';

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

/** Crea la sección Respaldo. Devuelve { elemento }. */
export function crearRespaldoUI() {
  const seccion = elemento('section', { class: 'tarjeta' });
  const aviso = elemento('p', { class: 'aviso', role: 'alert' });
  const exito = elemento('p', { class: 'exito', role: 'status' });
  const boton = elemento('button', { type: 'button', class: 'boton' }, 'Exportar respaldo');
  const advertencia = elemento('p', { class: 'nota-respaldo' }, 'El archivo no está cifrado. No lo compartas.');

  seccion.append(elemento('h2', {}, 'Respaldo'), boton, advertencia, aviso, exito);

  boton.addEventListener('click', async () => {
    aviso.textContent = '';
    exito.textContent = '';
    boton.disabled = true;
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
      boton.disabled = false;
    }
  });

  return { elemento: seccion };
}
