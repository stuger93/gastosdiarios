# Validación — Sprint 1: Registrar movimientos

Estado: **plantilla aprobada, nada probado todavía**. Se llena con resultados reales al cerrar el sprint. Lo que no se pruebe se marca **No probado**; no se rellena con suposiciones.

Valores de resultado: `Pasó` · `Falló (detalle)` · `No probado` · `Pendiente` (aún no se ha llegado a ese paso).

Tipos de verificación: **Auto** = prueba de Vitest; **Manual** = pasos en navegador o iPhone.

## 1. Criterios de aceptación

| ID | Criterio | Cómo se verifica | Tipo | Tarea | Resultado |
|---|---|---|---|---|---|
| CA-01 | El formulario pide tipo, monto, fecha (hoy por defecto) y categoría; la nota es opcional | Abrir la app: están los cuatro campos obligatorios y la nota; la fecha trae el día de hoy; guardar sin nota funciona | Manual | T11, T12 | Pendiente |
| CA-02 | No guarda monto vacío | Auto: `validarMonto("")` y `"   "` rechazados; `validarMovimiento` sin monto da error y no hay movimiento. Manual: dejar el monto vacío y guardar muestra error y la lista no cambia | Auto + Manual | T03, T06, T12 | Pendiente |
| CA-03 | No guarda monto en cero | Auto: `"0"` y `"00"` rechazados. Manual: guardar con `0` muestra error y no agrega fila | Auto + Manual | T03, T06, T12 | Pendiente |
| CA-04 | No guarda monto negativo | Auto: `"-5"` rechazado. Manual: escribir `-5` muestra error y no agrega fila | Auto + Manual | T03, T06, T12 | Pendiente |
| CA-05 | No guarda monto con decimales | Auto: `"1.5"`, `"1,5"`, `"15.000"` y `"1e3"` rechazados. Manual: escribir `1.5` y `1,5` muestra error que explica que el monto se escribe sin puntos ni comas y no agrega fila | Auto + Manual | T03, T06, T12 | Pendiente |
| CA-06 | El movimiento sigue ahí al cerrar y volver a abrir | Auto (`fake-indexeddb`): crear, reabrir la base y listar devuelve el movimiento. Manual: guardar, cerrar la pestaña y el navegador, reabrir; y repetirlo en Safari del iPhone | Auto + Manual | T08, T14, T18 | Pendiente |
| CA-07 | La lista muestra primero lo más reciente | Auto: `ordenarRecientes` con fechas distintas y con misma fecha (desempate por `id`). Manual: crear movimientos con fechas mezcladas y comprobar el orden en pantalla | Auto + Manual | T07, T13 | Pendiente |
| CA-08 | Se puede editar un movimiento y el cambio persiste | Auto (datos): `actualizar` cambia el registro. Manual: editar monto, categoría, fecha y nota; ver el cambio en la lista; recargar y confirmar que sigue | Auto + Manual | T09, T15 | Pendiente |
| CA-09 | Borrar pide confirmación; cancelar no borra, confirmar sí | Manual: pulsar Borrar → aparece la pregunta → Cancelar: el movimiento sigue; repetir → Aceptar: desaparece y no vuelve tras recargar | Manual | T16 | Pendiente |
| CA-10 | Publicada en Netlify y abre en el iPhone | Manual: abrir la URL de Netlify en una computadora (sin errores en consola) y en Safari del iPhone; recorrer crear, editar y borrar | Manual | T17, T18 | Pendiente |
| CA-11 | Fecha por defecto y orden en hora local | Auto: `hoyLocal` con fecha inyectada a las 23:30 devuelve el mismo día. Revisión: `toISOString` no aparece en `src/`. Manual: crear un movimiento de noche y comprobar que queda con la fecha de hoy | Auto + Manual | T04, T11, T19 | Pendiente |
| CA-12 | Campos de 16 px o más y teclado numérico en el monto | Revisión: ningún `font-size` de campo por debajo de 16 px en `estilos.css`. Manual en iPhone: al tocar el monto sale teclado numérico y no hay zoom al escribir | Manual | T10, T11, T18 | Pendiente |
| CA-13 | La nota no se interpreta como HTML | Revisión: no hay `innerHTML` ni `eval` en `src/`. Manual: guardar una nota con `<img src=x onerror=alert(1)>`; se ve como texto, no aparece alerta, tampoco al editar | Manual | T13, T19 | Pendiente |
| CA-14 | Un dato inválido en edición no se guarda y el original queda intacto | Auto (datos): `actualizar` con monto inválido lanza error y `obtener` devuelve el original. Manual: editar con monto `0`, ver error, recargar y confirmar el valor anterior | Auto + Manual | T09, T15 | Pendiente |
| CA-15 | `netlify.toml` con CSP y cabeceras, presentes en el sitio publicado | Revisión del archivo contra `tech.md`. Manual: en las herramientas de red del navegador sobre la URL de Netlify, ver `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` y `Permissions-Policy`; la CSP no contiene `unsafe-inline` ni `unsafe-eval`; la app funciona sin errores de CSP en consola | Manual | T02, T17 | Pendiente de cierre (T19). **Nota (T17, 2026-12-12):** en el sitio publicado salen 2 errores de CSP en consola (`style-src` y `script-src`, origen `about:srcdoc`). Los causa la insignia "Powered by Netlify" del plan gratis, que Netlify inyecta con un script y un iframe con código en línea; no viene de nuestro código. **Riesgo aceptado**: no se afloja la CSP por esto (sin `unsafe-inline` ni `unsafe-eval`). Estos dos errores son los únicos esperados; cualquier otro error de CSP sí cuenta como fallo. |
| CA-16 | `npm test`, `npm run build` y `npm audit` en orden | Ejecutar los tres y pegar el resultado en la sección 3 | Auto | T19 | Pendiente |

## 2. Casos de prueba automáticos que deben existir (con casos inválidos)

| Módulo | Casos obligatorios | Resultado |
|---|---|---|
| `dinero` | válidos `"1"`, `"15000"`; inválidos vacío, solo espacios, `"0"`, `"-5"`, `"1.5"`, `"1,5"`, `"15.000"`, `"abc"`, `"1e3"`, `"+5"`, sobre el máximo; formato COP sin decimales | Pendiente |
| `fechas` | `hoyLocal` a las 23:30 y a las 00:30; válidas (`2028-02-29`); inválidas (`""`, `2026-02-30`, `2026-13-01`, `2026-00-10`, `26-1-1`, `2026/01/01`, `2027-02-29`) | Pendiente |
| `categorias` | por tipo correcto; categoría de otro tipo; inexistente; vacía | Pendiente |
| `movimiento` | movimiento válido; un error por campo; varios errores juntos; tipo `transferencia`; nota 200 vs 201 caracteres; recorte de nota; `cuentaId` = `"Efectivo"`; entrada no modificada | Pendiente |
| `orden` | fechas distintas; misma fecha con desempate por `id`; lista vacía; no muta el original | Pendiente |
| `datos` (con `fake-indexeddb`) | crear/listar; crear inválido no escribe; actualizar válido e inválido; borrar existente e inexistente | Pendiente |

## 3. Cierre del sprint (completar con salidas reales)

| Paso | Resultado |
|---|---|
| `npm test` (total de pruebas y fallos) | Pendiente |
| `npm run build` | Pendiente |
| `npm audit` (altos/críticos: debe ser 0, o excepción aprobada) | Pendiente |
| Hallazgos menores de `npm audit` (se registran aquí) | Pendiente |
| Excepciones de `npm audit` aprobadas por el usuario (si las hubo, con motivo) | Ninguna / Pendiente |
| `netlify.toml` conserva cabeceras y CSP | Pendiente |
| Búsqueda en `src/` de `innerHTML`, `eval`, `toISOString` sin coincidencias | Pendiente |
| Prueba en Safari del iPhone hecha por el usuario | Pendiente |
| `roadmap.md` actualizado (sprint 1 → ✅) | Pendiente |
| Commit hecho | Pendiente |

## 4. Riesgos conocidos y dejados fuera de este sprint
- Safari puede borrar los datos de un sitio web que no se usa durante mucho tiempo (limpieza de almacenamiento). Aún no hay respaldo; llega con la exportación JSON del sprint 2. Estado: **aceptado para el sprint 1**.
- La insignia "Powered by Netlify" (plan gratis) provoca 2 errores de CSP en la consola del sitio publicado (`style-src` y `script-src`, origen `about:srcdoc`). No es código nuestro. Estado: **aceptado**; la CSP no se afloja (ver CA-15).
- No hay pruebas automáticas de la interfaz (exigirían librerías nuevas); la UI se verifica de forma manual.

## 5. Registro de pruebas manuales
A llenar durante el sprint: fecha, dispositivo/navegador, qué se hizo y qué se vio.

| Fecha | Dispositivo y navegador | Tarea / CA | Observación |
|---|---|---|---|
| | | | |
