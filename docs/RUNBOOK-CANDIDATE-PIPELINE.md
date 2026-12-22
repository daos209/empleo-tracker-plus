# Runbook - Candidate Pipeline (Hallazgos -> Vacantes)

Objetivo: acelerar hallazgos -> vacantes sin romper reglas. **No auto-promover a `data/jobs.json`.** Evidencia primero.

> **Legado / manual desde 2026-12-22:** este pipeline usa el perfil base (TI/soporte/O'Higgins). Sus workflows `candidate-pipeline.yml`, `auto-triage.yml`, `promotables-queue.yml`, `daily-search.yml` y el scan `daily-scan.yml` quedaron solo con `workflow_dispatch` (sin cron) y no son el flujo vigente. La vista **Nuevos hallazgos** fue retirada de la UI; `data/candidates.json` se conserva como historial sin mostrarse. Las vacantes nuevas verificadas entran por `data/verified-intake/` → `scripts/merge-verified-batch.mjs` (ver `PLAN-REFORMA-INGRESO-VERIFICADOS.md` y `PLAN-PRODUCTO-ABIERTO.md`).

## Flujo legado / manual (perfil base)
1. **Descubrimiento legado** (`daily-scan.yml`, manual, PR): si se ejecuta, agrega candidatos a `data/candidates.json` (historial legado/auto-scan) sin mostrarlos en la UI.
2. **Pipeline legado** (`candidate-pipeline.yml`, manual, PR-only): dedupe report -> promotables -> auto-triage full-pool -> promote-drafts.
3. **Revisión humana**: abrir `reports/promote-drafts/latest.md` y validar evidencia en fuente original.
4. **Promoción confirmada**: crear `reports/promote-drafts/approved.json` con borradores aprobados (`approved:true`, `evidenceReviewed:true`) y ejecutar dry-run; luego aplicar solo con confirmación.

## Ruta rápida desde la UI (retirada el 2026-12-22)

> La vista **Vacantes -> Nuevos hallazgos**, **Mover a Vacantes**, **Exportar aprobados JSON** y la búsqueda en vivo ya no existen en `index.html`. Se conserva esta descripción solo como historial; las funciones/scripts legados siguen en el repo para trazabilidad, pero no hay botones activos. Para incorporar vacantes usar `data/verified-intake/` + `scripts/merge-verified-batch.mjs`.

Historial de la ruta retirada:
1. Abrir **Vacantes -> Nuevos hallazgos**.
2. En la fila del hallazgo, pulsar **Mover a Vacantes**.
   - Se crea una vacante **local** en `localStorage` (`empleo-tracker-local-promotions-v1`) con `Estado=Por revisar`, badge **Promovido local**, `Ranking=E`, `Porcentaje ingreso=0`, `Cerrada=false` y nota de trazabilidad.
   - El hallazgo desaparece de Nuevos hallazgos y aparece en **Verificadas** (contador y subtab lo incluyen) sin tocar `data/jobs.json` ni publicar nada.
   - Si la URL del hallazgo ya existe en Vacantes, no se duplica: se marca el hallazgo como promovido (local) apuntando a la vacante existente.
   - Es reversible: **Quitar (local)** en la fila de Vacantes, o **Quitar promoción local** en el detalle, o **Quitar promovidos locales** en Nuevos hallazgos.
3. Revisar la evidencia en la fuente original (el detalle muestra el enlace Original).
4. Pulsar **Exportar aprobados JSON**: descarga `empleo-tracker-promovidos-approved.json` con `approved:true`, `evidenceReviewed:true`, `sourceCandidateUrl` y `draftJob` (borrador válido para `apply-promotions.mjs`).
5. Aplicar a datos (solo con confirmación explícita):
   `node scripts/apply-promotions.mjs --input <ruta>/empleo-tracker-promovidos-approved.json` (dry-run)
   y luego `... --apply`. Con `--apply`, además de agregar la vacante a `data/jobs.json`, marca el candidato de origen en `data/candidates.json` como `EstadoCandidato=Promovido`, `PromovidoAVacanteId` y `PromovidoEl` sin borrar historial.

## Aprobación de CI en PRs automáticos
Los PRs creados por `github-actions[bot]` requieren que un mantenedor apruebe el run `CI` antes de que se ejecute (política de GitHub desde 2026-06-11). El run aparece en `action_required` con 0 jobs; no es un error del workflow.

1. Revisar el PR (cambios en `.github/workflows/`, `data/*.json`, `scripts/`, `reports/`).
2. En el PR pulsar **Approve and run** / **Approve workflows to run**, o por API:
   `gh api --method POST repos/USUARIO/REPO/actions/runs/RUN_ID/approve`
3. Verificar `gh pr checks N` en `pass` (o `gh run list --status action_required` vacío) y mergear manualmente.
4. Si el bot actualiza el PR con un commit nuevo, repetir la aprobación del run nuevo.

Detalle, registro 2026-12-22 y plan futuro (GitHub App token solo si el volumen lo justifica): [`PLAN-APROBACION-CI-PRS-BOT.md`](PLAN-APROBACION-CI-PRS-BOT.md).

## Comandos locales
- Gate: `npm run gate`
- Dedupe (solo reporte): `node scripts/dedupe-candidates.mjs`
- Dedupe (marcar duplicados URL canónica, sin borrar): `node scripts/dedupe-candidates.mjs --mark` (confirmar antes)
- Promotables: `node scripts/build-promotables.mjs`
- Auto-triage full-pool: `node scripts/auto-triage-candidates.mjs` (modifica `data/candidates.json`; confirmar antes)
- Borradores: `node scripts/build-promote-drafts.mjs`
- Promoción dry-run: `node scripts/apply-promotions.mjs --input reports/promote-drafts/approved.json`
- Promoción aplicar (solo confirmado): `node scripts/apply-promotions.mjs --input reports/promote-drafts/approved.json --apply` (también marca como Promovido al candidato de origen si coincide por URL).

## Guardrails
- PR automáticos requieren en GitHub: **Settings → Actions → General → Workflow permissions → Allow GitHub Actions to create and approve pull requests** activado (si no, falla con `GitHub Actions is not permitted to create or approve pull requests`). Los workflows piden `contents: write` y `pull-requests: write`; ver `docs/INSTALACION.md`.
- Actions con runtime Node 24: `actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`, `peter-evans/create-pull-request@v8`.
- Sin auto-promoción a `jobs.json`.
- Sin bypass/login/captcha/anti-bot.
- Duplicados = evidencia, no borrar.
- Actions PR-only (`auto/*`), sin auto-merge.
- PRs de `github-actions[bot]`: aprobar manualmente el run `CI` pendiente (`action_required`) antes de mergear; ver `PLAN-APROBACION-CI-PRS-BOT.md`.
- Confirmar antes de mutar datos/commit/push.
