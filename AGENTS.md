# AGENTS.md — Mapa del proyecto

Guía rápida para no perder contexto. Mantener consistencia con los docs existentes.

## Objetivo
- Empleo Tracker + (Chile + remoto/LATAM): vacantes TI/adyacente/no TI, con evidencia.
- Prioridad: O'Higgins/Chimbarongo–Rancagua–Curicó y soporte TI/junior (según perfil). También inclusión/no TI.
- No auto-postular, no contactar, no enviar mensajes.

## Reglas críticas
- Confirmar antes de cambios de datos/código/commit/push.
- No inventar datos: usar `No verificado`.
- No PII/secrets en repo.
- No bypass de login/captcha/anti-bot/TOS.
- Cierres con evidencia (o override explícito). No borrar historial; vacante cerrada = Ranking E, % 0.
- Duplicados entre fuentes: vincular, no borrar.
- Si ocurre un error/regresión: registrar causa y prevención en `docs/REGISTRO-ERRORES.md`.

## Fuente de verdad (datos)
- `data/jobs.json` (+ `data/jobs.js`): vacantes.
- `data/companies.json` (+ `data/companies.js`): empresas.
- `data/contacts.json` (+ `data/contacts.js`): contactos.
- `data/sources.json` (+ `data/sources.js`): fuentes.
- `data/candidates.json` / `data/candidate-metadata.json`: candidatos.
- `data/status.json`: estado/resumen.
- `data/search-profile.json`: perfil de búsqueda diaria.

## Código / UI
- `index.html`, `app.js`, `styles.css`: app estática.
- `scripts/build-data.mjs`: regenera `*.js` y cache bust.
- `scripts/validate-data.mjs`: valida datos.
- `tests/project.test.mjs`: tests.

## Comandos
- `npm run build`
- `npm test`
- `npm run scan` (según script)
- `node scripts/daily-job-search.mjs` (reporte diario, sin postular)

## Automatización (segura)
- `.github/workflows/daily-search.yml`: búsqueda programada (3 veces al día, UTC) + manual en GitHub Actions, artifact `reports/daily/`, sin commit/push automático ni postulación.
- Guardrail: no omitir empleos en reportes; no loops de mejora infinita.

## Evidencia / reportes
- `reports/tos-review.md`: TOS/limitaciones por fuente.
- `reports/url-patterns.md`: URLs reales/patrones 404 corregidos.
- `docs/REGISTRO-ERRORES.md`: errores, causa raíz y prevención (dev/prod).
- `docs/HERRAMIENTAS-MCP.md`: herramientas MCP recomendadas y no recomendadas (registro).
- `docs/PLAN-DE-AVANCE.md`: plan y estado por tareas.
- `docs/ESTADO.md`: estado del proyecto.

## Roles (.opencode/agents/)
- **Coordinador**: alcance/prioridad/confirmaciones/gates.
- **Planificador**: tareas pequeñas con % y criterio de listo.
- **Investigador**: evidencia/fuentes/URLs/TOS/cierres.
- **Programador**: implementación/cambios/tests.
- **Verificador (QA)**: revisión pre-commit/push (`Apto/No apto`).

## Flujo recomendado
1. Definir alcance pequeño (Coordinador/Planificador).
2. Verificar evidencia (Investigador).
3. Implementar (Programador).
4. QA + resumen (Verificador).
5. Pedir aceptación antes de commit/push.