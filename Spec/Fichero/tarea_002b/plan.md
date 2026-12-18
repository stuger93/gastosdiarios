# Plan — Sprint 2b: Categorías propias, cuentas y transferencias

Estado: **borrador del 2026-12-17, pendiente de aprobación.**

## Idea general
Hasta ahora la libreta tenía un solo cajón (movimientos) y la lista de categorías estaba **impresa en la tapa**. En 2b la tapa se vuelve cajones propios: uno de **cuentas** y otro de **categorías**, que el usuario puede cambiar. Cada ficha de movimiento apunta a su cuenta y su categoría por un **número de socio** (el `id`), nunca por el nombre; por eso renombrar no rompe ninguna ficha. Los saldos no se archivan: se **calculan** cada vez que se miran, como sumar el extracto.

Se mantienen las tres capas: `src/logica` revisa y calcula (puro, con pruebas), `src/datos` archiva, `src/ui` muestra. Sin librerías nuevas; `netlify.toml`, la CSP y `package.json` no cambian.

## Estrategia: construir al lado, no encima
Para no debilitar ninguna prueba de 2a, **las funciones de 2a que definen el formato 1 se conservan tal cual** (`validarMovimiento`, `crearRespaldo`, `leerRespaldo`, `validarMovimientosRespaldo`, `reemplazarTodo`) y sirven para leer los respaldos versión 1. Lo nuevo se agrega con nombres propios. Al cerrar se revisa si algo quedó sin uso y se propone limpiarlo (con tu aprobación).

**Pruebas de 2a que cambian por diseño (pido aprobación aquí).** Describen cómo era el mundo de 2a y dejan de ser ciertas:
1. `movimientos.test.js`, "crea el almacén…": `expect(db.version).toBe(1)` pasa a `toBe(2)` (T02).
2. `movimientos.test.js`, "guarda la nota recortada y fija la cuenta Efectivo aunque la entrada traiga otra": `crear` ya tomará la cuenta de la entrada y la comprobará contra las cuentas existentes (T12 / T15). Se reemplaza por pruebas más estrictas (cuenta inexistente se rechaza; cuenta existente se respeta).
3. Si al llegar a otra prueba resulta que describe una regla de 2a que 2b cambia a propósito, **me detengo y te lo pregunto antes de tocarla**. Ninguna se borra ni se afloja sin tu visto bueno.

## Archivos afectados
```
src/
  logica/
    ids.js, ids.test.js              nuevo: generar y validar ids opacos
    nombres.js, nombres.test.js      nuevo: validar y comparar nombres
    categorias.js                    cambia: se agregan las 12 predeterminadas como lista y las reglas de categorías propias
    cuentas.js, cuentas.test.js      nuevo: reglas de cuentas y cuenta predeterminada
    saldos.js, saldos.test.js        nuevo: saldo por cuenta y total
    movimiento.js                    cambia: se agrega validarMovimientoConCatalogo (ingreso, gasto, transferencia)
    respaldo.js                      cambia: se agregan crearRespaldoV2, leerRespaldoV2, migrar v1 → v2 y leerRespaldoDeArchivo
  datos/
    db.js                            cambia: versión 2, almacenes nuevos, migración
    categorias.js, categorias.test.js nuevo
    cuentas.js, cuentas.test.js      nuevo
    movimientos.js                   cambia: crear/actualizar con catálogo y transferencias; se agrega reemplazarRespaldo
    migracion.test.js                nuevo: la prueba de migración desde una base v1 con datos
  ui/
    cuentas.js                       nuevo: pestaña Cuentas (saldos, cuentas y categorías)
    formulario.js                    cambia: tres tipos, cuenta, origen y destino, categorías desde la base
    lista.js                         cambia: cuenta y transferencias
    respaldo.js                      cambia: exportar v2, importar v1 y v2, confirmación
    app.js, estilos.css              cambian: pestaña nueva y estilos
```
No se tocan `netlify.toml`, `package.json` ni `.gitignore` (ya excluye `respaldo*.json`).

## Decisiones técnicas

### Base de datos y migración (bloque A)
1. `VERSION_BASE` pasa a 2. El `upgrade` se apoya en `versionAnterior`: `< 1` crea `movimientos` (como hoy); `< 2` crea `cuentas` y `categorias` (clave `id`) y los **siembra**: `Efectivo` con saldo 0 y las 12 categorías con sus ids. Una base nueva pasa por los dos pasos; una base v1 solo por el segundo.
2. La siembra ocurre **dentro de la transacción de actualización** de IndexedDB: es todo o nada. Si algo falla, la base se queda en la versión 1, intacta.
3. **No se tocan los movimientos.** Todos ya llevan `cuentaId: "Efectivo"`, que es el id de la cuenta sembrada; las categorías conservan sus ids. Por eso la migración solo agrega, no reescribe.
4. Para poder probar un fallo, el esquema vive en una función exportada (`crearEsquema(db, versionAnterior, transaccion, semilla)`) a la que la prueba le pasa una semilla que falla.
5. La **prueba de migración** (`migracion.test.js`) arma una base v1 con el esquema original **escrito a mano en la prueba** (no con el código nuevo), la llena con datos de prueba y la abre con `abrirBase()`; compara campo por campo.
6. El aviso de "no se pudo abrir el almacenamiento" de `app.js` también cubre una migración fallida, con un texto que lo dice.

### Ids y nombres (bloque B)
7. Cuentas y categorías nuevas reciben un id **opaco**: prefijo `cta-` o `cat-` más 8 caracteres de letras minúsculas y números tomados de `crypto.getRandomValues`. **No se calcula a partir del nombre.** Si el id ya existe, se sortea otro. La función recibe la fuente de azar para poder probarla.
8. Formato válido de id: letras sin tilde, números y guion, de 1 a 40 caracteres (`Efectivo` y `comida` también cumplen). Es el mismo que se exige al importar.
9. Nombres: se recortan los espacios de los extremos, de 1 a 30 caracteres, sin caracteres de control. Para comparar repetidos se pasan a minúsculas y se quitan las tildes (`normalize('NFD')`), así "Educación" y "educacion" cuentan como iguales.

### Reglas de categorías y cuentas (bloques B y C)
10. `logica/` decide **qué se puede** y con qué mensaje (nombre válido, repetido, máximo, y `puedeBorrar` a partir de la lista de movimientos). `datos/` aplica la decisión **dentro de una sola transacción** que abarca el almacén (categorías o cuentas) y `movimientos`: cuenta los movimientos que la usan y recién entonces borra. Así no puede colarse un movimiento entre la comprobación y el borrado.
11. Una cuenta "tiene movimientos" si aparece en `cuentaId` **o** en `cuentaDestinoId` de cualquier movimiento (precisión 1 aprobada). Una categoría, si aparece en `categoriaId`.
12. Para contar se leen los movimientos dentro de la transacción (son pocos); no se agregan índices nuevos, para que la migración siga siendo mínima.
13. Siempre queda al menos una cuenta y una categoría de cada tipo: `puedeBorrar` lo rechaza con su mensaje.
14. `categoriasPorTipo` y las demás funciones de 2a que leen la lista fija se **conservan** (las usa el formato 1). La interfaz pasa a leer las categorías de la base.

### Saldos (bloque C)
15. `saldos.js` recibe las cuentas y los movimientos y devuelve el saldo de cada cuenta y el total; todo entero. No lee la base ni guarda nada. Las transferencias suman al destino y restan al origen.
16. Se prueba la propiedad "una transferencia no cambia el total" y casos de montos muy grandes (el total sigue siendo un entero seguro).

### Movimientos con tres tipos (bloque D)
17. `validarMovimientoConCatalogo(entrada, { cuentas, categorias })` aplica la tabla del spec según el tipo. Devuelve un mensaje por campo (`cuentaDestinoId` y `cuentaId` incluidos) como la validación actual. La anterior `validarMovimiento` queda para el formato 1.
18. `crear` y `actualizar` leen las cuentas y categorías **dentro de la misma transacción** en que escriben, validan con la función anterior y recién entonces guardan.
19. Editar un movimiento puede cambiar su tipo: la función de validación recibe la ficha entera, así que se limpian solos los campos que ya no aplican.

### Respaldo versión 2 (bloque E)
20. `crearRespaldoV2(...)` arma `{ app, version: 2, exportado, cuentas, categorias, movimientos }` copiando solo los campos conocidos.
21. `leerRespaldoV2(texto)` sigue el orden de 2a (JSON → objeto → faltantes → `app` → `version` → sobrantes → `exportado`) y luego cuentas → categorías → mínimos → movimientos (cada uno contra las cuentas y categorías **del mismo archivo**) → ids repetidos. Se detiene en el primer problema y dice la posición.
22. `leerRespaldoDeArchivo(texto)` mira solo la `version` y reparte: `1` → `leerRespaldo` (2a, sin cambios) y luego `migrarV1aV2` en memoria; `2` → `leerRespaldoV2`; mayor → "versión más nueva"; otra cosa → rechazo. Devuelve siempre la misma forma ({ ok, respaldo, origen, error }) para que la interfaz no distinga.
23. `migrarV1aV2` no inventa datos: usa `Efectivo` con saldo 0 y las 12 predeterminadas; los movimientos pasan iguales.
24. `reemplazarRespaldo({ movimientos, cuentas, categorias })` revalida (segunda barrera) y, en **una sola transacción** sobre los tres almacenes, vacía y escribe todo con los ids del archivo; ante cualquier fallo hace `abort` explícito (como `reemplazarTodo` en 2a).
25. La confirmación de importar suma los avisos de la spec (cuentas y categorías también se reemplazan; si el archivo es versión 1, que las propias se pierden).

### Interfaz
26. **Pestaña "Cuentas"** (tercera): arriba las cuentas con saldo y total, con crear, editar (nombre y saldo inicial) y borrar; abajo las categorías agrupadas por tipo, con crear, renombrar y borrar. Reusa `crearPestanas`; las mutaciones refrescan el formulario y la lista.
27. **Formulario:** tres botones de tipo; cuenta, origen y destino como `select`; la categoría se oculta en transferencias; la cuenta por defecto es la del último movimiento guardado mientras la app siga abierta (variable en memoria, sin guardar nada). Montos y saldos con `inputmode="numeric"` y letra de 16 px.
28. **Lista:** cada fila muestra categoría y cuenta; la transferencia muestra «origen → destino», la palabra "transferencia", sin signo y con estilo gris.
29. Todo nombre se pinta con `textContent`. Los `confirm()` y mensajes se arman con texto, nunca con HTML.

## Orden de trabajo y puntos de parada
A migración → B categorías → C cuentas y saldos → D transferencias → E respaldo versión 2 → F iPhone y cierre. Al final de cada bloque me detengo para que lo pruebes (`npm run dev`).

**Sin push hasta terminar E.** Entre B y E la app sabe de categorías y cuentas propias pero el respaldo todavía es de formato 1, y un respaldo así no puede describirlas. Por eso los bloques A a E van en commits locales y el push (que publica el sitio y migra tu base real) ocurre solo al llegar a F, con tu orden y **después de exportar tu respaldo real**. `npm run dev` usa una base distinta de la del sitio publicado, así que probar en computadora no toca tus datos reales.

## Estrategia de pruebas
- **Vitest (lógica):** ids, nombres, categorías, cuentas, saldos, validación por tipo y respaldo versión 2, siempre con casos inválidos.
- **Vitest + `fake-indexeddb` (datos):** la migración desde v1 con datos, borrados con y sin movimientos, atomicidad, ida y vuelta y reemplazo con fallo forzado. Cada prueba parte de una base nueva.
- **Manual:** cada bloque en computadora; los archivos de ejemplo están en `validacion.md`. Al final, iPhone con el sitio publicado.

## Riesgos y mitigación
| Riesgo | Mitigación |
|---|---|
| La migración pierde o cambia un movimiento | Prueba que compara cada movimiento campo por campo; la migración solo agrega, no reescribe; todo o nada |
| Una migración fallida deja la app sin abrir | La base queda en v1 intacta y la app avisa; prueba con fallo forzado |
| Hay que volver atrás tras publicar | No hay vuelta a v1: exportar el respaldo real **antes** de publicar; ese archivo (v1) se podrá importar |
| Borrar una cuenta o categoría en uso deja movimientos huérfanos | Comprobar y borrar en una sola transacción; origen y destino cuentan; probado |
| Respaldo v2 apunta a algo inexistente | Validar contra las listas del mismo archivo; mínimos de una cuenta y una categoría por tipo; rechazo total |
| Renombrar rompe movimientos | Los movimientos guardan ids opacos, no nombres; prueba específica |
| La app publicada en medio del sprint no entiende el respaldo | Sin push hasta E; los bloques van en commits locales |
| Dos pestañas del navegador con versiones distintas | `blocking` suelta la conexión vieja (ya existe); se pide recargar |
| Mucho cambio en formulario y lista a la vez | Un bloque por vez; transferencias recién en D, cuando cuentas y saldos ya están probados |
| Nombres con HTML o con `=` al inicio | `textContent` siempre; la neutralización del CSV queda anotada para el sprint 3 |
