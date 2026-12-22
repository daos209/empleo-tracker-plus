# Instalación y despliegue

## Requisitos

- Node.js **18+**; recomendado **24**.
- Git.
- No requiere backend, base de datos, SMTP ni claves.

## GitHub Pages

1. Hacer **fork** o crear un repositorio propio.
2. Subir esta carpeta al repositorio, rama `main`.
3. Ir a **Settings → Pages → Source: GitHub Actions**.
4. El workflow `.github/workflows/pages.yml` ejecuta `npm test` y publica.
5. URL típica: `https://USUARIO.github.io/REPOSITORIO/`.

El workflow legado `.github/workflows/daily-scan.yml` quedó **solo manual** (`workflow_dispatch`, sin cron); si se ejecuta, busca candidatos, corre `npm test` y crea/actualiza un PR en la rama `auto/daily-scan` (sin push directo a `main`). Requiere Actions habilitado y permisos de escritura para `contents` y `pull-requests`. La vista **Nuevos hallazgos** fue retirada de la UI.

Los workflows legados `auto-triage.yml`, `candidate-pipeline.yml`, `promotables-queue.yml`, `daily-search.yml` y `daily-scan.yml` usan el perfil base o alimentan el historial sin UI y quedaron **solo con `workflow_dispatch` (sin cron)**. El flujo vigente de vacantes verificadas es `data/verified-intake/` → `scripts/merge-verified-batch.mjs`; `ci.yml` valida ese flujo con dry-run sin aplicar. Ver `docs/AUTOMATIZACION.md` y `docs/PLAN-PRODUCTO-ABIERTO.md`.

La CDN de GitHub Pages puede cachear archivos hasta ~10 minutos. Si no ves un cambio, espera o fuerza recarga (Ctrl+F5). Los botones de lista programada/búsqueda en vivo de candidatos ya no existen.

### Permisos para PR automáticos (obligatorio)

Los workflows con `peter-evans/create-pull-request` (`daily-scan`, `auto-triage`, `candidate-pipeline`, `source-backlog`, `agent-review`) usan `GITHUB_TOKEN` con `pull-requests: write`. Además, GitHub exige que el repositorio permita crear PRs desde Actions:

1. Ir a **Settings → Actions → General → Workflow permissions**.
2. Activar **Allow GitHub Actions to create and approve pull requests**.
3. Guardar. El permiso por defecto puede seguir en **Read repository contents and packages permissions** porque cada workflow declara sus propios `permissions`.

Si está desactivado, el job falla con:
`GitHub Actions is not permitted to create or approve pull requests.`

Verificar o activar por API (requiere permisos de administración del repo):

```sh
gh api repos/USUARIO/REPO/actions/permissions/workflow
# {"default_workflow_permissions":"read","can_approve_pull_request_reviews":false}

gh api --method PUT repos/USUARIO/REPO/actions/permissions/workflow \
  -f default_workflow_permissions=read \
  -F can_approve_pull_request_reviews=true
```

No se requiere PAT ni secreto adicional. El setting **no** autoriza auto-merge: la revisión y el merge siguen siendo manuales.

### Aprobación de CI en PRs del bot (política de GitHub)

Desde el **2026-06-11**, GitHub exige aprobación de un mantenedor para que los PRs creados por `github-actions[bot]` ejecuten workflows. El run de `CI` (`pull_request`) queda en **`action_required`** (0 jobs, “This workflow is awaiting approval from a maintainer”); no es un fallo del workflow ni se desactiva desde el YAML.

1. Revisar el PR (especialmente `.github/workflows/` y datos) antes de aprobar.
2. Pulsar **Approve and run** / **Approve workflows to run** en el PR, o aprobar el run por API:
   ```sh
   gh api --method POST repos/USUARIO/REPO/actions/runs/RUN_ID/approve
   ```
3. Esperar `CI / test` en success (`gh pr checks N`) y mergear manualmente.

Si no se aprueba, el run sigue en `action_required` y a los **30 días** expira y se marca como fallido. Los workflows programados siguen creando/actualizando PRs; lo pendiente es solo el CI del PR. Automatizarlo requeriría un PAT o GitHub App token (secreto adicional), que este proyecto no usa por defecto. Plan y comandos: [`PLAN-APROBACION-CI-PRS-BOT.md`](PLAN-APROBACION-CI-PRS-BOT.md).

### Versiones de Actions (runtime Node 24)

Los workflows usan actions con runtime Node 24 para evitar el aviso de deprecación de Node 20:
`actions/checkout@v7`, `actions/setup-node@v7`, `actions/upload-artifact@v7`, `peter-evans/create-pull-request@v8`, `actions/configure-pages@v6`, `actions/upload-pages-artifact@v5`, `actions/deploy-pages@v5`, con `node-version: 24` en el proyecto.

## Netlify / Cloudflare Pages / Vercel

- **Publish directory:** `.`
- **Build command:** `npm run build && npm test` (o simplemente `npm test`)
- **Node:** `18+`; recomendado `24`.

## Local

```sh
npm test
npm start
# http://localhost:4173
```

También se puede servir con:

```sh
python -m http.server
```

Los datos se cargan con `<script>`, no requieren backend. Abrir `index.html` directamente puede funcionar, pero servir por HTTP es recomendado.

## Estructura mínima

- `index.html`, `app.js`, `styles.css`: interfaz estática.
- `data/`: datos y archivos generados para el navegador.
- `scripts/`: build, scan diario, respaldo y servidor local.
- `tests/`: validaciones del proyecto.
- `.github/workflows/`: Pages y búsqueda diaria.
- `docs/`: documentación detallada.

## Seguridad

No guardar `.env`, tokens, contraseñas, CV, fotos ni datos personales en el repositorio. El proyecto no envía correos, no postula y no contacta automáticamente.
