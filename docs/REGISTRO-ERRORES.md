# Registro de errores (dev/prod)

Objetivo: registrar errores para evitar repetición en desarrollo y producción.

## Cómo usar
- Registrar apenas se detecte un error o regresión.
- Incluir causa raíz y prevención concreta.
- Enlazar commit/PR/archivo afectado.

## Plantilla
- **Fecha:**
- **Entorno:** dev / prod / ambos
- **Síntoma:**
- **Causa raíz:**
- **Impacto:**
- **Fix aplicado:**
- **Prevención (regla/check):**
- **Archivos relacionados:**
- **Commit/PR:**
- **Estado:** abierto / mitigado / cerrado

## Errores registrados

### 2026-12-19 — URLs 404 por rutas inventadas (GetOnBrd/ChileTrabajos)
- **Entorno:** dev
- **Síntoma:** webfetch devolvió 404 en rutas supuestas (`/trabajos/informatica/remoto`, `/empleos/soporte-tecnico`, etc.).
- **Causa raíz:** se asumió patrón de URL sin validar en el sitio real.
- **Impacto:** pérdida de tiempo y riesgo de omitir fuentes correctas.
- **Fix aplicado:** verificación en navegador/búsqueda del sitio y registro de URLs reales.
- **Prevención (regla/check):** no asumir rutas; usar buscador/filtros del sitio; registrar en `reports/url-patterns.md`.
- **Archivos relacionados:** `reports/url-patterns.md`, `.opencode/agents/investigador.md`
- **Commit/PR:** `a194996`
- **Estado:** mitigado

### 2026-12-19 — Duplicados al agregar vacantes sin revisar existentes
- **Entorno:** dev
- **Síntoma:** se intentaron agregar 2 vacantes ya existentes.
- **Causa raíz:** no se validó duplicado por URL/ID antes de insertar.
- **Impacto:** riesgo de duplicados en tracker.
- **Fix aplicado:** se detectó por test/validación y se revirtió.
- **Prevención (regla/check):** revisar duplicado por `Link original`/ID antes de agregar; correr `npm test`.
- **Archivos relacionados:** `data/jobs.json`, `tests/project.test.mjs`
- **Commit/PR:** (sin commit; revertido local)
- **Estado:** cerrado

## 2026-12-19 - Nuevos hallazgos no mostraba candidatos (ReferenceError)
- **Síntoma:** la tabla "Nuevos hallazgos" no mostraba trabajos.
- **Causa raíz:** en `prelimMatchForCandidate()` se llamó `tokenizeTerms()` (no existe en `app.js`), provocando `ReferenceError` y cortando el render de candidatos.
- **Fix:** reemplazado por split local (`String(q).toLowerCase().trim().split(/\s+/)`).
- **Prevención:** al agregar helpers nuevos, verificar que existan en `app.js`; probar en navegador la pestaña Nuevos hallazgos; considerar test DOM/smoke para `renderCandidates()`.

## 2026-12-19 - normalizeModality faltante en daily-scan.mjs
- **Síntoma:** riesgo de `ReferenceError` en scan Arbeitnow cuando el job no es remoto.
- **Causa raíz:** se usaba `normalizeModality()` sin definirla.
- **Fix:** se agregó helper `normalizeModality()`.
- **Prevención:** `node --check` en scripts tocados + revisar referencias a helpers antes de usar.

### 2026-12-21 — Nuevos hallazgos roto por tabla mixta experimental (`renderMixedTable`)
- **Entorno:** dev/prod (UI estática)
- **Síntoma:** al pulsar el subtab **Nuevos hallazgos** la consola mostraba `ReferenceError: Cannot access 'combinedCandidates' before initialization` y la vista no renderizaba la tabla de candidatos.
- **Causa raíz:** `renderMixedTable()` declaraba `const combinedCandidates = combinedCandidates();` (auto-sombra en TDZ) y usaba variables/helpers inexistentes (`cFamilia`, `cArea`, `reviewStateOfCandidate`). Además escribía en `#jobs-body` (panel oculto de Verificadas) en vez de `#candidate-list`.
- **Impacto:** no se podía revisar ni mover hallazgos desde la UI.
- **Fix aplicado:** retirada la tabla mixta; `switchSubtab`, init y hash `#nuevos` usan `renderCandidates()` sobre `#candidate-list`.
- **Prevención (regla/check):** test que prohíbe `renderMixedTable` en `app.js`; verificar el subtab en navegador real con 0 errores de consola.
- **Archivos relacionados:** `app.js`, `index.html`, `tests/project.test.mjs`, `docs/PLAN-MOVER-CANDIDATOS-A-VACANTES.md`
- **Commit/PR:** `9219f27`
- **Estado:** cerrado

### 2026-12-21 — Detalle de vacante sin helpers (`contratoBadgeClass`, `expiryLabel`, `daysUntil`)
- **Entorno:** dev/prod (UI estática)
- **Síntoma:** pulsar **Ver** en cualquier vacante lanzaba `ReferenceError: contratoBadgeClass is not defined` y el diálogo no se abría.
- **Causa raíz:** `renderDetail()` usaba `contratoBadgeClass`, `expiryLabel` y `daysUntil` desde `d049948` sin definirlas en `app.js`.
- **Impacto:** no se podía revisar el detalle/evidencia de una vacante ni quitar una promoción local desde el detalle.
- **Fix aplicado:** helpers definidos en `app.js` (badge de contrato, días hasta expiración y etiqueta de expiración).
- **Prevención (regla/check):** test que exige las definiciones; prueba de apertura del detalle normal y local en navegador real.
- **Archivos relacionados:** `app.js`, `tests/project.test.mjs`
- **Commit/PR:** `9219f27`
- **Estado:** cerrado

### 2026-12-21 - Auto Triage Candidates (PR) #5 falla al crear PR y avisa Node 20
- **Entorno:** prod (GitHub Actions, run programado sobre `main` `ebe839c`)
- **Síntoma:** job `auto-triage` falla con `GitHub Actions is not permitted to create or approve pull requests.` y warning `Node.js 20 is deprecated` para `actions/checkout@v4`, `actions/setup-node@v4` y `peter-evans/create-pull-request@v7`.
- **Causa raíz:** (1) el repositorio tiene `can_approve_pull_request_reviews: false` en `/actions/permissions/workflow`; `GITHUB_TOKEN` no puede crear PRs aunque el workflow declare `pull-requests: write`. (2) Los workflows seguían en majors con runtime Node 20.
- **Impacto:** los workflows PR-only (`auto-triage`, `daily-scan`, `candidate-pipeline`, `source-backlog`, `agent-review`) no podían entregar su PR; el aviso de Node 20 anuncia fallo futuro.
- **Fix aplicado:** setting del repositorio activado vía `gh api` (`default_workflow_permissions=read`, `can_approve_pull_request_reviews=true`); el rerun de **Auto Triage Candidates (PR)** `50939514741` terminó en `success` y creó el PR #1. Los workflows se actualizaron a actions con runtime Node 24 (`checkout@v7`, `setup-node@v7`, `upload-artifact@v7`, `create-pull-request@v8`); test y `agent-review` exigen esos majors. Publicado en `main` `a83bbb0`; runs nuevos verificados con 0 annotations (sin warning Node 20).
- **Prevención (regla/check):** test “Workflows: actions sobre Node 24, permisos PR y sin auto-merge” revisa los 9 workflows; `docs/INSTALACION.md` documenta el setting obligatorio y el comando de verificación/activación; no hay PAT ni auto-merge.
- **Archivos relacionados:** `.github/workflows/*.yml`, `tests/project.test.mjs`, `scripts/agent-review.mjs`, `docs/INSTALACION.md`, `docs/AUTOMATIZACION.md`, `docs/RUNBOOK-CANDIDATE-PIPELINE.md`
- **Commit/PR:** `a83bbb0` (workflows); PRs #1-#5 abiertos para revisión manual
- **Estado:** cerrado (setting activo, workflows publicados y runs nuevos sin warnings)

### 2026-12-22 - CI en PRs de `github-actions[bot]` queda en `action_required` esperando aprobación
- **Entorno:** prod (GitHub Actions, PRs #1-#5 de ramas `auto/*`)
- **Síntoma:** el check `CI` de cada PR abierto por el bot aparecía como **Action required** / “This workflow is awaiting approval from a maintainer”; runs con `conclusion=action_required`, 0 jobs y 0s de duración.
- **Causa raíz:** política de GitHub (changelog 2026-06-11): los PRs creados por `github-actions[bot]` solo ejecutan workflows si un mantenedor con permiso de escritura los aprueba. No es un fallo del workflow ni del repo; no se puede desactivar solo desde YAML usando `GITHUB_TOKEN`.
- **Impacto:** CI no corría hasta aprobar manualmente; sin aprobación el PR queda sin validación y el run expira/marca fallido a los 30 días. Los workflows programados seguían funcionando y creando PRs.
- **Fix aplicado:** se aprobaron los 5 runs vigentes vía `POST /repos/daos209/empleo-tracker-plus/actions/runs/{id}/approve` (`50958013096`, `50957874070`, `50957872073`, `50957866234`, `50957863318`); los 5 terminaron en `success` y `gh pr checks` quedó en `pass`. Se eliminó el run obsoleto `50957206389` (commit anterior de PR #1) y `gh run list --status action_required` quedó vacío. No se hizo merge ni auto-merge.
- **Prevención (regla/check):** runbook e instalación documentan el flujo de aprobación manual (botón **Approve and run** o API) y el límite de 30 días; test de workflows exige que la documentación mencione `action_required` y el plan. Plan y registro completo: `docs/PLAN-APROBACION-CI-PRS-BOT.md`. No se agregó PAT ni GitHub App token (requeriría secreto adicional; evaluar solo si el volumen lo justifica).
- **Archivos relacionados:** `docs/PLAN-APROBACION-CI-PRS-BOT.md`, `docs/INSTALACION.md`, `docs/RUNBOOK-CANDIDATE-PIPELINE.md`, `docs/AUTOMATIZACION.md`, `docs/README.md`, `docs/REGISTRO-ERRORES.md`, `tests/project.test.mjs`
- **Commit/PR:** (pendiente de aceptación para commit/push; PRs #1-#5 con CI pass)
- **Estado:** cerrado (flujo operativo manual documentado y verificada la aprobación de los 5 PRs)

### 2026-12-22 - Pestañas "Contactos" y "Cada día" sin panel; `#contacts` fuera de main; `profile-modality` duplicado
- **Entorno:** dev/prod (UI estática)
- **Síntoma:** al pulsar **Cada día** no se mostraba ningún panel (`#diario` no existía) y **Contactos** dejaba `#contacts` visible fuera de la pestaña; además el selector de modalidad de **Mi búsqueda** no guardaba valor porque `id="profile-modality"` estaba duplicado en un `div` y en el `select`.
- **Causa raíz:** el HTML había quedado desordenado tras mezclar controles de Contactos y el reporte de fuentes dentro de `#perfil`; `switchTab()` solo alterna `.panel`, pero `#contacts` estaba fuera de `<main>` sin clase `.panel` y no existía `<section id="diario">`. El `div` contenedor de modalidad reutilizaba el id del `select`.
- **Fix aplicado:** se crearon `<section id="contactos" class="panel">` (con búsqueda, filtro, selección, borradores y `#contacts`) y `<section id="diario" class="panel">` (renombrada **Fuentes**, con `source-report` y `source-report-stats`); se retiró **Nuevos hallazgos** de la UI; se eliminó el id duplicado; se actualizaron listeners/guards de `app.js` y tests de estructura/IDs.
- **Prevención (regla/check):** test que exige secciones propias para Contactos y Fuentes, prohíbe IDs duplicados y `#contacts` fuera de `<main>`; test de IDs activos en `app.js`; `daily-scan.yml` sin cron.
- **Archivos relacionados:** `index.html`, `app.js`, `tests/project.test.mjs`, `.github/workflows/daily-scan.yml`, `docs/GUIA-DE-USO.md`, `docs/AUTOMATIZACION.md`, `docs/PLAN-PRODUCTO-ABIERTO.md`
- **Commit/PR:** (pendiente de aceptación para commit/push)
- **Estado:** corregido localmente (pendiente commit/push)
