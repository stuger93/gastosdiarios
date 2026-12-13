# Tasks — Sprint 2a: Pestañas y respaldo

Estado: **pendiente de aprobación**.

Reglas de trabajo:
- Una tarea a la vez, en orden.
- Se marca `[x]` solo cuando su prueba funciona y `npm test` y `npm run build` pasan.
- Nunca se borra ni se debilita una prueba para que pase.
- Al terminar cada bloque se detiene el trabajo para que el usuario lo pruebe.
- Push a `main` solo cuando el usuario lo ordene (publica el sitio).

## Bloque A — Pestañas

- [ ] **T01. Pestañas Registrar y Movimientos.**
  `pestanas.js`, `app.js` y estilos. Abre en Registrar; el formulario queda en una pestaña y la lista en la otra.
  *Prueba:* manual (`npm run dev`, vista móvil): cambiar de pestaña; lo escrito en el formulario sigue ahí; la activa se distingue sin color; crear y borrar funcionan. CA-01, CA-02.

- [ ] **T02. Editar entre pestañas.**
  Editar lleva a Registrar; guardar cambios o Cancelar vuelve a Movimientos; guardar uno nuevo se queda en Registrar.
  *Prueba:* manual: los tres recorridos; editar con monto `0` se queda en Registrar con el error; borrar el movimiento que se está editando deja el formulario como nuevo. CA-03, CA-04.

## Bloque B — Lógica del respaldo (solo pruebas, nada visible)

- [ ] **T03. Nombre y armado del respaldo.**
  `nombreRespaldo` y `crearRespaldo`.
  *Prueba (Vitest):* a las 23:30 y a las 00:30 da la fecha local; el respaldo trae `app`, `version: 1`, `exportado` y los 8 campos de cada movimiento; lista vacía válida; no modifica la entrada. CA-05, CA-06.

- [ ] **T04. Revisión del archivo (importación inválida, parte 1).**
  `leerRespaldo`: JSON y sobre del archivo.
  *Prueba (Vitest):* se rechazan con mensaje: vacío, solo espacios, `hola`, JSON cortado, raíz lista / número / texto / `null`, falta `app`, `version`, `exportado` o `movimientos`, sobra un campo, `app` distinta, `version` `2` (mensaje de versión más nueva), `"1"` o `0`, `exportado` `2026-02-30`, `movimientos` que no es lista. Un respaldo correcto se acepta. CA-10, CA-11.

- [ ] **T05. Revisión de cada movimiento (importación inválida, parte 2).**
  *Prueba (Vitest):* se rechazan: elemento que no es objeto; campo faltante o sobrante; `monto` vacío, `"15000"`, `0`, `-5`, `1.5`, sobre el máximo, `null`; fecha inexistente; tipo `transferencia`; categoría inexistente o de otro tipo; `cuentaId` distinta; `cuentaDestinoId` distinta de `null`; nota de 201 caracteres, `null` o número; `id` repetido, `0`, `-1`, `1.5`, `"1"` o mayor de 1.000.000.000. Un archivo con uno bueno y uno malo se rechaza entero y el mensaje dice la posición. CA-12.

## Bloque C — Datos

- [ ] **T06. `reemplazarTodo`.**
  *Prueba (Vitest + `fake-indexeddb`):* reemplaza y conserva ids; una lista con un dato inválido no cambia nada; forzando el fallo de la segunda escritura quedan los datos anteriores; lista vacía deja la base vacía; crear después da un id mayor que los importados y que los anteriores; exportar → cambiar → importar deja lo mismo que al exportar. CA-08, CA-13, CA-14.

## Bloque D — Interfaz del respaldo

- [ ] **T07. Exportar.**
  Sección Respaldo al final de Movimientos, botón y aviso de archivo sin cifrar.
  *Prueba:* manual: descarga `respaldo-AAAA-MM-DD.json` con la fecha de hoy; al abrirlo se ven `version` y todos los movimientos, con tildes correctas; se ve el aviso. CA-05, CA-06, CA-07, CA-18.

- [ ] **T08. Importar.**
  Botón, selector de archivos, revisión, confirmación y resultado.
  *Prueba:* manual con los archivos de ejemplo de `validacion.md`: cada malo muestra su mensaje y no cambia la lista; con uno bueno, la confirmación muestra los dos números; Cancelar no cambia nada; Aceptar reemplaza; la nota con HTML se ve como texto; se puede elegir el mismo archivo dos veces. CA-09 a CA-12, CA-15.

## Bloque E — Publicación y cierre

- [ ] **T09. Publicar y probar en el iPhone.**
  Con tu orden, push a `main`. **Primero exportar y guardar una copia** de los datos reales del iPhone.
  *Prueba:* manual del usuario en Safari: exportar (queda en Archivos), importar ese mismo archivo, cancelar y aceptar; pestañas; sin zoom al tocar. En computadora, consola sin errores nuevos de CSP. CA-16, CA-17, CA-18.

- [ ] **T10. Cierre.**
  1. `npm test`, `npm run build` y `npm audit`.
  2. Revisar que `netlify.toml` no haya cambiado y que no haya `innerHTML`, `eval` ni `toISOString` en `src/`.
  3. Completar `validacion.md` con resultados reales.
  4. Actualizar `roadmap.md` (2a → ✅) y commit.
  *Prueba:* ningún resultado queda sin decir "Pasó", "Falló" (con detalle) o "No probado". CA-19.
