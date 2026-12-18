# Validación — Sprint 2b: Categorías propias, cuentas y transferencias

Estado: **por empezar** (borrador del 2026-12-17). Todo figura como `No probado` hasta que se pruebe.

Valores de resultado: `Pasó` · `Falló (detalle)` · `No probado` · `Pendiente` (falta una confirmación concreta). Lo que se pruebe solo en computador se anota como `Pasó en computador; iPhone no probado`.
Tipos: **Auto** = prueba de Vitest; **Manual** = pasos en navegador o iPhone.

## 1. Criterios de aceptación

| ID | Criterio | Cómo se verifica | Tipo | Tarea | Resultado |
|---|---|---|---|---|---|
| CA-01 | Migración v1 → v2 sin perder ni cambiar ningún movimiento; todos en `Efectivo` | Auto: `migracion.test.js` con base v1 con datos, comparación campo por campo. Manual: lista igual antes y después | Auto + Manual | T02, T04 | No probado |
| CA-02 | Existen `Efectivo` y las 12 categorías con sus ids; abrir otra vez no duplica | Auto: catálogo (T01) y migración (T02, T03) | Auto | T01, T02, T03 | No probado |
| CA-03 | Migración fallida deja la v1 intacta y avisa | Auto: semilla que falla. Manual: mensaje en `app.js` (revisión del texto) | Auto + Manual | T03, T04 | No probado |
| CA-04 | Tras migrar, un movimiento nuevo recibe un id mayor que todos | Auto | Auto | T03 | No probado |
| CA-05 | Crear cuenta con nombre y saldo inicial válidos; rechazar repetidos, vacíos o largos | Auto: validación y datos. Manual: formulario de cuentas | Auto + Manual | T10, T12, T13 | No probado |
| CA-06 | Saldo de cada cuenta cuadra con la fórmula y se calcula, no se guarda | Auto: `saldos.test.js`. Manual: crear movimientos y comparar a mano. Revisar en la base que no hay un campo de saldo | Auto + Manual | T11, T13 | No probado |
| CA-07 | La transferencia resta del origen, suma al destino, no cuenta como ingreso ni gasto y no cambia el total | Auto: saldos y datos. Manual: transferir y mirar ambos saldos y el total | Auto + Manual | T11, T14, T15, T16 | No probado |
| CA-08 | Misma cuenta, monto inválido o cuenta inexistente se rechazan | Auto: validación. Manual: mensaje "Elige dos cuentas distintas." | Auto + Manual | T14, T16 | No probado |
| CA-09 | Renombrar cuenta o cambiar su saldo inicial no modifica movimientos | Auto: comparar movimientos antes y después. Manual: renombrar y mirar la lista | Auto + Manual | T12, T13 | No probado |
| CA-10 | Cuenta con movimientos (incluso solo origen o solo destino) no se borra y el mensaje dice cuántos; sin movimientos se borra tras confirmar; nunca queda sin cuentas | Auto: datos con fichas insertadas directo. Manual: probar los tres casos | Auto + Manual | T10, T12, T15, T13 | No probado |
| CA-11 | Crear categoría válida; rechazar repetidas en el mismo tipo, vacías o largas | Auto: lógica y datos. Manual: formulario de categorías | Auto + Manual | T05, T06, T07, T09 | No probado |
| CA-12 | Renombrar categoría se ve en los movimientos y no cambia ninguno guardado | Auto: comparar movimientos. Manual: renombrar y mirar la lista | Auto + Manual | T07, T08, T09 | No probado |
| CA-13 | Categoría con movimientos no se borra y dice cuántos; sin movimientos se borra tras confirmar; nunca queda un tipo sin categorías | Auto + Manual | Auto + Manual | T06, T07, T09 | No probado |
| CA-14 | Las 12 predeterminadas conservan ids y siguen las mismas reglas | Auto: catálogo, renombrar y borrar una predeterminada vacía | Auto + Manual | T01, T06, T07, T09 | No probado |
| CA-15 | El formulario permite gasto, ingreso y transferencia; la transferencia pide origen y destino y no categoría | Manual: recorrer los tres tipos | Manual | T16 | No probado |
| CA-16 | La lista muestra la cuenta y las transferencias como «origen → destino», sin signo y en estilo neutro | Manual: ver la lista | Manual | T13, T16 | No probado |
| CA-17 | Crear, editar y borrar los tres tipos funciona; editar una transferencia abre el modo Transferencia | Auto: datos. Manual: los tres tipos y cambiar de tipo al editar | Auto + Manual | T08, T15, T16 | No probado |
| CA-18 | Un nombre con HTML se ve como texto en lista, formulario y gestión | Manual: nombre `<img src=x onerror=alert(1)>` en cuenta y en categoría; sin alerta, ni al editar. `src/` sin `innerHTML` | Manual | T09, T13 | No probado |
| CA-19 | Exportar genera versión 2; exportar, cambiar e importar deja todo igual | Auto: `reemplazarRespaldo` y ida y vuelta. Manual: exportar, cambiar, importar | Auto + Manual | T17, T19, T20 | No probado |
| CA-20 | Un respaldo v1 de 2a se importa: movimientos en `Efectivo` con sus ids, cuentas y categorías predeterminadas; la confirmación lo avisa | Auto: T18, T19. Manual: archivo V1 de la sección 2 | Auto + Manual | T18, T19, T20 | No probado |
| CA-21 | Un v2 inválido (cuenta o categoría inexistente en el mismo archivo, sin cuentas o sin categorías de un tipo, etc.) se rechaza completo; versión mayor que 2 se rechaza como más nueva | Auto: T17, T18. Manual: archivos R2 a R9 | Auto + Manual | T17, T18, T20 | No probado |
| CA-22 | Escritura a medias conserva movimientos, cuentas y categorías anteriores | Auto: fallo forzado | Auto | T19 | No probado |
| CA-23 | Todo funciona en iPhone y computador publicado, con la deuda de 2a (inválidos, Cancelar, nota HTML, edición abierta, aviso "sin cifrar", abrir el archivo) | Manual en Safari y en computador | Manual | T21 | No probado |
| CA-24 | `netlify.toml` y CSP sin cambios; sin errores nuevos en consola (solo los 2 conocidos de la insignia de Netlify) | `git diff` vacío; consola del sitio publicado | Manual | T21, T22 | No probado |
| CA-25 | Usable con el pulgar; campos de 16 px o más; `inputmode="numeric"` en montos y saldos | Revisar `estilos.css` y probar en iPhone | Manual | T13, T21 | No probado |
| CA-26 | `npm test`, `npm run build`, `npm audit`; sin librerías nuevas | Ejecutar y registrar en la sección 3; `package.json` sin cambios | Auto | T22 | No probado |

## 2. Archivos de ejemplo para el respaldo versión 2
Guardar cada uno como texto en `pruebas-manuales/` con el nombre indicado (`.gitignore` excluye `respaldo*.json`). Los seis archivos de 2a (`respaldo-m1.json` a `respaldo-m6.json`) también se vuelven a probar; **M3 cambia de mensaje**: su `version` 2 ya no es "más nueva", ahora se rechaza porque le faltan `cuentas` y `categorias` (para "versión más nueva" se usa R2).

En todos los rechazos se espera: **mensaje claro, sin confirmación y cuentas, categorías y lista igual que antes.**

**V1. Respaldo de 2a (válido, versión 1).** Debe importarse; la confirmación avisa que se reemplazan también cuentas y categorías. Resultado: 2 movimientos en `Efectivo`; categorías y cuentas predeterminadas.
Archivo `respaldo-2b-v1.json`:
```json
{"app":"gastos-casa","version":1,"exportado":"2026-12-12","movimientos":[
{"id":4,"tipo":"gasto","monto":15000,"fecha":"2026-12-10","categoriaId":"comida","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":"almuerzo"},
{"id":9,"tipo":"ingreso","monto":200000,"fecha":"2026-12-11","categoriaId":"salario","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":""}]}
```

**V2. Respaldo versión 2 válido.** Debe importarse; saldos esperados: Efectivo 65.000, Banco 220.000, total 285.000; la lista muestra la transferencia como «Efectivo → Banco».
Archivo `respaldo-2b-v2.json`:
```json
{"app":"gastos-casa","version":2,"exportado":"2026-12-17",
"cuentas":[{"id":"Efectivo","nombre":"Efectivo","saldoInicial":100000},{"id":"cta-banco0001","nombre":"Banco","saldoInicial":0}],
"categorias":[{"id":"comida","nombre":"Comida","tipo":"gasto"},{"id":"salario","nombre":"Salario","tipo":"ingreso"},{"id":"cat-viajes001","nombre":"Viajes","tipo":"gasto"}],
"movimientos":[
{"id":1,"tipo":"gasto","monto":15000,"fecha":"2026-12-10","categoriaId":"comida","cuentaId":"Efectivo","cuentaDestinoId":null,"nota":"almuerzo"},
{"id":2,"tipo":"ingreso","monto":200000,"fecha":"2026-12-11","categoriaId":"salario","cuentaId":"cta-banco0001","cuentaDestinoId":null,"nota":""},
{"id":3,"tipo":"transferencia","monto":20000,"fecha":"2026-12-12","categoriaId":null,"cuentaId":"Efectivo","cuentaDestinoId":"cta-banco0001","nota":"pasar a banco"}]}
```

Los siguientes se rechazan. Cada uno es el archivo V2 con **un solo cambio**; se muestra solo lo que cambia y el mensaje esperado (el texto exacto puede variar un poco, pero debe decir qué falla y dónde).

| Archivo | Cambio respecto a V2 | Qué debe decir |
|---|---|---|
| `respaldo-2b-r2.json` | `"version":3` | Versión más nueva de la app |
| `respaldo-2b-r3.json` | Movimiento 1 con `"cuentaId":"cta-fantasma"` | Movimiento 1: la cuenta no existe en el archivo |
| `respaldo-2b-r4.json` | Movimiento 1 con `"categoriaId":"cat-fantasma"` | Movimiento 1: la categoría no existe en el archivo |
| `respaldo-2b-r5.json` | `"cuentas":[]` (y movimientos sin cambio) | Debe haber al menos una cuenta |
| `respaldo-2b-r6.json` | Se quita la categoría `salario` y se cambia el movimiento 2 a `"tipo":"gasto"` con `comida` | Debe haber al menos una categoría de ingreso |
| `respaldo-2b-r7.json` | Movimiento 3 con `"cuentaDestinoId":"Efectivo"` | Movimiento 3: elige dos cuentas distintas |
| `respaldo-2b-r8.json` | Cuenta Banco con `"saldoInicial":-5` | Saldo inicial no válido (entero ≥ 0) |
| `respaldo-2b-r9.json` | Cuenta Banco con `"id":"Efectivo"` | Id de cuenta repetido |
| `respaldo-2b-r10.json` | Movimiento 3 con `"destino"` quitado: se borra `"cuentaDestinoId":"cta-banco0001",` | Movimiento 3: le falta el campo `cuentaDestinoId` |
| `respaldo-2b-r11.json` | Movimiento 1 con `"categoriaId":"salario"` (categoría de ingreso en un gasto) | Movimiento 1: la categoría no corresponde al tipo |

**R12. Nombres con HTML (válido, se importa).** V2 con la cuenta Banco renombrada `"nombre":"<img src=x onerror=alert(1)>"` y la categoría `Viajes` renombrada `"<b>Viajes</b>"`. Se importa; ambos nombres se ven como texto, sin alerta, también al editar un movimiento. Archivo `respaldo-2b-r12.json`.

> Los archivos V1, V2 y R12 reemplazan tus datos si aceptas: exporta antes o hazlo en `npm run dev`.

## 3. Cierre del sprint (salidas reales)

| Paso | Resultado |
|---|---|
| `npm test` (total de pruebas y fallos) | No probado |
| `npm run build` | No probado |
| `npm audit` (altos/críticos: 0 o excepción aprobada) | No probado |
| Hallazgos menores de `npm audit` | — |
| Excepciones de `npm audit` aprobadas | — |
| `netlify.toml` y `package.json` sin cambios | No probado |
| `src/` sin `innerHTML`, `eval`, `toISOString` (solo comentarios) | No probado |
| Respaldo real exportado antes de publicar | No probado |
| Prueba en Safari del iPhone | No probado |
| Código de 2a sin uso: propuesta y decisión | No probado |
| `roadmap.md` actualizado | No probado |
| Commit hecho | No probado |

## 4. Riesgos conocidos
- Una vez migrada, la base no vuelve a la versión 1; la protección es el respaldo exportado antes de publicar.
- El archivo de respaldo no va cifrado (decisión aprobada en 2a).
- Mientras el usuario no exporte, los datos siguen existiendo solo en el dispositivo.
- Heredado del sprint 1: el doble toque agranda la pantalla en Safari del iPhone.
- Los nombres de cuentas y categorías son texto libre: el CSV del sprint 3 debe neutralizar los que empiecen por `=`, `+`, `-` o `@`.

## 5. Registro de pruebas manuales

| Fecha | Dispositivo y navegador | Tarea / CA | Observación |
|---|---|---|---|
| — | — | — | Aún sin pruebas |
