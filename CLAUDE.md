# App de finanzas personales

PWA de un solo usuario para registrar ingresos y gastos desde el iPhone. Sin login, sin backend; los datos viven en el dispositivo (IndexedDB). Moneda: COP sin decimales.

## Fuente de verdad (leer antes de trabajar)
- `Spec/Constitucion/mision.md`: para qué existe la app y qué no es.
- `Spec/Constitucion/historia-usuario.md`: historias y criterios de aceptación por sprint.
- `Spec/Constitucion/tech.md`: stack, estructura, modelo de datos y reglas técnicas.
- `Spec/Constitucion/roadmap.md`: estado de los 4 sprints.
- `Spec/Fichero/tarea_00N/`: spec, plan, tasks y validación del sprint en curso.

Si algo contradice la constitución o es ambiguo, pregunta; no inventes alcance.

## Flujo
Seguir el skill `flujo-sdd` (`.claude/skills/flujo-sdd/SKILL.md`):
spec.md → plan.md → tasks.md → validacion.md; esperar aprobación antes de programar; una tarea a la vez; modo Plan en cambios grandes.

## Comandos
- `npm run dev`: servidor local (Vite)
- `npm test`: Vitest
- `npm run build`: genera `dist/` (lo publica Netlify)

## Reglas que no se rompen (resumen de tech.md)
- Dinero en enteros (pesos); formato `es-CO` solo al mostrar.
- Fechas en hora local; nunca `toISOString()` para el día.
- La UI no toca IndexedDB: pasa por `src/datos`.
- Saldos calculados, no guardados.
- Cambio de esquema = subir versión de la base y migrar sin borrar datos.
- Inputs ≥ 16 px; `inputmode="numeric"` en montos.
- Sin secretos en el repo. Sin librerías ni framework nuevos sin aprobación.
- Texto del usuario o importado con `textContent`. Nunca `innerHTML` ni `eval` con esos datos.
- Validar todo dato de formularios y del JSON importado antes de guardarlo.
- CSV: neutralizar celdas de texto que empiecen por `=`, `+`, `-` o `@`. `netlify.toml` con cabeceras de seguridad y CSP desde el sprint 1. Sin scripts externos ni analítica.

## Estilo de trabajo
- Responder en español, en lenguaje sencillo y con analogías al explicar qué cambió y por qué.
- Cálculos de dinero en `src/logica/` con pruebas. Vitest también para fechas, validaciones e importación, con casos inválidos.
- Nunca marcar una tarea como terminada si `npm test` o `npm run build` fallan, ni borrar o debilitar pruebas para que pasen.
- Cada criterio de aceptación tiene su forma de verificarse en `validacion.md`.
- Al cerrar un sprint: `npm test`, `npm run build`, `npm audit` (alto/crítico bloquea; excepciones solo con tu aprobación y registradas), completar `validacion.md` con resultados reales (lo no probado se marca así), pedir prueba en Safari iPhone, actualizar `roadmap.md`, commit descriptivo.
- Fuera de alcance: deudas, metas de ahorro, gráficas avanzadas, voz, fotos de recibos, extractos, sincronización, login.
