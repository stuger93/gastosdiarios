# Tasks — Sprint 2b: Categorías propias, cuentas y transferencias

Estado: **borrador del 2026-12-17, pendiente de aprobación.**

Reglas de trabajo:
- Una tarea a la vez, en orden.
- Se marca `[x]` solo cuando su prueba funciona y `npm test` y `npm run build` pasan.
- Nunca se borra ni se debilita una prueba para que pase. Las dos pruebas de 2a que cambian por diseño están listadas en `plan.md`; cualquier otra se consulta antes de tocarla.
- Al terminar cada bloque se detiene el trabajo para que el usuario lo pruebe.
- **Sin push a `main` hasta el bloque F** (publica el sitio y migra la base real). Antes, commits locales cuando el usuario lo pida.

## Bloque A — Migración de la base a la versión 2

- [ ] **T01. Catálogo de predeterminadas.**
  En `logica/categorias.js` y `logica/cuentas.js`: lista de las 12 categorías (id, nombre, tipo) y la cuenta `Efectivo` (saldo 0). Las funciones de 2a no cambian.
  *Prueba (Vitest):* los 12 ids exactos de 2a con sus nombres y tipos, sin repetidos; `Efectivo` con id `Efectivo`; las funciones y pruebas de 2a siguen en verde. CA-02.

- [ ] **T02. Base versión 2 y su migración.**
  `db.js` sube a la versión 2, crea `cuentas` y `categorias` y las siembra dentro de la transacción de actualización; el esquema queda en `crearEsquema`. Se cambia `toBe(1)` por `toBe(2)` en la prueba de `abrirBase` (cambio aprobado en `plan.md`).
  *Prueba (Vitest + `fake-indexeddb`, `migracion.test.js`):* se arma a mano una **base v1 con datos** (ids con saltos, las 12 categorías, montos desde 1 hasta 100.000.000.000, notas con tildes, `ñ` y HTML, fechas de varios años) y se abre con `abrirBase()`. Cada movimiento queda **idéntico** (mismos ids, campos y cantidad); todos con `cuentaId` `Efectivo`; existen `Efectivo` y las 12 categorías con sus ids; la base está en versión 2. CA-01, CA-02.

- [ ] **T03. Casos límite de la migración.**
  *Prueba (Vitest):* base v1 **vacía**; base **nueva** sin pasado (queda en v2 con los datos sembrados); abrir dos veces no duplica; un movimiento creado después recibe un id mayor que el máximo anterior; **migración que falla a la mitad** (semilla que lanza error) deja la base en v1 con todos sus movimientos. CA-02, CA-03, CA-04.

- [ ] **T04. Aviso si la base no abre o no migra.**
  El mensaje de `app.js` cubre también una migración fallida. La app sigue mostrando la lista como hasta ahora.
  *Prueba:* manual (`npm run dev`): con datos de prueba en la base v1 de desarrollo, abrir la app y comprobar en la lista que los movimientos son los mismos; mirar en las herramientas del navegador (Application → IndexedDB) la versión 2 y los tres almacenes. CA-01, CA-03.

## Bloque B — Categorías propias

- [ ] **T05. Ids y nombres.**
  `logica/ids.js` y `logica/nombres.js`.
  *Prueba (Vitest):* el id nuevo cumple el formato, empieza por `cta-` o `cat-`, **no depende del nombre**, no choca con los existentes (con una fuente de azar que repite a propósito) y la validación rechaza vacío, 41 caracteres, tildes, espacios, mayúsculas con símbolos y `null`. Nombres: vacío, solo espacios, 31 caracteres, caracteres de control, "Educación" frente a "educacion" (repetido), recorte de espacios. CA-05, CA-11.

- [ ] **T06. Reglas de categorías.**
  `logica/categorias.js`: nombre válido y repetido por tipo, máximo 40 por tipo, tipo válido, y `puedeBorrar` con el número de movimientos y el mensaje del spec.
  *Prueba (Vitest):* crear con nombre repetido en el mismo tipo (se rechaza) y en el otro tipo (se acepta); borrar con 0, 1 y 12 movimientos; no borrar la última de un tipo; el mensaje dice el número y el nombre. CA-11, CA-13, CA-14.

- [ ] **T07. Categorías en la base.**
  `datos/categorias.js`: listar, crear, renombrar y borrar (una sola transacción con los movimientos).
  *Prueba (Vitest + `fake-indexeddb`):* crear y renombrar guardan ids opacos y estables (renombrar **no cambia ningún movimiento**); borrar con movimientos no borra; sin movimientos borra; fallo forzado no cambia nada; las 12 predeterminadas se pueden renombrar y borrar con las mismas reglas. CA-11 a CA-14.

- [ ] **T08. Validar con las categorías de la base.**
  `validarMovimientoConCatalogo` (solo ingreso y gasto por ahora) y `crear`/`actualizar` que leen las categorías de la base. `validarMovimiento` y sus pruebas no cambian.
  *Prueba (Vitest):* una categoría propia vale; una borrada, inexistente o de otro tipo se rechaza; las pruebas de 2a siguen en verde. CA-12, CA-17.

- [ ] **T09. Pestaña Cuentas con la sección Categorías.**
  `ui/cuentas.js` (tercera pestaña) con la gestión de categorías; el formulario y la lista leen categorías de la base y se refrescan al cambiar. Los nombres con `textContent`.
  *Prueba:* manual (`npm run dev`): crear una categoría de gasto y una de ingreso; usarlas en un movimiento; renombrar una y ver el cambio en la lista; intentar borrar una con movimientos (mensaje con el número) y borrar una vacía con confirmación; intentar nombre repetido y vacío; un nombre con `<img src=x onerror=alert(1)>` se ve como texto. CA-11 a CA-14, CA-18.

## Bloque C — Cuentas y saldos

- [ ] **T10. Reglas de cuentas.**
  `logica/cuentas.js`: nombre válido y repetido, saldo inicial (entero ≥ 0, hasta 100.000.000.000, vacío vale 0), máximo 20, y `puedeBorrar` que cuenta uso como origen **y** como destino.
  *Prueba (Vitest):* saldo inicial `-1`, `1.5`, `"10"`, `1e12`, vacío; cuenta usada solo como destino no se borra; nunca queda sin cuentas. CA-05, CA-10.

- [ ] **T11. Saldos.**
  `logica/saldos.js`.
  *Prueba (Vitest):* solo saldo inicial; ingresos y gastos; transferencias de ida y vuelta; el ejemplo del spec (Efectivo 50.000 y Banco 20.000); saldo negativo; montos grandes; "una transferencia no cambia el total". CA-06, CA-07.

- [ ] **T12. Cuentas en la base.**
  `datos/cuentas.js`: listar, crear, actualizar (nombre y saldo inicial) y borrar en una sola transacción. `crear` y `actualizar` de movimientos comprueban que la cuenta exista (cambio aprobado de la prueba "fija la cuenta Efectivo" en `plan.md`).
  *Prueba (Vitest + `fake-indexeddb`):* renombrar y cambiar el saldo inicial no cambian ningún movimiento; borrar con movimientos no borra (también solo como origen o solo como destino; esas fichas se insertan directo en la base de prueba); movimiento con cuenta inexistente se rechaza; fallo forzado no cambia nada. CA-05, CA-09, CA-10.

- [ ] **T13. Cuentas y saldos en pantalla.**
  Sección de cuentas en la pestaña Cuentas (saldo de cada una y total; crear, editar, borrar); selector **Cuenta** en el formulario (la del último movimiento guardado mientras la app siga abierta); la lista muestra la cuenta.
  *Prueba:* manual: crear "Banco" con saldo 50.000; un gasto en Banco baja su saldo; renombrar no cambia nada; borrar con movimientos da el mensaje con el número; sin movimientos borra tras confirmar; el total cuadra con la suma; el teclado es numérico y no hay zoom (computadora en vista móvil). CA-05, CA-06, CA-09, CA-10, CA-25.

## Bloque D — Transferencias

- [ ] **T14. Validar transferencias.**
  `validarMovimientoConCatalogo` con el tipo `transferencia`.
  *Prueba (Vitest):* válida entre dos cuentas; misma cuenta (mensaje "Elige dos cuentas distintas."); destino vacío o inexistente; origen inexistente; con categoría; monto `0`, `-5`, `1.5`, `"15000"` vía formulario sí / vía respaldo no; nota de 201 caracteres. CA-07, CA-08.

- [ ] **T15. Guardar y editar transferencias.**
  `crear` y `actualizar` aceptan transferencias; cambiar el tipo al editar descarta los campos que ya no aplican.
  *Prueba (Vitest + `fake-indexeddb`):* crear, leer y editar una transferencia; pasar un gasto a transferencia y al revés; los saldos antes y después cuadran; el total no cambia; una cuenta usada solo en transferencias no se puede borrar. CA-07, CA-10, CA-17.

- [ ] **T16. Transferencias en pantalla.**
  Tercer botón de tipo, **Origen** y **Destino**, categoría oculta, aviso con una sola cuenta; en la lista «origen → destino», palabra "transferencia", sin signo y en gris; editar una transferencia abre el modo Transferencia.
  *Prueba:* manual: transferir 20.000 de Efectivo a Banco y ver ambos saldos y que el total no cambia; origen igual a destino da el mensaje; con una sola cuenta aparece el aviso; editar una transferencia y convertirla en gasto y al revés; borrar. CA-07, CA-08, CA-15 a CA-17.

## Bloque E — Respaldo versión 2

- [ ] **T17. Armar y revisar el respaldo versión 2.**
  `crearRespaldoV2` y `leerRespaldoV2`.
  *Prueba (Vitest):* el respaldo trae `app`, `version` 2, `exportado`, `cuentas`, `categorias` y `movimientos` con todos sus campos; se rechazan con mensaje: movimiento con cuenta o categoría que **no existe en el mismo archivo** (también destino de transferencia), `cuentas` vacía, sin categorías de gasto o sin categorías de ingreso, ids de cuenta o categoría repetidos, nombres repetidos, saldo inicial negativo, decimal o texto, transferencia entre la misma cuenta, categoría de otro tipo, campos de más o de menos, `version` `"2"`, y un archivo con movimientos buenos y uno malo. CA-19, CA-21.

- [ ] **T18. Leer cualquier versión y migrar la 1.**
  `leerRespaldoDeArchivo` y `migrarV1aV2`.
  *Prueba (Vitest):* un respaldo v1 creado con `crearRespaldo` de 2a se lee y queda con `Efectivo`, las 12 categorías y los mismos movimientos y ids; uno v1 inválido sigue rechazándose; `version` 3 da "versión más nueva"; la versión 2 pasa por su propio revisor; `version` ausente o de otro tipo se rechaza. CA-20, CA-21.

- [ ] **T19. Reemplazar todo el respaldo.**
  `reemplazarRespaldo` en `datos/movimientos.js` (una transacción sobre los tres almacenes).
  *Prueba (Vitest + `fake-indexeddb`):* reemplaza movimientos, cuentas y categorías con sus ids; archivo inválido no cambia nada; **fallo forzado a la mitad** deja todo lo anterior; ida y vuelta (exportar, cambiar, importar) deja lo mismo; crear después de importar no pisa ids; importar v1 sobre una base con cuentas y categorías propias las reemplaza. CA-19, CA-20, CA-22.

- [ ] **T20. Exportar e importar en pantalla.**
  `ui/respaldo.js`: exporta v2; importa v1 y v2; la confirmación muestra los dos números y avisa que también se reemplazan cuentas y categorías (y, si el archivo es v1, que las propias se pierden); si había una edición abierta, se descarta; se refrescan lista, cuentas y categorías.
  *Prueba:* manual con los archivos de `validacion.md` (v2 válido, v1 de 2a, y los inválidos de la sección 2) y los seis de 2a, que deben seguir dando su mensaje. CA-19 a CA-21.

## Bloque F — iPhone y cierre

- [ ] **T21. Publicar y probar en el iPhone.**
  **Antes de publicar: exportar el respaldo real del iPhone y guardarlo** (queda en versión 1; se podrá importar). Con tu orden, push a `main`; la base real migra al abrir la app publicada.
  *Prueba:* manual del usuario en Safari: migración sin perder movimientos (misma cantidad y total antes y después); crear cuenta, categoría y transferencia; exportar (v2) e importar ese archivo; importar el respaldo v1 guardado; **y la deuda de 2a**: archivos inválidos de importación, Cancelar, nota con HTML, edición abierta, aviso de "sin cifrar" y abrir el archivo exportado. En computadora, consola sin errores nuevos de CSP. CA-23 a CA-25.

- [ ] **T22. Cierre.**
  1. `npm test`, `npm run build` y `npm audit`.
  2. Revisar que `netlify.toml` y `package.json` no hayan cambiado y que no haya `innerHTML`, `eval` ni `toISOString` en `src/`.
  3. Completar `validacion.md` con resultados reales.
  4. Proponer qué código de 2a quedó sin uso (con tu aprobación para quitarlo).
  5. Actualizar `roadmap.md` (2b → ✅) y commit.
  *Prueba:* ningún resultado queda sin decir "Pasó", "Falló" (con detalle) o "No probado". CA-24, CA-26.
