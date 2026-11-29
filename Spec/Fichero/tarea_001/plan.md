# Plan — Sprint 1: Registrar movimientos

Estado: **aprobado** junto con las decisiones de `spec.md`.

## Idea general
Imagina una libreta con tres partes: **la cabina de control** (`src/logica`), que revisa que cada apunte sea correcto antes de escribirlo; **el archivo** (`src/datos`), único lugar que abre el cajón de IndexedDB; y **la mesa de trabajo** (`src/ui`), lo que el usuario toca. La mesa nunca abre el cajón directamente: le pide al archivo, y antes de guardar pasa por la cabina.

Todo en HTML, CSS y JavaScript con módulos. Sin framework.

## Dependencias
| Paquete | Tipo | Estado |
|---|---|---|
| `vite` | desarrollo | Aprobado en `tech.md` |
| `vitest` | desarrollo | Aprobado en `tech.md` |
| `idb` | producción | Aprobado en `tech.md` |
| `fake-indexeddb` | desarrollo | Aprobado (decisión 2 del spec) |

No se agrega nada más.

## Archivos afectados (todos nuevos)
```
package.json, package-lock.json, .gitignore
vite.config.js            (config de Vite y Vitest)
index.html
netlify.toml
public/                   (vacío o con favicon simple; íconos PWA son del sprint 3)
src/
  main.js                 arranque: conecta UI con datos
  logica/
    dinero.js             validar monto, formatear COP
    fechas.js             hoy en hora local, validar fecha
    categorias.js         lista fija por tipo y validación
    movimiento.js         validar un movimiento completo
    orden.js              ordenar del más reciente al más antiguo
    *.test.js             una prueba por módulo
  datos/
    db.js                 abrir base (idb), versión 1
    movimientos.js        crear, listar, obtener, actualizar, borrar
    movimientos.test.js   solo si se aprueba fake-indexeddb
  ui/
    formulario.js         formulario crear/editar
    lista.js              lista y acciones por fila
    estilos.css
```
`Spec/Constitucion/roadmap.md` se actualiza solo al cierre.

## Decisiones técnicas
1. **Base de datos:** nombre `finanzas`, versión 1, almacén `movimientos` con `id` autoincremental e índice por `fecha`. El `id` creciente sirve de desempate al ordenar (el último registrado primero en una misma fecha). Al subir de versión en el sprint 2 se migra sin borrar datos (regla 5).
2. **Dinero:** `validarMonto(texto)` acepta solo `^[0-9]+$`, convierte con `Number`, exige entero seguro mayor que 0 y ≤ 100.000.000.000. Devuelve `{ ok, valor | error }`; el error para caracteres no numéricos dice que el monto se escribe sin puntos ni comas. `formatearCOP(n)` usa `Intl.NumberFormat('es-CO', { style: 'currency', currency: 'COP', maximumFractionDigits: 0 })` y solo se llama al mostrar.
3. **Fechas:** `hoyLocal()` arma `AAAA-MM-DD` con `getFullYear/getMonth/getDate` (nunca `toISOString()`). `validarFecha()` comprueba el formato y reconstruye la fecha para rechazar días inexistentes. Se acepta recibir la "fecha actual" como parámetro para poder probar cerca de medianoche.
4. **Validación central:** `validarMovimiento(entrada)` revisa tipo, monto, fecha, categoría (existe y coincide con el tipo) y nota (recorte y 200 caracteres). Devuelve `{ ok, errores: {campo: mensaje}, movimiento }`, y `cuentaId: "Efectivo"` lo pone esta función, no el formulario. `src/datos` también la invoca antes de escribir, como segunda barrera, para que ninguna ruta guarde datos sin validar.
5. **Orden:** `ordenarRecientes()` ordena por fecha descendente y luego por `id` descendente. Es función pura, con pruebas.
6. **UI sin `innerHTML`:** se construyen los nodos con `createElement` y se asigna texto con `textContent`. Los estados (vacío, error, editando) se alternan con clases CSS.
7. **CSP y estilos:** como la CSP no permite `unsafe-inline`, no hay `<script>` ni `<style>` en línea ni atributos `style="..."`; todo va en archivos y clases. Se verifica en `dist/index.html` después del build.
8. **Formulario móvil:** `inputmode="numeric"` y `autocomplete="off"` en monto, `font-size: 16px` o más en todos los campos, botones de al menos 44 px de alto, diseño de una columna pensado para el pulgar. Tipo con dos botones grandes (Gasto / Ingreso).
9. **Editar:** reutiliza el mismo formulario con un modo "editando" (id en memoria), botón Guardar y botón Cancelar.
10. **Borrar:** `confirm()` nativo (aprobado). Solo se llama a `borrar(id)` si el usuario acepta.
11. **Errores de IndexedDB:** si abrir la base falla (por ejemplo, navegación privada restrictiva), la UI muestra un aviso claro en lugar de fallar en silencio.

## `netlify.toml`
- `[build]`: `command = "npm run build"`, `publish = "dist"`.
- `[[headers]]` para `/*` con:
  - `Content-Security-Policy`: `default-src 'self'; script-src 'self'; style-src 'self'; img-src 'self' data:; connect-src 'self'; object-src 'none'; base-uri 'self'; form-action 'self'; frame-ancestors 'none'` (sin `unsafe-inline` ni `unsafe-eval`).
  - `X-Content-Type-Options: nosniff`
  - `Referrer-Policy: no-referrer`
  - `X-Frame-Options: DENY`
  - `Permissions-Policy` con cámara, micrófono, geolocalización y similares desactivados.
- Se crea temprano (tarea 2) para que todo lo que se construya después ya corra bajo esas reglas. Como `vite preview` no lee `netlify.toml`, la CSP se comprueba de verdad en Netlify (o con el CLI de Netlify si decides usarlo).

## Estrategia de pruebas
- **Vitest** para `src/logica/` (dinero, fechas, categorías, movimiento, orden), siempre con casos inválidos: vacío, `0`, `-5`, `1.5`, `1,5`, `abc`, `1e3`, `15.000`, monto gigante, fecha `2026-02-30`, `2026-13-01`, `26-1-1`, categoría de otro tipo, nota de 201 caracteres, tipo `transferencia`.
- **Vitest** para `src/datos/` con `fake-indexeddb`.
- **Manual** para la UI, la persistencia al cerrar y reabrir, el sitio publicado y Safari en iPhone (no hay pruebas automáticas de interfaz porque exigirían librerías nuevas).

## Riesgos y mitigación
| Riesgo | Mitigación |
|---|---|
| Fecha corrida por zona horaria (`toISOString` cambia el día de noche en Colombia) | Regla 2; pruebas con fecha inyectada cerca de medianoche; revisión de que no aparezca `toISOString` en `src/`. |
| Aceptar un monto mal interpretado (`1.500` leído como 1,5) | Solo dígitos; rechazar cualquier otro carácter con mensaje claro. |
| Texto de la nota ejecutado como HTML | `textContent` siempre; prueba manual con `<img src=x onerror=alert(1)>`. |
| La CSP bloquea algo del build de Vite | Revisar `dist/index.html` y la consola en Netlify; si hace falta algo en línea, se pide aprobación, no se abre la CSP. |
| IndexedDB en Safari borra datos de sitios no usados por mucho tiempo (limpieza de almacenamiento web de Safari) | Fuera del alcance de este sprint: el respaldo JSON llega en el sprint 2. Se deja anotado en `validacion.md` como riesgo conocido. |
| Doble toque en Guardar crea duplicados | Se deshabilita el botón mientras se guarda. |
| Deriva del esquema al llegar el sprint 2 | `cuentaId` ya existe como `"Efectivo"` y la base nace en versión 1 para migrarla después. |

## Orden de trabajo
Primero el cimiento (proyecto, cabeceras), luego la lógica pura con pruebas, luego los datos, luego la interfaz pantalla por pantalla, y al final publicación y cierre. El detalle paso a paso está en `tasks.md`.
