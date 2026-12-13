# Roadmap

Leyenda: ⬜ pendiente · 🟦 en curso · ✅ cerrado (con validación real)

| Sprint | Tema | HU | Carpeta | Estado |
|---|---|---|---|---|
| 1 | Registrar movimientos | HU-01, HU-02 | Spec/Fichero/tarea_001 | ✅ |
| 2 | Cuentas, resumen y respaldo | HU-03, HU-04, HU-05 | Spec/Fichero/tarea_002 | ⬜ |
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

## Sprint 2 — Cuentas, resumen y respaldo
Meta: saber cuánto hay en cada cuenta y en qué se gasta.
- Migración de esquema (sube versión, movimientos previos → "Efectivo").
- Cuentas con saldo inicial; transferencias (no cuentan como ingreso/gasto); saldos calculados.
- Resumen mensual, cambio de mes, búsqueda por nota, filtros por categoría/cuenta, CRUD de categorías.
- Categorías propias: poder crear categorías nuevas además de las predeterminadas (las predeterminadas conservan sus ids).
- Navegación por pestañas (Registrar, Movimientos, Resumen) en vez de todo en una sola pantalla.
- Exportar/importar JSON con confirmación y validación sin dañar datos existentes; pruebas con JSON malformado y datos inválidos.
Riesgo: migración sin perder datos; importación inválida.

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
