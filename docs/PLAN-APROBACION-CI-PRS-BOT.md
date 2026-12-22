# Plan y registro — Aprobación de CI en PRs creados por el bot

**Fecha:** 2026-12-22  
**Estado:** operativo (aprobación manual documentada; automatización con token no implementada).  
**Alcance:** runs de `CI` (`pull_request`) disparados por PRs creados por `github-actions[bot]`.

## Contexto

Los workflows PR-only (`daily-scan`, `auto-triage`, `candidate-pipeline`, `source-backlog`, `agent-review`) crean o actualizan ramas `auto/*` y abren PRs usando `GITHUB_TOKEN`.

Al abrir esos PRs, GitHub crea el run de `CI` (`pull_request`) en estado **`action_required`**, con 0 jobs ejecutados y el mensaje:

> This workflow is awaiting approval from a maintainer

No es un fallo del workflow ni del repositorio.

## Causa raíz

Política de GitHub anunciada el **2026-06-11** (*Bot-created pull requests can run workflows if approved*): los PRs creados por `github-actions[bot]` pueden ejecutar workflows de CI/CD **solo con aprobación de un usuario con permiso de escritura**. Antes no ejecutaban CI; ahora quedan esperando aprobación para evitar que código generado se ejecute automáticamente.

- No se puede desactivar solo editando el YAML ni usando `GITHUB_TOKEN`.
- El endpoint de aprobación es `POST /repos/{owner}/{repo}/actions/runs/{run_id}/approve` (o el botón **Approve and run** / **Approve workflows to run** en GitHub).
- Si un run espera aprobación más de **30 días**, expira y se marca como fallido.

## Decisión

Para este proyecto se mantiene:

1. **`GITHUB_TOKEN` + aprobación manual por mantenedor** en cada PR/actualización del bot.
2. **Sin PAT ni GitHub App token** por ahora, para no agregar secretos que rotar ni ampliar la superficie de ataque.
3. **Sin auto-merge**: la aprobación del CI no aprueba el PR ni hace merge; la revisión humana y el merge siguen siendo manuales.
4. **Sin auto-promoción**: estos workflows no modifican `data/jobs.json` ni postulan/contactan.

## Plan operativo (flujo normal)

1. **Revisar el PR** antes de aprobar: mirar cambios en `.github/workflows/`, `data/*.json`, `scripts/` y `reports/`.
2. **Aprobar el run de CI pendiente**:
   - En el PR: **Checks → CI → Approve and run** (o **Approve workflows to run**).
   - Por API (token con scope `repo` y permisos de escritura):
     ```sh
     gh api --method POST repos/USUARIO/REPO/actions/runs/RUN_ID/approve
     ```
3. **Verificar que el CI termine en success**:
   ```sh
   gh pr checks N
   gh run list --workflow ci.yml --limit 10
   ```
4. **Merge manual** solo con revisión y checks en `pass`; luego borrar rama si corresponde (los workflows usan `delete-branch: true` al actualizar, pero el merge manual define la limpieza).

Si el bot actualiza el PR con un commit nuevo, puede aparecer un run nuevo en `action_required`: repetir la aprobación.

### Diagnóstico rápido

```sh
# Ver runs esperando aprobación
gh run list --status action_required --limit 20

# Ver PRs abiertos y sus checks
gh pr list --state open
gh pr checks N

# Ver si un run está pendiente (jobs vacíos, conclusion action_required)
gh run view RUN_ID --json status,conclusion,event,headBranch,jobs
```

Reglas:
- No aprobar runs de commits obsoletos; si el run viejo ya fue reemplazado por el commit actual de la rama, se puede borrar el run obsoleto (`DELETE /repos/{owner}/{repo}/actions/runs/{run_id}`) o dejarlo como historial.
- No aprobar ni mergear PRs con cambios sospechosos en workflows o datos sin revisar.
- No usar `gh pr merge` ni auto-merge.

## Registro de ejecución — 2026-12-22

Los 5 PRs abiertos por el bot tenían su `CI` en `action_required`. Se aprobaron los 5 runs vigentes con `POST /actions/runs/{id}/approve` y todos terminaron en **success** (`gh pr checks` = `pass`):

| PR | Rama | CI run aprobado | Resultado |
|---|---|---|---|
| #5 `chore(candidates): daily scan candidates report` | `auto/daily-scan` | `50958013096` | success |
| #4 `chore(v6-7b): source backlog verification report` | `auto/source-backlog` | `50957874070` | success |
| #3 `chore(agents): agent review report` | `auto/agent-review` | `50957872073` | success |
| #2 `chore(v6-12): candidate pipeline (dedupe/triage/promotables/drafts)` | `auto/candidate-pipeline` | `50957866234` | success |
| #1 `chore(auto-triage): conservative candidate triage (PR)` | `auto/triage-candidates` | `50957863318` | success |

Además:
- Se eliminó el run obsoleto `50957206389` (commit anterior de PR #1, ya reemplazado por `15ebfa7`).
- `gh run list --status action_required` quedó vacío.
- Los PRs #1–#5 siguen abiertos para revisión y merge manual; no se hizo merge.

## Plan futuro (solo si el volumen lo justifica)

Automatizar la ejecución del CI sin aprobación manual requiere que el PR no sea creado por `github-actions[bot]` usando `GITHUB_TOKEN`. Opciones:

1. **GitHub App token** (preferida sobre PAT personal):
   - Crear GitHub App con permisos mínimos a validar: `Contents: read/write`, `Pull requests: read/write` (sin administración).
   - Guardar credenciales como secretos de GitHub Actions (`APP_ID`, `APP_PRIVATE_KEY`), nunca en el repo.
   - Generar token con `actions/create-github-app-token` y pasarlo como `token:` a `peter-evans/create-pull-request`.
   - Verificar que CI corra automáticamente y que no se pierda la revisión humana ni el gate `npm test`.
2. **PAT fino** (menos recomendado): requiere rotación, expiración y riesgo de permisos amplios.

Criterios para evaluar migración:
- Frecuencia alta de PRs del bot (por ejemplo, varios por día) que haga costoso aprobar manualmente.
- Necesidad real de checks automáticos inmediatos en cada PR; recordar que el merge seguirá siendo manual.
- Aceptación explícita del usuario para agregar secretos a GitHub Actions; sin esa aceptación, se mantiene la aprobación manual.

Riesgos a controlar si se implementa:
- Fuga o expiración del token; usar permisos mínimos y rotación.
- No habilitar auto-merge ni auto-promoción.
- Mantener `npm run gate` y los tests de workflows PR-only.

## Referencias

- GitHub Changelog: <https://github.blog/changelog/2026-06-11-bot-created-pull-requests-can-run-workflows-if-approved/>
- GitHub Docs — aprobar workflows: <https://docs.github.com/en/actions/how-tos/manage-workflow-runs/approve-runs-from-forks>
- `docs/INSTALACION.md` — setting de permisos de PR y versiones Node 24.
- `docs/RUNBOOK-CANDIDATE-PIPELINE.md` — flujo operativo de PRs del pipeline.
- `docs/REGISTRO-ERRORES.md` — registro del incidente 2026-12-22.
