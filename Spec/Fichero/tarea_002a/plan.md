# Plan — Sprint 2a: Pestañas y respaldo

Estado: **aprobado** el 2026-12-12.

## Idea general
El respaldo es como sacar fotocopia de la libreta. Exportar es fotocopiar. Importar es cambiar la libreta por la fotocopia: primero se revisa **la fotocopia entera** y solo si está perfecta se hace el cambio, de una sola vez.

Se mantienen las tres capas del sprint 1: `src/logica` revisa, `src/datos` archiva, `src/ui` muestra. No hay dependencias nuevas ni cambio de esquema.

## Archivos afectados
```
src/
  logica/
    respaldo.js             nuevo: armar, nombrar y revisar el respaldo
    respaldo.test.js        nuevo
  datos/
    movimientos.js          cambia: se agrega reemplazarTodo()
    movimientos.test.js     cambia: se agregan pruebas (las actuales no se tocan)
  ui/
    pestanas.js             nuevo: Registrar / Movimientos
    respaldo.js             nuevo: sección Respaldo (exportar e importar)
    app.js                  cambia: arma las pestañas y conecta las piezas
    formulario.js           cambia: avisa si guardó una edición o si se canceló
    estilos.css             cambia: pestañas, sección Respaldo
```
No se tocan `netlify.toml`, `db.js`, `package.json` ni `.gitignore` (ya excluye `respaldo*.json`).

## Decisiones técnicas

### Pestañas
1. Dos botones arriba con `role="tab"` y `aria-selected`; la activa se marca con subrayado grueso y negrita, además del color.
2. Cada pestaña es un panel que se **oculta** con `hidden`, sin reconstruirlo: así lo escrito en el formulario no se pierde.
3. Al editar, primero se activa Registrar y después se carga el formulario, porque un campo oculto no puede recibir el foco.
4. El formulario avisa dos cosas distintas: "guardé" (indicando si era edición) y "se pulsó Cancelar". La cancelación interna (al borrar o importar) no cambia de pestaña.

### Lógica del respaldo (`src/logica/respaldo.js`, sin tocar la base ni la pantalla)
5. `nombreRespaldo(ahora)` usa `hoyLocal` (nunca `toISOString()`).
6. `crearRespaldo(movimientos, ahora)` arma `{ app, version: 1, exportado, movimientos }` copiando solo los 8 campos conocidos.
7. `leerRespaldo(texto)` devuelve `{ ok, respaldo }` o `{ ok: false, error }`. Revisa en este orden: JSON bien formado → raíz objeto → campos que faltan → `app` → `version` → campos de más (así un respaldo de una versión más nueva, con campos nuevos, da el mensaje correcto) → `exportado` → `movimientos` → cada movimiento → ids repetidos. Se detiene en el primer problema y dice la posición del movimiento (contando desde 1).
8. **Revisión estricta antes de reutilizar `validarMovimiento`.** La validación del formulario es tolerante a propósito (acepta `"15000"` como texto, trata la nota ausente como vacía y pone `cuentaId` ella misma). Al importar eso no sirve, así que primero se exigen los tipos exactos, `cuentaId: "Efectivo"` y `cuentaDestinoId: null`, y después se usa `validarMovimiento` para los rangos.
9. El límite de 10 MB (10 × 1024 × 1024 bytes) se comprueba con el tamaño del archivo **antes** de leerlo.

### Datos
10. `reemplazarTodo(movimientos)` vuelve a validar toda la lista (segunda barrera) y, en **una sola transacción**, vacía el almacén y agrega los movimientos con sus ids.
11. Si cualquier paso falla, se **cancela la transacción explícitamente** (`abort`): un error lanzado antes de que la base reciba la orden no la cancela sola.
12. El generador de ids de IndexedDB no retrocede al vaciar el almacén y avanza si recibe un id mayor, así que los movimientos nuevos nunca pisan a los importados.

### Interfaz del respaldo
13. Exportar: `listar()` → `crearRespaldo` → archivo en memoria (`Blob`) → enlace de descarga. No pide cambios a la CSP.
14. Importar: botón que abre un selector de archivos oculto → tamaño → leer → `leerRespaldo` → `confirm()` con los dos números → `reemplazarTodo` → refrescar lista, soltar edición y mostrar resultado. El selector se vacía al terminar para poder elegir el mismo archivo otra vez.
15. Mientras se importa o exporta, los botones quedan deshabilitados.
16. Todo texto se pinta con `textContent`.

## Estrategia de pruebas
- **Vitest (`respaldo.test.js`)**: nombre del archivo a las 23:30 y 00:30, armado del respaldo y todos los casos inválidos del spec.
- **Vitest + `fake-indexeddb`**: reemplazo, todo o nada (haciendo fallar a propósito la segunda escritura), ids, ida y vuelta, y que un archivo rechazado deja la base igual.
- **Manual**: pestañas, descarga, selector de archivos, confirmación y archivos malos de ejemplo (están en `validacion.md`), en computadora y en el iPhone.

## Riesgos y mitigación
| Riesgo | Mitigación |
|---|---|
| Safari del iPhone trate la descarga de forma distinta (abrir el archivo en vez de guardarlo) | Probar en el iPhone apenas exista Exportar (bloque D); si falla, se consulta antes de cambiar de método |
| Perder datos reales al probar la importación en el iPhone | Exportar y guardar una copia antes; probar primero en computadora |
| Cada push a `main` publica en el sitio que usas | Commits locales por bloque; push solo cuando lo ordenes |
| Reemplazo a medias | Una sola transacción con `abort` y prueba que fuerza el fallo |
| El respaldo lleva datos personales sin cifrar | Aviso junto a Exportar; `.gitignore` lo excluye |
| Un respaldo mayor de 10 MB no se podría importar | Son decenas de miles de movimientos; se deja anotado y se revisa si algún día se acerca |

## Orden de trabajo
Pestañas → lógica del respaldo → datos → interfaz del respaldo → publicación y cierre. Al final de cada bloque me detengo para que lo pruebes.
