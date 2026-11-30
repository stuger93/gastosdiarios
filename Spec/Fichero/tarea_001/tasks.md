# Tasks — Sprint 1: Registrar movimientos

Estado: **aprobado**. Se implementa por bloques; tras cada bloque se detiene el trabajo para revisión del usuario.

Reglas de trabajo:
- Una tarea a la vez, en orden.
- Se marca `[x]` solo cuando la prueba de la tarea funciona y `npm test` y `npm run build` pasan.
- Nunca se borra ni se debilita una prueba para que pase.
- Cada tarea indica cómo verificarla ("Prueba").

## Bloque A — Cimiento

- [x] **T01. Proyecto Vite + Vitest.**
  Crear `package.json`, `vite.config.js`, `.gitignore` (incluye `node_modules`, `dist`), `index.html` mínimo, `src/main.js` vacío y una prueba de humo en `src/logica/`. Dependencias: `vite`, `vitest`, `idb` y `fake-indexeddb` (desarrollo). Scripts: `dev`, `test`, `build`.
  *Prueba:* `npm test` pasa; `npm run build` genera `dist/`; `npm run dev` abre una página en blanco.

- [x] **T02. `netlify.toml` con cabeceras y CSP.**
  Build `npm run build`, publicar `dist`, y las cabeceras de seguridad del plan.
  *Prueba:* revisar el archivo contra la lista de `tech.md` (CSP sin `unsafe-inline` ni `unsafe-eval`, nosniff, Referrer-Policy, X-Frame-Options, Permissions-Policy); `npm run build` pasa; que `dist/index.html` no tenga scripts ni estilos en línea.

## Bloque B — Lógica pura (`src/logica/`, con pruebas)

- [x] **T03. Monto: `validarMonto` y `formatearCOP`.**
  *Prueba (Vitest):* válidos (`"1"`, `"15000"`); inválidos (`""`, `"   "`, `"0"`, `"-5"`, `"1.5"`, `"1,5"`, `"15.000"`, `"abc"`, `"1e3"`, `"+5"`, `"00"` según regla definida en la prueba, monto mayor al máximo); `formatearCOP(15000)` muestra el valor con separador de miles `es-CO` y sin decimales.

- [x] **T04. Fechas: `hoyLocal` y `validarFecha`.**
  *Prueba (Vitest):* con una fecha inyectada a las 23:30 hora local devuelve el mismo día (no el siguiente); válidas (`2026-02-28`, `2028-02-29`); inválidas (`""`, `2026-02-30`, `2026-13-01`, `2026-00-10`, `26-1-1`, `2026/01/01`, `2027-02-29`).

- [x] **T05. Categorías: lista fija y validación por tipo.**
  Con la lista aprobada (decisión 1 del spec).
  *Prueba (Vitest):* una categoría de gasto es válida para gasto y no para ingreso (y al revés); una categoría inexistente o vacía se rechaza; el listado por tipo devuelve lo esperado.

- [x] **T06. `validarMovimiento` (todo junto).**
  Valida tipo, monto, fecha, categoría y nota; recorta la nota; fija `cuentaId: "Efectivo"`; devuelve errores por campo.
  *Prueba (Vitest):* un movimiento correcto da `ok`; cada campo inválido da su error y ningún movimiento; tipo `transferencia` rechazado; nota de 200 caracteres pasa y de 201 se rechaza; con varios errores a la vez se informan todos; la entrada original no se modifica.

- [x] **T07. Orden: `ordenarRecientes`.**
  *Prueba (Vitest):* fechas distintas salen de la más nueva a la más vieja; misma fecha → mayor `id` primero; lista vacía devuelve lista vacía; no modifica el arreglo original.

## Bloque C — Datos (`src/datos/`)

- [ ] **T08. Abrir la base y crear/listar movimientos.**
  `db.js` (base `finanzas`, versión 1, almacén `movimientos`, índice por `fecha`) y `crear` / `listar` en `movimientos.js`; `crear` valida con `validarMovimiento` y rechaza lo inválido sin escribir.
  *Prueba (Vitest + `fake-indexeddb`):* crear uno y listarlo; crear uno inválido lanza error y la lista sigue vacía.

- [ ] **T09. Obtener, actualizar y borrar.**
  `obtener(id)`, `actualizar(id, datos)` (valida igual que crear; si es inválido, el original queda intacto), `borrar(id)`.
  *Prueba (Vitest + `fake-indexeddb`):* actualizar válido cambia el registro; actualizar inválido lo deja igual; borrar lo quita; borrar un id inexistente no rompe nada.

## Bloque D — Interfaz (`src/ui/`)

- [ ] **T10. Esqueleto de pantalla y estilos móviles.**
  Estructura de una sola pantalla: título, formulario (aún sin lógica) y lista (vacía), con `estilos.css` en archivo aparte. Meta viewport, letra de al menos 16 px, botones de 44 px o más.
  *Prueba:* `npm run dev` y revisar en el navegador con vista móvil: se ve bien en ancho de iPhone, sin zoom ni desbordes; `npm run build` pasa.

- [ ] **T11. Formulario: campos, categorías por tipo y fecha de hoy.**
  Tipo (Gasto/Ingreso), monto con `inputmode="numeric"`, fecha con valor `hoyLocal()`, categoría que cambia con el tipo, nota opcional. Aún sin guardar.
  *Prueba:* manual: al cambiar el tipo cambian las categorías; la fecha trae hoy; el teclado del monto es numérico (en móvil real o emulado). CA-01, CA-11, CA-12.

- [ ] **T12. Guardar un movimiento nuevo.**
  Conecta el formulario con `validarMovimiento` y `crear`; muestra errores junto a cada campo (con `textContent`); botón deshabilitado mientras guarda; limpia el formulario al terminar; avisa si la base no abre.
  *Prueba:* manual: guardar uno válido no da error; intentar vacío, `0`, `-5`, `1.5` y `1,5` muestra mensaje y no guarda; con `1.5`, `1,5` y `15.000` el mensaje dice que el monto se escribe sin puntos ni comas. CA-02 a CA-05.

- [ ] **T13. Lista: mostrar movimientos, recientes primero.**
  Al arrancar lista desde `src/datos`, ordena con `ordenarRecientes`, formatea con `formatearCOP`, distingue ingreso/gasto por signo o texto, muestra estado vacío, y se refresca tras guardar. Todo texto con `textContent`.
  *Prueba:* manual: crear tres movimientos con fechas distintas y dos con la misma fecha; el orden es el esperado; una nota con `<img src=x onerror=alert(1)>` se ve como texto y no ejecuta nada. CA-07, CA-13.

- [ ] **T14. Persistencia al cerrar y reabrir.**
  Sin código nuevo si todo está bien; se verifica y se corrige lo que falle.
  *Prueba:* manual: guardar movimientos, cerrar la pestaña (y el navegador), reabrir: siguen ahí. CA-06.

- [ ] **T15. Editar un movimiento.**
  Tocar una fila carga el formulario en modo edición (con botón Cancelar); guardar usa `actualizar` con las mismas validaciones.
  *Prueba:* manual: editar monto, categoría, fecha y nota; cambia en la lista y persiste tras recargar; editar con monto `0` muestra error y el original no cambia; Cancelar no cambia nada. CA-08, CA-14.

- [ ] **T16. Borrar con confirmación.**
  Botón Borrar por fila; `confirm()` antes de llamar a `borrar`.
  *Prueba:* manual: cancelar deja el movimiento; aceptar lo quita y sigue quitado tras recargar. Si se borra uno mientras otro está en edición, el formulario no queda apuntando a un movimiento que ya no existe. CA-09.

## Bloque E — Publicación y cierre

- [ ] **T17. Publicar en Netlify.**
  El repo local ya existe (sin remoto): hay que crear el repo en GitHub, añadir `origin` y conectar Netlify (lo coordina el usuario). Push a `main` solo cuando el usuario lo ordene, build en Netlify, sitio abierto.
  *Prueba:* la URL de Netlify abre sin errores en consola; en las herramientas de red aparecen las cabeceras del `netlify.toml` (CSP incluida) y la app funciona bajo esa CSP (crear, editar, borrar). CA-10 (parte web), CA-15.

- [ ] **T18. Prueba en Safari del iPhone.**
  Pide al usuario abrir la URL en Safari del iPhone y recorrer el flujo completo.
  *Prueba:* manual del usuario: abre, crea, edita, borra, cierra y reabre Safari, los datos persisten; no hay zoom al escribir; el teclado del monto es numérico. CA-10, CA-12, CA-06.

- [ ] **T19. Cierre del sprint.**
  1. `npm test` y `npm run build` pasan.
  2. `npm audit`: alto o crítico bloquea (excepción solo con tu aprobación, registrada); los menores se registran.
  3. Revisar que `netlify.toml` conserve cabeceras y CSP.
  4. Buscar que no haya `innerHTML`, `eval` ni `toISOString` en `src/`.
  5. Completar `validacion.md` con resultados reales (lo no probado queda marcado como no probado).
  6. Actualizar `Spec/Constitucion/roadmap.md` (sprint 1 → ✅).
  7. Commit descriptivo.
  *Prueba:* `validacion.md` sin celdas pendientes, solo "Pasó", "Falló" (con detalle) o "No probado".
