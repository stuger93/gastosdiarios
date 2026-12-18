# Roadmap

Leyenda: ⬜ pendiente · 🟦 en curso · ✅ cerrado (con validación real)

| Sprint | Tema | HU | Carpeta | Estado |
|---|---|---|---|---|
| 1 | Registrar movimientos | HU-01, HU-02 | Spec/Fichero/tarea_001 | ✅ |
| 2a | Pestañas y respaldo | HU-05 | Spec/Fichero/tarea_002a | ✅ |
| 2b | Categorías propias, cuentas y transferencias | HU-03, HU-04 (categorías) | Spec/Fichero/tarea_002b | ⬜ |
| 2c | Resumen y filtros | HU-04 (resumen) | Spec/Fichero/tarea_002c | ⬜ |
| 3 | App instalable en iPhone | HU-06, HU-07 | Spec/Fichero/tarea_003 | ⬜ |
| 4 | Presupuestos y recurrentes | HU-08, HU-09 | Spec/Fichero/tarea_004 | ⬜ |

## Sprint 1 — Registrar movimientos
Meta: capturar y corregir ingresos/gastos, guardados en el dispositivo y publicados.
- Proyecto Vite + Vitest, `src/datos` (IndexedDB con `idb`), `src/logica` (validación de monto).
- Formulario y lista (recientes primero), editar, borrar con confirmación.
- `cuentaId` ya presente con valor "Efectivo".
- Despliegue en Netlify con `netlify.toml`, que desde ya incluye las cabeceras de seguridad y la CSP (ver `tech.md`), y prueba en iPhone.
Riesgo: fechas en hora local (regla 2).
Cierre: 2026-12-12 (ver `Spec/Fichero/tarea_001/validacion.md`). Limitación conocida: el doble toque aún agranda la pantalla en Safari del iPhone; el zoom con dos dedos se deja por accesibilidad. CA-15 confirmado por el usuario en la pestaña Red el 2026-12-12.

## Sprint 2a — Pestañas y respaldo
Meta: tener una copia de los datos antes de cambiar la base.
- Navegación por pestañas (Registrar, Movimientos) en vez de todo en una sola pantalla.
- Exportar/importar JSON (`respaldo-AAAA-MM-DD.json`) con confirmación antes de reemplazar y validación sin dañar datos existentes; pruebas con JSON malformado y datos inválidos.
- Sin cambio de esquema: la base sigue en la versión 1.
Riesgo: importación inválida.
Cierre: 2026-12-17 (ver `Spec/Fichero/tarea_002a/validacion.md`). Deuda menor: en iPhone no se probaron los archivos M1 a M6, Cancelar, la nota con HTML, la edición abierta ni el aviso de sin cifrar; pasaron en computador y por pruebas automáticas.

## Sprint 2b — Categorías propias, cuentas y transferencias
Meta: saber cuánto hay en cada cuenta.
- Una sola migración de esquema (sube versión, movimientos previos → "Efectivo"), con una prueba que parte de datos de la versión 1.
- Categorías: crear, editar y borrar; solo se borran las que no tengan movimientos (si tienen, mensaje claro). Las predeterminadas conservan sus ids.
- Cuentas con saldo inicial; transferencias (no cuentan como ingreso/gasto); saldos calculados.
- El respaldo JSON incluye cuentas y categorías y sigue importando los archivos creados en 2a.
Riesgo: migración sin perder datos.

## Sprint 2c — Resumen y filtros
Meta: saber en qué se gasta.
- Pestaña Resumen: resumen mensual y total por categoría.
- Cambio de mes, búsqueda por nota, filtros por categoría y cuenta.
Riesgo: cambios de mes y transferencias contadas como gasto.

## Sprint 3 — App instalable en iPhone
Meta: usarla como app nativa y sin internet.
- `vite-plugin-pwa`: manifest, íconos, service worker, pantalla completa.
- Modo avión tras la primera carga; sin zoom al escribir; safe areas (notch/barra inferior).
- Exportar CSV (separadores y tildes correctas, p. ej. BOM UTF-8) con celdas de texto neutralizadas (`=`, `+`, `-`, `@`) y pruebas.
- Ajustar la CSP del sprint 1 para el service worker y el manifest, sin abrirla.
Riesgo: caché del service worker y actualizaciones en Safari.
Riesgo: la CSP (sin `unsafe-inline` ni `unsafe-eval`) puede chocar con lo que `vite-plugin-pwa` inyecta en línea (registro del service worker). Verificarlo en `dist/` y en Netlify; si hace falta algo en línea, pedir aprobación en vez de abrir la CSP.

## Sprint 4 — Presupuestos y recurrentes
Meta: anticiparse al gasto y automatizar lo fijo.
- Migración: `presupuesto` y `recurrente`.
- Presupuesto por categoría y mes: gastado, disponible, %; avisos al 80 % y al superar 100 %.
- Recurrentes: pendientes cada mes, confirmación con un toque, sin duplicar en el mismo mes (`ultimoMesRegistrado`).
Riesgo: duplicados y cambios de mes.

## Cierre de cada sprint
`npm test` + `npm run build` + `npm audit` → revisar cabeceras y CSP en `netlify.toml` → completar `validacion.md` → prueba en Safari iPhone → actualizar este archivo → commit.
Un hallazgo alto o crítico de `npm audit` bloquea el cierre, salvo excepción aprobada y registrada (ver `tech.md`).
