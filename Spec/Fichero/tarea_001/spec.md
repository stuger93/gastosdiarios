# Spec — Sprint 1: Registrar movimientos (HU-01 y HU-02)

Estado: **aprobado** (decisiones de las preguntas 1 a 5 registradas al final).

## Objetivo
Que el usuario pueda registrar ingresos y gastos en segundos desde el iPhone, verlos, corregirlos y borrarlos, con los datos guardados en el dispositivo y la app publicada en Netlify.

## Alcance
**Entra:**
- Registrar un movimiento de tipo `ingreso` o `gasto` (HU-01).
- Ver la lista, editar y borrar con confirmación (HU-02).
- Guardado en IndexedDB (sin servidor, sin login).
- Publicación en Netlify con cabeceras de seguridad y CSP desde este sprint.

**No entra (queda para otros sprints o fuera de alcance):**
- Cuentas reales, saldos y transferencias (sprint 2). En este sprint `cuentaId` vale siempre `"Efectivo"` y no se muestra ni se elige.
- Resumen mensual, búsqueda y filtros (sprint 2).
- Crear o editar categorías (sprint 2).
- Exportar/importar JSON (sprint 2), CSV, instalación como PWA, modo sin internet (sprint 3).
- Presupuestos y recurrentes (sprint 4).

## Modelo de datos usado en este sprint
Movimiento (según `tech.md`):

| Campo | Valor en el sprint 1 |
|---|---|
| id | Número automático, único |
| tipo | `ingreso` o `gasto` (nunca `transferencia`) |
| monto | Entero positivo en pesos |
| fecha | Texto `AAAA-MM-DD`, hora local |
| categoriaId | Una de la lista fija de categorías (ver decisiones aprobadas) |
| cuentaId | Siempre `"Efectivo"` |
| cuentaDestinoId | No se usa (vacío) |
| nota | Texto opcional |

## Comportamiento

### HU-01 — Registrar un movimiento
1. El usuario abre la app y ve el formulario de nuevo movimiento junto a la lista.
2. El formulario pide: **tipo** (ingreso/gasto), **monto**, **fecha** (hoy por defecto, según la hora local del teléfono), **categoría**. La **nota** es opcional.
3. Las categorías ofrecidas dependen del tipo elegido.
4. Al guardar, si todo es válido: se guarda en IndexedDB, aparece en la lista y el formulario vuelve a su estado inicial (fecha de hoy, monto vacío).
5. Si algo no es válido: no se guarda nada y se muestra un mensaje claro junto al campo con el problema.

### HU-02 — Ver, editar y borrar
1. La lista muestra todos los movimientos, **del más reciente al más antiguo** por fecha; si dos tienen la misma fecha, el registrado después aparece primero.
2. Cada fila muestra fecha, categoría, nota (si hay) y monto con formato `es-CO` (por ejemplo `$ 15.000`), diferenciando ingreso de gasto sin depender solo del color (signo o texto).
3. **Editar:** tocar un movimiento carga sus datos en el formulario; al guardar se aplican las mismas validaciones que al crear y la lista se actualiza. Se puede cancelar la edición sin cambiar nada.
4. **Borrar:** al pedir borrar, la app pregunta si está seguro. Si el usuario cancela, no pasa nada; si confirma, el movimiento desaparece de la lista y de la base.
5. Sin movimientos, la lista muestra un mensaje de estado vacío.

## Reglas de validación (todas se comprueban antes de guardar, también al editar)
- **Monto:** obligatorio; solo dígitos (entero); mayor que cero; no más de 100.000.000.000. Se rechazan: vacío, `0`, negativos, decimales (`.` o `,`), letras, espacios solos y signos. El mensaje para puntos, comas u otros caracteres explica que el monto se escribe sin puntos ni comas.
- **Tipo:** solo `ingreso` o `gasto`.
- **Fecha:** obligatoria; formato `AAAA-MM-DD`; debe ser una fecha real del calendario (no `2026-02-30`) y con año entre 1900 y 2100.
- **Categoría:** obligatoria; debe existir en la lista fija y corresponder al tipo elegido.
- **Nota:** opcional; se recorta (espacios al inicio/fin); máximo 200 caracteres.
- Todo texto del usuario se muestra como texto plano, nunca como HTML.

## Criterios de aceptación
Tomados de `historia-usuario.md` y desglosados para poder verificarlos uno a uno.

**HU-01**
- **CA-01** El formulario pide tipo, monto, fecha (hoy por defecto) y categoría; la nota es opcional.
- **CA-02** No se guarda un monto vacío.
- **CA-03** No se guarda un monto en cero.
- **CA-04** No se guarda un monto negativo.
- **CA-05** No se guarda un monto con decimales.
- **CA-06** El movimiento sigue ahí al cerrar y volver a abrir la app.

**HU-02**
- **CA-07** La lista muestra primero lo más reciente.
- **CA-08** Se puede editar un movimiento y el cambio queda guardado.
- **CA-09** Antes de borrar se pide confirmación; cancelar no borra, confirmar sí.
- **CA-10** La app está publicada en Netlify y abre en el iPhone.

**Transversales del sprint** (de `CLAUDE.md` y `tech.md`)
- **CA-11** La fecha por defecto y el orden usan la hora local (sin `toISOString()` para el día).
- **CA-12** Campos de 16 px o más y teclado numérico en el monto.
- **CA-13** Texto escrito por el usuario (nota) no se interpreta como HTML.
- **CA-14** Un dato inválido en edición tampoco se guarda y el movimiento original queda intacto.
- **CA-15** `netlify.toml` incluye CSP (sin `unsafe-inline` ni `unsafe-eval`), `X-Content-Type-Options`, `Referrer-Policy`, `X-Frame-Options` o `frame-ancestors`, y `Permissions-Policy`; las cabeceras llegan en el sitio publicado.
- **CA-16** `npm test` y `npm run build` pasan; `npm audit` sin hallazgos altos o críticos (o con excepción aprobada y registrada).

## Decisiones aprobadas
1. **Categorías:** lista fija en el código.
   - Gasto: Comida, Mercado, Transporte, Vivienda, Servicios, Salud, Educación, Ocio, Ropa, Otros gastos.
   - Ingreso: Salario, Otros ingresos.
   En el sprint 2 pasan a la tabla `categoria` con migración.
2. **`fake-indexeddb`:** aprobado como dependencia de desarrollo para probar `src/datos` con Vitest.
3. **Monto solo con dígitos:** se rechazan `15.000`, `1,5` y cualquier otro carácter. El mensaje de error debe explicar que **el monto se escribe sin puntos ni comas** (por ejemplo: "Escribe el monto solo con números, sin puntos ni comas. Ejemplo: 15000"). Mensajes distintos para vacío, cero y fuera de rango.
4. **Fechas futuras:** permitidas.
5. **Borrado:** diálogo nativo `confirm()`.
6. **Repositorio:** ya existe en local (rama `main`, commit 5535914), pero **sin remoto**. Para publicar (CA-10) falta crear el repo en GitHub, añadirlo como `origin` y conectarlo a Netlify; no se hace push sin tu orden.
