# Validación — Sprint 2a: Pestañas y respaldo

Estado: **cerrado el 2026-12-17** (bloques A a E). Lo que no se probó figura como `No probado`.

Valores de resultado: `Pasó` · `Falló (detalle)` · `No probado` · `Pendiente` (falta una confirmación concreta).
Tipos: **Auto** = prueba de Vitest; **Manual** = pasos en navegador o iPhone.

## 1. Criterios de aceptación

| ID | Criterio | Cómo se verifica | Tipo | Tarea | Resultado |
|---|---|---|---|---|---|
| CA-01 | Dos pestañas, abre en Registrar, marca la activa | Abrir la app y cambiar de pestaña | Manual | T01 | **Pasó** (usuario, a mano, 2026-12-12) |
| CA-02 | Cambiar de pestaña no borra lo escrito | Escribir monto y nota sin guardar, ir a Movimientos y volver | Manual | T01 | **Pasó** (usuario, a mano, 2026-12-12) |
| CA-03 | Editar va a Registrar; guardar o cancelar vuelve | Recorrer ambos caminos y también crear uno nuevo | Manual | T02 | **Pasó** (usuario, a mano, 2026-12-12) |
| CA-04 | Crear, editar y borrar siguen funcionando | Pruebas actuales en verde y recorrido manual | Auto + Manual | T02 | **Pasó** (Auto en verde; Manual: usuario, 2026-12-12) |
| CA-05 | Nombre `respaldo-AAAA-MM-DD.json` y excluido de git | Auto: `nombreRespaldo` a las 23:30 y 00:30. Manual: ver el archivo descargado. `git check-ignore -v` sobre ese nombre | Auto + Manual | T03, T07 | **Pasó** (Auto fecha local; computador 2026-12-15; iPhone, sitio publicado: se descarga `respaldo-AAAA-MM-DD.json`, usuario, 2026-12-17) |
| CA-06 | Incluye `app`, `version`, `exportado` y todos los campos | Auto: `crearRespaldo`. Manual: abrir el archivo | Auto + Manual | T03, T07 | **Pasó en computador; iPhone no probado** (Auto; archivo abierto a mano en computador 2026-12-15; en iPhone se probó que se descarga, no que se abra) |
| CA-07 | Aviso de archivo sin cifrar junto a Exportar | Verlo en computadora y en iPhone | Manual | T07 | **Pasó en computador; iPhone no probado** (visto en computador 2026-12-15; el aviso no se revisó en iPhone) |
| CA-08 | Ida y vuelta deja lo mismo | Auto: exportar, cambiar, importar y comparar. Manual: exportar, borrar uno, importar | Auto + Manual | T06, T08 | **Pasó** (Auto T06 con `fake-indexeddb`; Manual: computador 2026-12-17 e iPhone con el sitio publicado, usuario, 2026-12-17) |
| CA-09 | Confirmación con los dos números y aviso de reemplazo; cancelar no cambia | Importar con actuales ≠ archivo; leer el mensaje; Cancelar | Manual | T08 | **Pasó en computador; iPhone no probado** (computador 2026-12-17; en iPhone solo se vio la confirmación al importar, no se probó Cancelar) |
| CA-10 | No JSON o mal formado no daña | Auto: casos de T04. Manual: archivos M1 y M2 | Auto + Manual | T04, T08 | **Pasó en computador; iPhone no probado** (Auto **Pasó**; M1 y M2 solo en computador, 2026-12-17) |
| CA-11 | Estructura u otra versión no daña | Auto: casos de T04. Manual: archivo M3 | Auto + Manual | T04, T08 | **Pasó en computador; iPhone no probado** (Auto **Pasó**; M3 solo en computador, 2026-12-17) |
| CA-12 | Un movimiento malo rechaza todo | Auto: casos de T05. Manual: archivos M4 y M5 | Auto + Manual | T05, T08 | **Pasó en computador; iPhone no probado** (Auto **Pasó**; M4 y M5 solo en computador, 2026-12-17) |
| CA-13 | Fallo a la mitad conserva lo anterior | Auto: forzar el fallo de la segunda escritura | Auto | T06 | **Pasó** (Auto; se comprobó que la prueba falla si se quita el `abort()`) |
| CA-14 | Ids conservados y sin choques al crear después | Auto: comparar ids y crear después de importar. Manual: crear uno tras importar y ver que no desaparece ninguno | Auto + Manual | T06, T08 | **Pasó** (Auto T06; Manual: computador 2026-12-17 e iPhone con el sitio publicado, usuario, 2026-12-17) |
| CA-15 | Nota importada con HTML se ve como texto | Archivo M6: no aparece alerta, ni al editar | Manual | T08 | **Pasó en computador; iPhone no probado** (M6 solo en computador, 2026-12-17) |
| CA-16 | Funciona en iPhone y computadora, publicado | Exportar e importar en ambos | Manual | T09 | **Pasó** (exportar e importar en computador y en iPhone con el sitio publicado, usuario, 2026-12-17) |
| CA-17 | Cabeceras y CSP sin cambios ni errores nuevos | `git diff` de `netlify.toml` vacío; consola del sitio: solo los 2 errores conocidos de la insignia de Netlify | Manual | T09, T10 | **Pasó** (`git diff` de `netlify.toml` vacío desde el inicio del sprint; consola del sitio publicado: solo los 2 errores conocidos de la insignia de Netlify, usuario, 2026-12-17) |
| CA-18 | Usable con el pulgar, campos de 16 px o más | Revisar `estilos.css` y probar en iPhone | Manual | T07, T09 | **Pasó** (estilos revisados 2026-12-15; iPhone: uso con el pulgar y sin zoom al escribir, usuario, 2026-12-17) |
| CA-19 | `npm test`, `npm run build`, `npm audit`; sin librerías nuevas | Ejecutar y registrar en la sección 3; `package.json` sin dependencias nuevas | Auto | T10 | **Pasó** (2026-12-17; ver sección 3; `package.json` sin cambios) |

## 2. Archivos de ejemplo para la importación inválida
Guardar cada uno como texto con nombre `respaldo-malo-N.json` (git los ignora). En todos se espera: **mensaje claro, sin confirmación y la lista igual que antes**.

**M1. No es JSON**
```
hola
```
**M2. JSON cortado**
```
{"app":"gastos-casa","version":1,"movimientos":[
```
**M3. Versión más nueva**
```json
{"app":"gastos-casa","version":2,"exportado":"2026-12-12","movimientos":[]}
```
**M4. Monto como texto**
```json
{"app":"gastos-casa","version":1,"exportado":"2026-12-12","movimientos":[
{"id":1,"tipo":"gasto","monto":"15000","fecha":"2026-12-10","categoriaId":"comida","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":""}]}
```
**M5. Uno bueno y uno con monto negativo**
```json
{"app":"gastos-casa","version":1,"exportado":"2026-12-12","movimientos":[
{"id":1,"tipo":"gasto","monto":15000,"fecha":"2026-12-10","categoriaId":"comida","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":"bueno"},
{"id":2,"tipo":"gasto","monto":-5,"fecha":"2026-12-10","categoriaId":"comida","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":"malo"}]}
```
**M6. Válido, con HTML en la nota** (este **sí** se importa; la nota debe verse como texto)
```json
{"app":"gastos-casa","version":1,"exportado":"2026-12-12","movimientos":[
{"id":1,"tipo":"gasto","monto":15000,"fecha":"2026-12-10","categoriaId":"comida","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":"<img src=x onerror=alert(1)>"}]}
```
> M6 reemplaza tus datos si aceptas: exporta antes o hazlo en `npm run dev`.

## 3. Cierre del sprint (salidas reales)

| Paso | Resultado |
|---|---|
| `npm test` (total de pruebas y fallos) | **Pasó**: 342 pruebas en 8 archivos, 0 fallos (2026-12-17) |
| `npm run build` | **Pasó** (2026-12-17): `dist/` generado, 19 módulos |
| `npm audit` (altos/críticos: 0 o excepción aprobada) | **Pasó**: 0 vulnerabilidades (2026-12-17) |
| Hallazgos menores de `npm audit` | Ninguno |
| Excepciones de `npm audit` aprobadas | Ninguna |
| `netlify.toml` sin cambios | **Pasó**: `git diff` vacío entre el inicio del sprint (`94bd1f2`) y hoy; `package.json` y `package-lock.json` tampoco cambiaron |
| `src/` sin `innerHTML`, `eval`, `toISOString` | **Pasó**: solo aparecen en dos comentarios (`fechas.js`, `formulario.js`) que dicen no usarlos; ninguna llamada |
| Prueba en Safari del iPhone | **Pasó, parcial** (usuario, 2026-12-17): pestañas, exportar y descarga del archivo, selector de archivos, confirmación al importar, ida y vuelta, crear después de importar y uso con el pulgar sin zoom. **iPhone no probado**: archivos M1 a M6, Cancelar, nota con HTML, edición abierta, aviso de sin cifrar y abrir el archivo exportado (todos pasaron en computador) |
| `roadmap.md` actualizado | **Pasó** (2a ✅) |
| Commit hecho | **Pasó** (`docs: cierre del sprint 2a`, con push) |

## 4. Riesgos conocidos
- El archivo de respaldo no va cifrado (decisión aprobada).
- Mientras el usuario no exporte, los datos siguen existiendo solo en el dispositivo.
- Heredado del sprint 1: el doble toque agranda la pantalla en Safari del iPhone.

## 5. Registro de pruebas manuales

| Fecha | Dispositivo y navegador | Tarea / CA | Observación |
|---|---|---|---|
| 2026-12-12 | No indicado (prueba a mano del usuario) | T01, T02 / CA-01 a CA-04 | El usuario confirmó que el bloque A funciona |
| 2026-12-15 | Computador, `npm run dev` (prueba a mano del usuario) | T07 / CA-05 a CA-07, CA-18 | Exportar descarga `respaldo-AAAA-MM-DD.json` con `app`, `version` 1, `exportado` y los movimientos con tildes y ñ correctas; sin movimientos sale la lista vacía; la lista no cambia al exportar; `git check-ignore` confirma que el nombre está excluido. **Falta probar en iPhone.** |
| 2026-12-17 | Computador, `npm run dev` (prueba a mano del usuario) | T08 / CA-08 a CA-12, CA-14, CA-15 | Ida y vuelta de exportar e importar; Cancelar no cambia nada; M1 a M5 muestran su mensaje y no cambian la lista; M6 muestra la confirmación correcta y la nota se ve como texto; la edición abierta se descarta al importar; crear después de importar no pierde fichas. **Falta probar en iPhone.** |
| 2026-12-17 | iPhone, Safari, sitio publicado (prueba a mano del usuario) | T09 / CA-05, CA-08, CA-14, CA-16, CA-18 | Pestañas; exportar descarga `respaldo-AAAA-MM-DD.json`; el selector de archivos abre al importar; ida y vuelta de exportar e importar; crear después de importar sin perder fichas; uso con el pulgar sin zoom al escribir. M1 a M6, Cancelar, la nota con HTML y la edición abierta se probaron solo en computador. |
| 2026-12-17 | Computador, consola del sitio publicado (usuario) | T09 / CA-17 | Solo los 2 errores conocidos de la insignia de Netlify; sin errores nuevos de CSP. |
