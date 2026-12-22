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

El workflow `.github/workflows/daily-scan.yml` busca candidatos a diario, ejecuta `npm test` y crea/actualiza un PR en la rama `auto/daily-scan` (sin push directo a `main`). Requiere Actions habilitado y permisos de escritura para `contents` y `pull-requests`.

La CDN de GitHub Pages puede cachear archivos hasta ~10 minutos. Si no ves un cambio, espera o usa **Actualizar lista programada** en la pestaña **Nuevos**.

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
