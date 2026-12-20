# AGENTS.md — Mapa del proyecto

Guía rápida para no perder contexto. Mantener consistencia con los docs existentes.

## Objetivo
- Empleo Tracker + (Chile + remoto/LATAM): vacantes TI/adyacente/no TI, con evidencia.
- Prioridad: O'Higgins/Chimbarongo–Rancagua–Curicó y soporte TI/junior (según perfil). También inclusión/no TI.
- Alcance perfil (registrado): informática/TI puede incluir TI núcleo (soporte/dev/redes), adyacente (admin/sistemas/Excel) y roles con IA/automatización; clasificar por evidencia/funciones reales, no por palabra aislada. Sin PII.
- No auto-postular, no contactar, no enviar mensajes.

## Reglas cr?ticas

| Regla | Detalle |
|---|---|
| Confirmaci?n obligatoria | Confirmar antes de cambios de datos/c?digo/commit/push. |
| Confirmaciones con opciones | Cuando pida confirmaci?n para subir/commit/push (o decisiones de plan), mostrar opciones seleccionables (estilo `plan`). |
| No inventar | No inventar datos: usar `No verificado`. |
| Sin PII/secrets | No PII/secrets en repo. |
| Sin bypass | No bypass de login/captcha/anti-bot/ToS. |
| Navegador manual-asistido | Chrome/Playwright/MCP browser permitido para revisi?n manual-asistida de fuentes p?blicas; sin bypass/login/captcha/anti-bot y sin scraping masivo. |
| Bloqueos 403/JS/anti-bot | En webfetch bloqueado, intentar verificaci?n con navegador real (`browse`) antes de marcar no accionable; si carga, extraer evidencia y actualizar; si hay login/captcha/bloqueo real, no bypass y registrar `No verificado/no accionable` con fecha/evidencia. |
| Investigador/Mejoras | Puede investigar herramientas/MCPs/proyectos ?tiles (incl. sitios->APIs para extracci?n permitida) y registrar hallazgos (fuente+fecha+aporte+riesgo/ToS). Solo uso permitido; integraciones/cambios nuevos = lote peque?o + confirmaci?n. |
| V6-7 fuentes | Verificar URL oficial de forma aut?noma (web/navegador, sin bypass). Si no se confirma portal oficial/estable: descartar = no registrar patr?n (no borrar nada) y probar otra fuente. No pedir URL al usuario salvo solicitud. |
| Lotes | Trabajar en lotes peque?os hasta 100%; al finalizar mostrar resultado/evidencia y pedir aceptaci?n/rechazo antes de commit/push. Cambios de datos/c?digo requieren confirmaci?n antes de aplicarse. |
| Hallazgos -> Vacantes | No omitir empleos: registrar todos los hallazgos relevantes. Priorizar revisi?n/promoci?n por calce Daniel (O'Higgins/cercano, TI/junior, remoto/h?brido, inclusi?n), pero tambi?n agregar vacantes fuera de ese calce (con evidencia) para otros usuarios; `Match/Ranking/%` reflejan perfil Daniel y los filtros por categor?a permiten uso general. Sin auto-promover sin evidencia/confirmaci?n. |
| Sin auto-promoci?n | Candidatos no se promueven autom?ticamente a `data/jobs.json`. Promoci?n solo con evidencia revisada + confirmaci?n humana. |
| Trazabilidad promoci?n | Al promover candidato->vacante, marcar en `data/candidates.json` (`EstadoCandidato=Promovido`, `PromovidoAVacanteId`, `PromovidoEl`) sin borrar historial. |
| Cierres | Cierres con evidencia (o override expl?cito). No borrar historial; vacante cerrada = Ranking E, % 0. |
| Duplicados | Vincular, no borrar. |
| Errores/regresiones | Registrar causa y prevenci?n en `docs/REGISTRO-ERRORES.md`. |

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
- `npm run review:candidates -- --lot=A4 --limit=10` (lote V6-6b: verificación HTTP pública, sin promover)
- `npm run review:noverificados -- --limit=20` (reporte de vacantes abiertas con campos `No verificado`, sin modificar jobs.json)

## Automatización (segura)
- `.github/workflows/daily-search.yml`: búsqueda programada (UTC `12:00`, `18:00`, `23:00` = aprox. 09:00 / 15:00 / 20:00 Chile en diciembre, UTC-3) + manual (`workflow_dispatch`). Publica artifact `reports/daily/`; **sin commit/push automático ni postulación/contacto**.
- Guardrail: no omitir empleos en reportes; no loops de mejora infinita.

## Evidencia / reportes
- `reports/tos-review.md`: TOS/limitaciones por fuente.
- `reports/url-patterns/ (índice) + reports/url-patterns.md (puntero)`: URLs reales/patrones 404 corregidos.
- `docs/REGISTRO-ERRORES.md`: errores, causa raíz y prevención (dev/prod).
- `docs/HERRAMIENTAS-MCP.md`: herramientas MCP recomendadas y no recomendadas (registro).
- `docs/PLAN-DE-AVANCE.md`: plan y estado por tareas.
- `docs/ESTADO.md`: estado del proyecto.

## Roles (.opencode/agents/) y responsabilidad
- **Coordinador**: define alcance/prioridad, pide confirmaciones, evita conflictos, y gatea commit/push (solo con aceptación explícita del usuario). También identifica alcances grandes y los divide en lotes sin solapamiento.
- **Planificador**: parte el trabajo en tareas pequeñas con % y criterio de listo; también detecta alcances grandes que se puedan ejecutar sin conflictos (por archivo/área/owner) y propone orden seguro.
- **Investigador**: dueño de evidencia/fuentes/URLs/TOS/cierres. No inventa datos ni hace bypass.
- **Programador**: implementa cambios confirmados (código/datos/docs), corre build/tests, no hace push sin aceptación.
- **Verificador (QA)**: revisión pre-push (reglas, datos, build/tests, diff) y veredicto `Apto/No apto para push`.

## No conflictos (regla operativa)
- **Un cambio a la vez por área**: no editar el mismo archivo en paralelo entre agentes.
- **Fuente de verdad**: datos en `data/*.json` (generados `data/*.js` solo por build); plan en `docs/PLAN-DE-AVANCE.md`; estado en `docs/ESTADO.md`.
- **Antes de editar**: revisar `git status` y el plan/registro relevante.
- **Quién edita qué**:
  - Evidencia/fuentes/URLs: Investigador (o Coordinador si es carga manual confirmada).
  - Código/UI/scripts/tests: Programador.
  - Plan/estado/decisiones: Coordinador/Planificador.
  - QA/veredicto: Verificador (no mezcla con implementación salvo corrección menor acordada).
- **Registro obligatorio**:
  - Error/regresión => `docs/REGISTRO-ERRORES.md` (causa + prevención).
  - Decisión operativa/TOS/flujo => `docs/PLAN-DE-AVANCE.md` (o doc específico).
  - Herramientas MCP nuevas => `docs/HERRAMIENTAS-MCP.md`.
- **Push**: solo con aceptación explícita del usuario (`acepto`). Si hay rechazo, no push.

## Flujo recomendado
1. Definir alcance pequeño (Coordinador/Planificador). Si el alcance es grande, dividirlo en lotes sin conflictos (por archivo/área/dueño) y marcar qué se puede paralelizar.
2. Verificar evidencia (Investigador) cuando aplique.
3. Implementar (Programador).
4. QA + resumen (Verificador).
5. Pedir aceptación antes de commit/push (`si`/`acepto` o `no`/`rechazo`).
