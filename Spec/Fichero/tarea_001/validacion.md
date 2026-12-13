# Validación — Sprint 1: Registrar movimientos

Estado: **cerrado el 2026-12-12**, con una limitación conocida (doble toque, sección 4). Lo que no se probó está marcado **No probado**; no se rellena con suposiciones.

Valores de resultado: `Pasó` · `Falló (detalle)` · `No probado` · `Pendiente` (falta una confirmación concreta, indicada en la celda).

Tipos de verificación: **Auto** = prueba de Vitest; **Manual** = pasos en navegador o iPhone.

Origen de los resultados: las pruebas automáticas, el build, el audit, las búsquedas en `src/` y la lectura de cabeceras con `curl` los ejecutó Claude el 2026-12-12. Las pruebas manuales en computadora (`npm run dev` y sitio publicado) y en el iPhone las hizo y reportó el usuario; sus fechas exactas por tarea no se registraron, solo que se confirmaron antes del cierre.

## 1. Criterios de aceptación

| ID | Criterio | Cómo se verifica | Tipo | Tarea | Resultado |
|---|---|---|---|---|---|
| CA-01 | El formulario pide tipo, monto, fecha (hoy por defecto) y categoría; la nota es opcional | Abrir la app: están los cuatro campos obligatorios y la nota; la fecha trae el día de hoy; guardar sin nota funciona | Manual | T11, T12 | **Pasó** (usuario, en `npm run dev` y en el sitio publicado) |
| CA-02 | No guarda monto vacío | Auto: `validarMonto("")` y `"   "` rechazados; `validarMovimiento` sin monto da error y no hay movimiento. Manual: dejar el monto vacío y guardar muestra error y la lista no cambia | Auto + Manual | T03, T06, T12 | **Pasó** (Auto: 194 pruebas en verde; Manual: usuario, también los mensajes de error en iPhone) |
| CA-03 | No guarda monto en cero | Auto: `"0"` y `"00"` rechazados. Manual: guardar con `0` muestra error y no agrega fila | Auto + Manual | T03, T06, T12 | **Pasó** (Auto y Manual, como CA-02) |
| CA-04 | No guarda monto negativo | Auto: `"-5"` rechazado. Manual: escribir `-5` muestra error y no agrega fila | Auto + Manual | T03, T06, T12 | **Pasó** (Auto y Manual, como CA-02) |
| CA-05 | No guarda monto con decimales | Auto: `"1.5"`, `"1,5"`, `"15.000"` y `"1e3"` rechazados. Manual: escribir `1.5` y `1,5` muestra error que explica que el monto se escribe sin puntos ni comas y no agrega fila | Auto + Manual | T03, T06, T12 | **Pasó** (Auto y Manual, como CA-02) |
| CA-06 | El movimiento sigue ahí al cerrar y volver a abrir | Auto (`fake-indexeddb`): crear, reabrir la base y listar devuelve el movimiento. Manual: guardar, cerrar la pestaña y el navegador, reabrir; y repetirlo en Safari del iPhone | Auto + Manual | T08, T14, T18 | **Pasó** (Auto; Manual en computadora y en Safari del iPhone cerrando Safari, reportado por el usuario) |
| CA-07 | La lista muestra primero lo más reciente | Auto: `ordenarRecientes` con fechas distintas y con misma fecha (desempate por `id`). Manual: crear movimientos con fechas mezcladas y comprobar el orden en pantalla | Auto + Manual | T07, T13 | **Pasó** (Auto y Manual en computadora) |
| CA-08 | Se puede editar un movimiento y el cambio persiste | Auto (datos): `actualizar` cambia el registro. Manual: editar monto, categoría, fecha y nota; ver el cambio en la lista; recargar y confirmar que sigue | Auto + Manual | T09, T15 | **Pasó** (Auto; Manual en computadora y botón Editar en iPhone) |
| CA-09 | Borrar pide confirmación; cancelar no borra, confirmar sí | Manual: pulsar Borrar → aparece la pregunta → Cancelar: el movimiento sigue; repetir → Aceptar: desaparece y no vuelve tras recargar | Manual | T16 | **Pasó** (Manual en computadora y botón Borrar en iPhone) |
| CA-10 | Publicada en Netlify y abre en el iPhone | Manual: abrir la URL de Netlify en una computadora (sin errores en consola) y en Safari del iPhone; recorrer crear, editar y borrar | Manual | T17, T18 | **Pasó con excepción documentada**: sitio publicado en `https://gleeful-blancmange-36b778.netlify.app/`; abre y funciona en computadora y en Safari del iPhone. En consola solo salen los 2 errores de CSP de la insignia de Netlify (ver CA-15 y sección 4) |
| CA-11 | Fecha por defecto y orden en hora local | Auto: `hoyLocal` con fecha inyectada a las 23:30 devuelve el mismo día. Revisión: `toISOString` no aparece en `src/`. Manual: crear un movimiento de noche y comprobar que queda con la fecha de hoy | Auto + Manual | T04, T11, T19 | **Parcial**: Auto **Pasó** (23:30 y 00:30); Revisión **Pasó** (solo aparece en un comentario de `fechas.js`); Manual de noche **No probado** |
| CA-12 | Campos de 16 px o más y teclado numérico en el monto | Revisión: ningún `font-size` de campo por debajo de 16 px en `estilos.css`. Manual en iPhone: al tocar el monto sale teclado numérico y no hay zoom al escribir | Manual | T10, T11, T18 | **Pasó** (Revisión: campos en `16px`, el resto de `font-size` es `1rem` o mayor; iPhone: teclado numérico y sin zoom al escribir, reportado por el usuario). No cubre el zoom por doble toque (sección 4) |
| CA-13 | La nota no se interpreta como HTML | Revisión: no hay `innerHTML` ni `eval` en `src/`. Manual: guardar una nota con `<img src=x onerror=alert(1)>`; se ve como texto, no aparece alerta, tampoco al editar | Manual | T13, T19 | **Pasó** (Revisión: sin `innerHTML`, `eval`, `outerHTML` ni `insertAdjacentHTML` en código; solo un comentario en `formulario.js`. Manual: confirmado por el usuario al cerrar T13, cuyos pasos incluían esta prueba; **no probado de forma específica en iPhone**) |
| CA-14 | Un dato inválido en edición no se guarda y el original queda intacto | Auto (datos): `actualizar` con monto inválido lanza error y `obtener` devuelve el original. Manual: editar con monto `0`, ver error, recargar y confirmar el valor anterior | Auto + Manual | T09, T15 | **Pasó** (Auto; Manual confirmado por el usuario al cerrar T15, cuyos pasos incluían esta prueba) |
| CA-15 | `netlify.toml` con CSP y cabeceras, presentes en el sitio publicado | Revisión del archivo contra `tech.md`. Manual: en las herramientas de red del navegador sobre la URL de Netlify, ver `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` y `Permissions-Policy`; la CSP no contiene `unsafe-inline` ni `unsafe-eval`; la app funciona sin errores de CSP en consola | Manual | T02, T17 | **Pasó** (2026-12-12). El usuario comprobó en el sitio publicado, con F12 → Red → Encabezados de respuesta, que llegan las cinco cabeceras: `content-security-policy` (sin `unsafe-inline` ni `unsafe-eval`), `x-frame-options: DENY`, `x-content-type-options: nosniff`, `referrer-policy: no-referrer` y `permissions-policy`. Antes, verificado por Claude el 2026-12-12: `netlify.toml` cumple `tech.md` y, con `curl -I` sobre la URL publicada, llegan las 5 cabeceras con los mismos valores del archivo y la CSP sin `unsafe-inline` ni `unsafe-eval`. **Nota (T17):** en el sitio publicado salen 2 errores de CSP en consola (`style-src` y `script-src`, origen `about:srcdoc`). Los causa la insignia "Powered by Netlify" del plan gratis, que Netlify inyecta con un script y un iframe con código en línea; no viene de nuestro código. **Riesgo aceptado**: no se afloja la CSP por esto. Son los únicos errores esperados; cualquier otro error de CSP sí cuenta como fallo |
| CA-16 | `npm test`, `npm run build` y `npm audit` en orden | Ejecutar los tres y pegar el resultado en la sección 3 | Auto | T19 | **Pasó** (sección 3) |

## 2. Casos de prueba automáticos que deben existir (con casos inválidos)

Resultado de `npm test` el 2026-12-12: 7 archivos, 194 pruebas, 0 fallos. Se comprobó con búsqueda en los archivos de prueba que los casos obligatorios existen.

| Módulo | Casos obligatorios | Resultado |
|---|---|---|
| `dinero` (41 pruebas) | válidos `"1"`, `"15000"`; inválidos vacío, solo espacios, `"0"`, `"-5"`, `"1.5"`, `"1,5"`, `"15.000"`, `"abc"`, `"1e3"`, `"+5"`, sobre el máximo; formato COP sin decimales | **Pasó** |
| `fechas` (37 pruebas) | `hoyLocal` a las 23:30 y a las 00:30; válidas (`2028-02-29`); inválidas (`""`, `2026-02-30`, `2026-13-01`, `2026-00-10`, `26-1-1`, `2026/01/01`, `2027-02-29`) | **Pasó** |
| `categorias` (16 pruebas) | por tipo correcto; categoría de otro tipo; inexistente; vacía | **Pasó** |
| `movimiento` (42 pruebas) | movimiento válido; un error por campo; varios errores juntos; tipo `transferencia`; nota 200 vs 201 caracteres; recorte de nota; `cuentaId` = `"Efectivo"`; entrada no modificada | **Pasó** |
| `orden` (7 pruebas) | fechas distintas; misma fecha con desempate por `id`; lista vacía; no muta el original | **Pasó** |
| `datos` con `fake-indexeddb` (50 pruebas) | crear/listar; crear inválido no escribe; actualizar válido e inválido; borrar existente e inexistente | **Pasó** |
| Prueba de humo (1 prueba) | Vitest corre en el proyecto | **Pasó** |

## 3. Cierre del sprint (salidas reales, 2026-12-12)

| Paso | Resultado |
|---|---|
| `npm test` (total de pruebas y fallos) | **Pasó**: 7 archivos, 194 pruebas, 0 fallos |
| `npm run build` | **Pasó**: genera `dist/` con `index.html` (0,41 kB), un CSS (4,53 kB) y un JS (14,72 kB). `dist/index.html` sin `<style>`, sin `style=` y sin scripts en línea |
| `npm audit` (altos/críticos: debe ser 0, o excepción aprobada) | **Pasó**: `found 0 vulnerabilities` (info 0, low 0, moderate 0, high 0, critical 0; 64 dependencias en total) |
| Hallazgos menores de `npm audit` (se registran aquí) | Ninguno |
| Excepciones de `npm audit` aprobadas por el usuario (si las hubo, con motivo) | Ninguna |
| `netlify.toml` conserva cabeceras y CSP | **Pasó**: build `npm run build`, publica `dist`; CSP `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` (sin `unsafe-inline` ni `unsafe-eval`), `X-Content-Type-Options: nosniff`, `Referrer-Policy: no-referrer`, `X-Frame-Options: DENY`, `Permissions-Policy` con cámara, micrófono, geolocalización y similares desactivados |
| Búsqueda en `src/` de `innerHTML`, `eval`, `toISOString` sin coincidencias | **Pasó**: sin coincidencias en código; solo dos comentarios (`fechas.js` menciona `toISOString` para advertir que no se usa; `formulario.js` menciona `innerHTML` para decir que no se usa) y nombres dentro de una prueba |
| Prueba en Safari del iPhone hecha por el usuario | **Pasó en lo probado**: teclado numérico, sin zoom al escribir, nada queda tapado, persistencia al cerrar Safari, mensajes de error, botones Editar y Borrar. **No probado:** fecha de noche (CA-11), nota con HTML en iPhone (CA-13). **Limitación conocida:** zoom por doble toque (sección 4) |
| `roadmap.md` actualizado (sprint 1 → ✅) | Hecho |
| Commit hecho | Hecho: `docs: cierre del sprint 1` |

## 4. Riesgos conocidos y dejados fuera de este sprint
- **Limitación conocida, sin resolver — zoom por doble toque en Safari del iPhone.** El doble toque todavía agranda la pantalla, aunque se aplicó `touch-action: manipulation` en todos los elementos (`* { touch-action: manipulation; }`, publicado y verificado en el CSS servido) y el viewport no tiene `maximum-scale` ni `user-scalable`. El zoom con dos dedos funciona y se deja así por accesibilidad: no se bloquea el zoom. Estado: **aceptado para el sprint 1**; se puede retomar en el sprint 3 (app instalable), donde se revisa el comportamiento táctil en iPhone.
- Safari puede borrar los datos de un sitio web que no se usa durante mucho tiempo (limpieza de almacenamiento). Aún no hay respaldo; llega con la exportación JSON del sprint 2. Estado: **aceptado para el sprint 1**.
- La insignia "Powered by Netlify" (plan gratis) provoca 2 errores de CSP en la consola del sitio publicado (`style-src` y `script-src`, origen `about:srcdoc`). No es código nuestro. Estado: **aceptado**; la CSP no se afloja (ver CA-15).
- No hay pruebas automáticas de la interfaz (exigirían librerías nuevas); la UI se verifica de forma manual.
- Las fechas exactas de las pruebas manuales por tarea no se registraron (solo la confirmación del usuario). Mejorar en el sprint 2 anotando fecha y dispositivo en la sección 5 al probar.

## 5. Registro de pruebas manuales

| Fecha | Dispositivo y navegador | Tarea / CA | Observación |
|---|---|---|---|
| Sin fecha registrada (antes del cierre) | Computadora, `npm run dev` | T10 a T16 / CA-01 a CA-09, CA-13, CA-14 | El usuario confirmó tarea por tarea que funcionan; la lista de pasos de cada tarea estaba en `tasks.md` |
| Sin fecha registrada (antes del cierre) | Computadora, sitio publicado | T17 / CA-10, CA-15 | Abre y funciona. Solo 2 errores de CSP en consola, de la insignia de Netlify (aceptado) |
| 2026-12-12 | iPhone, Safari, sitio publicado | T18 / CA-06, CA-08, CA-09, CA-12 | Pasó: teclado numérico, sin zoom al escribir, nada queda tapado, datos persisten al cerrar Safari, mensajes de error, botones Editar y Borrar |
| 2026-12-12 | iPhone, Safari, sitio publicado | T18 / limitación | Falló (aceptado): el doble toque agranda la pantalla pese a `touch-action: manipulation`. El zoom con dos dedos funciona |
| 2026-12-12 | Sitio publicado, `curl -I` (hecho por Claude) | T19 / CA-15 | Llegan `Content-Security-Policy`, `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` y `Permissions-Policy` con los valores de `netlify.toml` |
| 2026-12-12 | Sitio publicado, F12 → Red → Encabezados de respuesta (usuario) | CA-15 | Pasó: llegan las 5 cabeceras; CSP sin `unsafe-inline` ni `unsafe-eval` |
| — | iPhone, Safari | CA-11 (movimiento de noche) | **No probado** |
| — | iPhone, Safari | CA-13 (nota con `<img src=x onerror=alert(1)>`) | **No probado** en iPhone |
