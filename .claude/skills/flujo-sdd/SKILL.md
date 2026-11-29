---
name: flujo-sdd
description: Flujo de trabajo SDD de este proyecto. Usar al planear, implementar o cerrar un sprint o tarea de Spec/Fichero.
---

# Flujo SDD

## Antes de programar
1. Lee `CLAUDE.md`, `Spec/Constitucion/` y la carpeta de la tarea actual.
2. Si faltan `spec.md`, `plan.md`, `tasks.md` o `validacion.md`, redáctalos y espera aprobación.
3. Si algo es ambiguo o contradice la constitución, pregunta. No inventes alcance.

## Orden de los documentos
1. `spec.md`: qué se construye y criterios de aceptación (sin código).
2. `plan.md`: cómo se construye, archivos afectados y riesgos.
3. `tasks.md`: pasos pequeños con casillas.
4. `validacion.md`: una forma de verificar cada criterio de aceptación (prueba automática o paso manual).

## Al implementar
- Una tarea de `tasks.md` a la vez; márcala solo cuando funcione y `npm test` y `npm run build` pasen.
- Nunca borres ni debilites una prueba para que pase.
- Usa modo Plan en cambios grandes o riesgosos.
- Explica en lenguaje sencillo, con analogías, qué cambiaste y por qué.
- Respeta las reglas de `tech.md`.

## Al cerrar el sprint
1. Ejecuta `npm test`, `npm run build` y `npm audit`.
2. Un hallazgo alto o crítico de `npm audit` bloquea el cierre. Excepción: si no hay arreglo disponible o no afecta la app publicada, explica el riesgo al usuario, espera su aprobación y regístralo en `validacion.md`. Los hallazgos menores también se registran.
3. Revisa que `netlify.toml` conserve las cabeceras de seguridad y la CSP.
4. Completa `validacion.md` con resultados reales; lo no probado queda marcado como no probado.
5. Pide al usuario probar en Safari del iPhone.
6. Actualiza `roadmap.md`.
7. Haz commit con mensaje descriptivo.