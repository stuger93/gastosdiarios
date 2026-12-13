# Tech — App de finanzas personales

## Stack
| Pieza | Elección | Por qué |
|---|---|---|
| Interfaz | HTML, CSS y JavaScript (módulos) | Menos piezas y se aprende la base |
| Compilación | Vite | Servidor local y build sencillo |
| Datos | IndexedDB con la librería `idb` | Funciona sin servidor |
| PWA (sprint 3) | `vite-plugin-pwa` | Genera manifest y service worker |
| Pruebas | Vitest | Verificar dinero, fechas, validaciones e importación |
| Publicación | Netlify conectado a GitHub | Cada push a `main` publica |

Sin backend, sin framework de interfaz y sin librerías extra sin aprobarlo antes.

## Estructura
```
CLAUDE.md
.claude/skills/flujo-sdd/SKILL.md
Spec/
  Constitucion/   mision.md, tech.md, roadmap.md, historia-usuario.md
  Fichero/        tarea_001/, tarea_002a/, tarea_002b/, tarea_002c/, tarea_003/, tarea_004/
src/
  datos/          acceso a IndexedDB
  logica/         cálculos puros (con pruebas)
  ui/             pantallas y componentes
  main.js
public/           íconos
netlify.toml
```

## Modelo de datos
- **movimiento:** id, tipo (`ingreso` | `gasto` | `transferencia`), monto, fecha (`AAAA-MM-DD`), categoriaId, cuentaId, cuentaDestinoId, nota
- **cuenta:** id, nombre, saldoInicial
- **categoria:** id, nombre, tipo
- **presupuesto:** id, categoriaId, mes (`AAAA-MM`), limite
- **recurrente:** id, tipo, monto, categoriaId, cuentaId, diaDelMes, ultimoMesRegistrado

En el sprint 1 `cuentaId` ya existe y vale "Efectivo". Una transferencia no lleva categoría.

## Reglas técnicas
1. El dinero son enteros en pesos. El formato (`Intl.NumberFormat('es-CO')`) solo se aplica al mostrar.
2. Las fechas usan la hora local; no usar `toISOString()` para obtener el día.
3. La interfaz no accede a IndexedDB directamente: pasa por `src/datos`.
4. Los saldos se calculan a partir de los movimientos, no se guardan.
5. Todo cambio de esquema sube la versión de la base y migra sin borrar datos.
6. Texto del usuario o importado se pinta con `textContent`. Nunca `innerHTML` ni `eval` con esos datos.
7. Campos con letra de 16 px o más; `inputmode="numeric"` en montos.
8. Ninguna clave secreta en el repo. Sin scripts externos ni analítica.

## Pruebas
- Vitest cubre dinero, fechas, validaciones e importación, siempre con casos inválidos (vacío, cero, negativo, decimales, JSON malformado).
- No se borra ni se debilita una prueba para que pase. Si una prueba está mal, se explica y se pide aprobación antes de cambiarla.
- Ninguna tarea se da por terminada si `npm test` o `npm run build` fallan.
- Cada criterio de aceptación tiene una forma de verificarse en `validacion.md`.

## Seguridad
- Todo dato de formularios y del JSON importado se valida (tipos, rangos, campos esperados) antes de guardarlo. Un archivo inválido no toca los datos existentes.
- CSV: las celdas de **texto** (nota, categoría, cuenta) que empiecen por `=`, `+`, `-` o `@` se neutralizan (por ejemplo, con un apóstrofo delante). Los montos son enteros positivos y no se tocan; el tipo va en otra columna.
- Pocas dependencias; las nuevas requieren aprobación previa.
- `npm audit` al cerrar cada sprint:
  - Un hallazgo **alto o crítico bloquea el cierre**.
  - Excepción: si no hay arreglo disponible o no afecta la app publicada, se explica el riesgo al usuario, se espera su aprobación y se registra en `validacion.md`.
  - Los hallazgos menores se registran en `validacion.md`.

## Netlify
- Comando: `npm run build`
- Carpeta publicada: `dist`
- `netlify.toml` se crea en el sprint 1 y ya define las cabeceras de seguridad: `Content-Security-Policy`, `X-Content-Type-Options: nosniff`, `Referrer-Policy`, `X-Frame-Options` (o `frame-ancestors`) y `Permissions-Policy`.
- La CSP no usa `unsafe-inline` ni `unsafe-eval`. En el sprint 3 se ajusta para permitir el service worker y el manifest; si `vite-plugin-pwa` obliga a algo en línea, se verifica y se pide aprobación en vez de abrir la CSP.