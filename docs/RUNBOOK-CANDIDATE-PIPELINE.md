# Runbook - Candidate Pipeline (Hallazgos -> Vacantes)

Objetivo: acelerar hallazgos -> vacantes sin romper reglas. **No auto-promover a `data/jobs.json`.** Evidencia primero.

## Flujo (1 persona)
1. **Descubrimiento** (`daily-scan.yml`, PR): agrega candidatos a `data/candidates.json`.
2. **Pipeline único** (`candidate-pipeline.yml`, PR-only): dedupe report -> promotables -> auto-triage full-pool -> promote-drafts.
3. **Revisión humana**: abrir `reports/promote-drafts/latest.md` y validar evidencia en fuente original.
4. **Promoción confirmada**: crear `reports/promote-drafts/approved.json` con borradores aprobados (`approved:true`, `evidenceReviewed:true`) y ejecutar dry-run; luego aplicar solo con confirmación.

## Comandos locales
- Gate: `npm run gate`
- Dedupe (solo reporte): `node scripts/dedupe-candidates.mjs`
- Dedupe (marcar duplicados URL canónica, sin borrar): `node scripts/dedupe-candidates.mjs --mark` (confirmar antes)
- Promotables: `node scripts/build-promotables.mjs`
- Auto-triage full-pool: `node scripts/auto-triage-candidates.mjs` (modifica `data/candidates.json`; confirmar antes)
- Borradores: `node scripts/build-promote-drafts.mjs`
- Promoción dry-run: `node scripts/apply-promotions.mjs --input reports/promote-drafts/approved.json`
- Promoción aplicar (solo confirmado): `node scripts/apply-promotions.mjs --input reports/promote-drafts/approved.json --apply`

## Guardrails
- Sin auto-promoción a `jobs.json`.
- Sin bypass/login/captcha/anti-bot.
- Duplicados = evidencia, no borrar.
- Actions PR-only (`auto/*`), sin auto-merge.
- Confirmar antes de mutar datos/commit/push.
