# Agent Review

- Fecha: 2026-12-28T23:20:47.067Z
- Modo: revisión estática del repo (sin secretos, sin API externa).

## Datos

- Vacantes: 250
- Empresas: 474
- Contactos: 18
- Candidatos historial: 452
- Candidatos "nuevos" (estimado): 201

## Workflows

- .github/workflows/agent-review.yml (schedule=true, manual=true, PR=true, pushMain=false)
  - sin hallazgos estáticos
- .github/workflows/auto-triage.yml (schedule=false, manual=true, PR=true, pushMain=false)
  - sin hallazgos estáticos
- .github/workflows/candidate-pipeline.yml (schedule=false, manual=true, PR=true, pushMain=false)
  - sin hallazgos estáticos
- .github/workflows/ci.yml (schedule=false, manual=true, PR=false, pushMain=true)
  - sin hallazgos estáticos
- .github/workflows/daily-scan.yml (schedule=false, manual=true, PR=true, pushMain=false)
  - sin hallazgos estáticos
- .github/workflows/daily-search.yml (schedule=false, manual=true, PR=false, pushMain=false)
  - sin hallazgos estáticos
- .github/workflows/pages.yml (schedule=false, manual=true, PR=false, pushMain=true)
  - sin hallazgos estáticos
- .github/workflows/promotables-queue.yml (schedule=false, manual=true, PR=false, pushMain=false)
  - sin hallazgos estáticos
- .github/workflows/source-backlog.yml (schedule=true, manual=true, PR=true, pushMain=false)
  - sin hallazgos estáticos

## Interconexión scripts ↔ datos

- scripts/agent-review.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/apply-promotions.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/auto-triage-candidates.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/backup.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/build-promotables.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/build-promote-drafts.mjs
- scripts/check-consistency.mjs
- scripts/daily-scan.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/dedupe-candidates.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/mark-promoted-candidates.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/merge-verified-batch.mjs
- scripts/normalize-data.mjs
- scripts/review-candidates-lote.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/review-inclusion-batch.mjs
- scripts/review-noverificados.mjs
- scripts/source-backlog-check.mjs
- scripts/source-report.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/sync-counts.mjs [lee candidates, escribe candidates]
  - ⚠ escribe candidates.json (revisar preservación de campos de revisión/promoción)
- scripts/sync-plan-progress.mjs
- scripts/validate-data.mjs [lee candidates]

## Recomendaciones

- Quedan 201 candidatos "nuevos" por revisar; revisar PR auto/triage-candidates y/o correr triage manual por lotes.
- Revisar scripts con riesgo de formato/interconexión en candidates.json: scripts/agent-review.mjs, scripts/apply-promotions.mjs, scripts/auto-triage-candidates.mjs, scripts/backup.mjs, scripts/build-promotables.mjs, scripts/daily-scan.mjs, scripts/dedupe-candidates.mjs, scripts/mark-promoted-candidates.mjs, scripts/review-candidates-lote.mjs, scripts/source-report.mjs, scripts/sync-counts.mjs
- Mantener regla: sin bypass/login/captcha, sin auto-promover a jobs.json, sin auto-merge; PRs como punto de revisión.

## Mapa de coordinación (interconectado)

- **Coordinador/reglas**: AGENTS.md, .opencode/agents/*
  - modo: define flujo y límites; no ejecuta scraping
- **Descubrimiento**: .github/workflows/daily-scan.yml, scripts/daily-scan.mjs, .github/workflows/source-backlog.yml, scripts/source-backlog-check.mjs
  - modo: genera PR/reportes; sin push directo a main; sin bypass
- **Triage/cola**: .github/workflows/auto-triage.yml, scripts/auto-triage-candidates.mjs, .github/workflows/promotables-queue.yml, scripts/build-promotables.mjs
  - modo: PR/artefactos; no promueve a jobs.json
- **Revisor**: .github/workflows/agent-review.yml, scripts/agent-review.mjs
  - modo: detecta errores/conflictos/interconexiones; PR
- **Calidad**: .github/workflows/ci.yml, scripts/qa-gate.mjs, scripts/validate-data.mjs
  - modo: gate antes de merge/push
- **Humano**: merge PR / git push / confirmación
  - modo: aceptación final; promoción a jobs.json solo con evidencia

## Dónde ver mejoras

- GitHub Actions: runs y artifacts.
- GitHub Pull requests: `auto/daily-scan`, `auto/triage-candidates`, `auto/source-backlog`, `auto/agent-review`.
- Este reporte: `reports/agent-review/agent-review-latest.md`.
