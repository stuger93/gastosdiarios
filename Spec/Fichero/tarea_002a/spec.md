# Spec — Sprint 2a: Pestañas y respaldo (HU-05)

Estado: **aprobado** el 2026-12-12, con los ajustes registrados al final.

## Objetivo
Que el usuario tenga una copia de sus datos en un archivo que él controla, y pueda recuperarla, **antes** de que el sprint 2b cambie la estructura de la base. De paso, separar la pantalla en dos pestañas.

## Alcance
**Entra:**
- Pestañas **Registrar** y **Movimientos**.
- Exportar todos los movimientos a un archivo JSON.
- Importar un archivo de respaldo, reemplazando los datos actuales previa confirmación.

**No entra:**
- Categorías propias, cuentas, saldos, transferencias y migración de la base (sprint 2b).
- Pestaña Resumen, cambio de mes, búsqueda y filtros (sprint 2c).
- Exportar a CSV, PWA y modo sin internet (sprint 3).
- Combinar un respaldo con los datos actuales (solo se reemplaza), respaldo automático, cifrado del archivo y sincronización.

No hay cambio de esquema: la base sigue en la versión 1.

## Comportamiento

### Pestañas
1. Arriba de la pantalla hay dos pestañas: **Registrar** y **Movimientos**. Se ve cuál está activa sin depender solo del color.
2. La app abre en **Registrar**.
3. **Registrar** muestra el formulario. **Movimientos** muestra la lista y, debajo, la sección **Respaldo**.
4. Cambiar de pestaña no borra lo que se había escrito en el formulario.
5. Al tocar **Editar** en la lista, la app pasa a **Registrar** con el movimiento cargado. Al guardar o cancelar la edición, vuelve a **Movimientos**.
6. Al guardar un movimiento nuevo, se queda en **Registrar** (para anotar varios seguidos).
7. Si se borra el movimiento que se estaba editando, el formulario queda como nuevo (igual que hoy).

### Exportar
1. El botón **Exportar respaldo** descarga un archivo llamado `respaldo-AAAA-MM-DD.json`, con la fecha local de ese día.
2. El archivo contiene **todos** los movimientos, con las tildes y la `ñ` intactas.
3. Sin movimientos también se puede exportar (archivo con la lista vacía).
4. Junto al botón hay un aviso corto, siempre visible: **"El archivo no está cifrado. No lo compartas."**
5. Exportar no cambia ningún dato. Si falla, se muestra un mensaje claro.

### Importar
1. El botón **Importar respaldo** deja elegir un archivo del dispositivo.
2. La app revisa **todo** el archivo antes de tocar la base.
3. Si algo está mal, muestra un mensaje claro y no cambia nada.
4. Si todo está bien, pide confirmación. El mensaje muestra **los dos números** (movimientos actuales y movimientos del archivo), la fecha del respaldo y avisa que **se reemplazarán todos** y no se puede deshacer. Por ejemplo:
   > Ahora tienes 12 movimientos. El archivo (2026-12-12) trae 8.
   > Se reemplazarán TODOS los movimientos actuales. No se puede deshacer. ¿Continuar?
5. Si el usuario cancela, no cambia nada.
6. Si confirma, los movimientos actuales se reemplazan por los del archivo. El reemplazo es **todo o nada**: si falla a la mitad, quedan los datos anteriores.
7. Al terminar, la lista se actualiza, se muestra cuántos movimientos se importaron y, si había una edición abierta, se descarta.
8. Se puede elegir el mismo archivo otra vez después de un error o una cancelación.

## Formato del respaldo (versión 1)

| Campo | Contenido |
|---|---|
| `app` | Texto fijo `gastos-casa` |
| `version` | Número `1` |
| `exportado` | Fecha local `AAAA-MM-DD` |
| `movimientos` | Lista (puede estar vacía) |

El respaldo **siempre incluye el campo `version`**. Es la versión del formato de respaldo, no la de la app ni la de la base; sirve para que 2b reconozca los archivos creados en 2a.

## Qué pasa con los ids al reemplazar
1. Los movimientos actuales se eliminan **todos**, con sus ids.
2. Los del archivo se guardan **con el mismo `id` que traen**. No se renumeran, así que el orden entre movimientos de la misma fecha se conserva.
3. No hay choques entre ids viejos y nuevos, porque antes de escribir no queda ningún movimiento anterior.
4. Un movimiento creado después de importar recibe un `id` mayor que cualquiera del archivo y que cualquiera usado antes en ese dispositivo. Pueden quedar saltos en la numeración; no tienen efecto visible.
5. Un archivo con dos movimientos con el mismo `id` se rechaza completo.

## Reglas de validación al importar
El archivo se rechaza **completo** si falla cualquiera; no se importa "lo que sí sirve".

**Archivo:**
- Pesa como máximo 10 MB.
- Es JSON bien formado y su raíz es un objeto.
- Tiene exactamente los campos `app`, `version`, `exportado` y `movimientos`, con los tipos de la tabla; `exportado` es una fecha real.
- Una `version` distinta de `1` se rechaza. Si es mayor, el mensaje dice que el respaldo viene de una versión más nueva de la app.

**Cada movimiento** tiene exactamente estos campos, sin faltar ni sobrar:

| Campo | Regla |
|---|---|
| `id` | Número entero entre 1 y 1.000.000.000; no se repite en el archivo |
| `tipo` | `ingreso` o `gasto` |
| `monto` | **Número** (no texto), entero, mayor que cero y hasta 100.000.000.000 |
| `fecha` | Texto `AAAA-MM-DD`, fecha real, año entre 1900 y 2100 |
| `categoriaId` | Categoría existente y del mismo tipo |
| `cuentaId` | `Efectivo` |
| `cuentaDestinoId` | `null` |
| `nota` | Texto de hasta 200 caracteres (puede ser vacío) |

El mensaje de error dice qué pasa y, si es un movimiento, cuál es (su posición en el archivo). El contenido del archivo nunca se interpreta como HTML ni como código.

## Criterios de aceptación
**Pestañas**
- **CA-01** La app tiene las pestañas Registrar y Movimientos, abre en Registrar y marca la activa.
- **CA-02** Cambiar de pestaña no borra lo escrito en el formulario.
- **CA-03** Editar lleva a Registrar; guardar o cancelar la edición vuelve a Movimientos.
- **CA-04** Crear, editar y borrar siguen funcionando como en el sprint 1.

**Exportar**
- **CA-05** Exportar descarga `respaldo-AAAA-MM-DD.json` con la fecha local, y `.gitignore` excluye ese nombre.
- **CA-06** El archivo incluye `app`, `version`, `exportado` y todos los movimientos con todos sus campos.
- **CA-07** Junto al botón de exportar se ve el aviso de que el archivo no está cifrado y no se debe compartir.
- **CA-08** Exportar, borrar o cambiar datos e importar ese archivo deja exactamente lo que había al exportar.

**Importar**
- **CA-09** Antes de reemplazar se pide confirmación con el número de movimientos actuales, el del archivo y el aviso de que se reemplazarán todos; cancelar no cambia nada.
- **CA-10** Un archivo que no es JSON o está mal formado (cortado, vacío) no cambia nada y muestra un mensaje.
- **CA-11** Un JSON con estructura equivocada o de otra versión no cambia nada y muestra un mensaje.
- **CA-12** Un solo movimiento con datos incorrectos hace rechazar todo el archivo, sin cambiar nada.
- **CA-13** Si la escritura falla a la mitad, se conservan los datos anteriores.
- **CA-14** Los movimientos importados conservan sus ids, y los que se creen después no pisan ninguno.
- **CA-15** Una nota importada con HTML se ve como texto.

**Transversales**
- **CA-16** Exportar e importar funcionan en Safari del iPhone y en computadora, con el sitio publicado.
- **CA-17** Las cabeceras y la CSP no cambian y no aparecen errores nuevos de CSP en consola.
- **CA-18** Botones y campos nuevos usables con el pulgar; campos con letra de 16 px o más.
- **CA-19** `npm test` y `npm run build` pasan; `npm audit` sin hallazgos altos o críticos (o con excepción aprobada y registrada). Sin librerías nuevas.

## Pruebas automáticas obligatorias
- **Validación del respaldo**, con casos inválidos: vacío, texto que no es JSON, JSON cortado, raíz que es lista, número o `null`; falta o sobra un campo; `app` distinta; `version` `2`, `"1"` o ausente; monto vacío, `"15000"` como texto, `0`, negativo, decimal o demasiado grande; fecha inexistente; tipo `transferencia`; categoría inexistente o de otro tipo; cuenta distinta de `Efectivo`; nota de 201 caracteres o que no es texto; `id` repetido, cero, decimal o fuera de rango; un archivo con movimientos buenos y uno malo.
- **Datos** (`fake-indexeddb`): un archivo rechazado deja la base igual; el reemplazo es todo o nada; ida y vuelta exportar → importar; crear después de importar.
- **Nombre del archivo:** fecha local a las 23:30 y a las 00:30.

## Para el sprint 2b (se deja anotado aquí)
El spec de 2b **deberá incluir una prueba de migración que parta de una base de la versión 1 con datos** y compruebe que no se pierde ni cambia ningún movimiento y que todos quedan en "Efectivo". También deberá importar respaldos de versión 1 creados en 2a.

## Decisiones aprobadas
1. Las pestañas van **arriba**. Ponerlas abajo, junto al pulgar, exige cuidar la barra del iPhone, que se revisa en el sprint 3.
2. La sección **Respaldo** va al final de la pestaña Movimientos, sin crear una tercera pestaña.
3. Después de editar se vuelve a Movimientos; después de crear se queda en Registrar.
4. Se permite importar un respaldo vacío: la confirmación muestra "0 movimientos" antes de reemplazar.
5. El archivo no va cifrado: cualquiera que lo abra ve los movimientos.
6. La confirmación de importar muestra los dos números y avisa que se reemplazarán todos.
7. Junto a Exportar va el aviso de archivo sin cifrar.
8. El respaldo incluye `version` y los ids del archivo se conservan.
