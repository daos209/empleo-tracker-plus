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

El workflow `.github/workflows/daily-scan.yml` busca candidatos a diario y publica en el mismo run. Requiere Actions habilitado y permisos de escritura para `contents` y `pages`.

La CDN de GitHub Pages puede cachear archivos hasta ~10 minutos. Si no ves un cambio, espera o usa **Actualizar lista programada** en la pestaña **Nuevos**.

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
