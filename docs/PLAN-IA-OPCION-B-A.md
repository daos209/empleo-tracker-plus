# Plan IA para Empleo Tracker + (Opción B -> A)

## Objetivo
Agregar una función de análisis IA para ofertas (resumen, requisitos, calce y riesgos) sin romper reglas del tracker: sin PII en repo, sin secretos en repo, sin automatizar postulaciones.

## Opción B (primero, local, $0, rápida)
**Uso:** script local en PC (no GitHub Pages).

### Flujo
1. Usuario pega texto/URL de oferta en terminal o archivo local.
2. Script Node.js local lee prompt + oferta.
3. Script llama API IA usando `API_KEY` desde `.env` local (fuera del repo).
4. Devuelve JSON/Markdown: resumen, requisitos clave, calce (Alto/Medio/Bajo), motivos, riesgos.
5. Usuario decide manualmente si agregar al tracker.

### Requisitos
- Node.js local.
- `.env` local (ignorado, nunca commit): `AI_API_KEY=TU_NUEVA_KEY`
- Script: `scripts/ai-job-analyzer.mjs` (futuro).
- Entrada/salida local (ej. `tmp/` o consola).

### Seguridad
- No guardar CV completo ni datos personales en prompts innecesarios.
- No commitear `.env`, logs con secretos ni respuestas con PII.
- Mantener humano en el loop (solo sugerencia).

## Opción A (después, web pública, segura)
**Uso:** botón en GitHub Pages.

### Flujo
1. Frontend envía texto mínimo de oferta a endpoint serverless.
2. Worker/Function (Cloudflare/Vercel/Netlify) valida tamaño/rate limit.
3. Worker llama API IA con secret del servidor.
4. Devuelve JSON al frontend y se muestra en UI.

### Requisitos
- Endpoint serverless + secret `AI_API_KEY`.
- CORS restringido a `https://daos209.github.io`.
- Rate limit y máximo de caracteres.

## Criterio de avance
- B listo cuando: corre localmente, no expone key, genera análisis útil.
- A listo cuando: endpoint seguro en producción + UI conectada + fallback si no hay backend.

## Registro de prueba local (2026-12-16)
- Script: `scripts/ai-job-analyzer.mjs` (Opción B) creado y validado con `node --check`.
- Config `.env`: `AI_API_KEY` presente (sin exponer secretos).
- Prueba 1 (interactions, gemini-4-hydrogen): fallo `503 service_unavailable` por alta demanda del modelo.
- Prueba 2 (fallback generateContent, gemini-2.5-flash): fallo `404 NOT_FOUND` (modelo no disponible para esta key/proyecto).
- Prueba 3 (interactions, gemini-3.5-flash-lite): **OK**. Se ajustó el parser del script para leer `steps[].content[].text` (formato Interactions).
- Estado: Opción B funcional en local con `AI_MODEL=gemini-3.5-flash-lite` y `AI_API_MODE=interactions`.


## Registro de prueba local (2026-12-16, seguimiento)
- Reintento `gemini-4-hydrogen` + `interactions`: sigue `503 service_unavailable` (alta demanda).
- Reintento `gemini-3.5-flash-lite` + `interactions`: **OK** (respuesta JSON válida).
- Mejora aplicada: soporte `--env-file` y carga `.env` + `.env.local` en `scripts/ai-job-analyzer.mjs`; `.env.example` actualizado.

## Seguridad (filtro anti-subida)
- Script: `node scripts/security-check.mjs` (revisa archivos trackeados) / `node scripts/security-check.mjs --staged` (antes de commit).
- Bloquea por ruta: `.env*`, llaves `.key/.pem`, `secrets/`, `tmp/`, `drafts/`, `backups/`, correos `.eml/.msg`, CVs personales, reportes diarios locales.
- Bloquea por contenido: patrones de API keys/tokens/llaves privadas (sin imprimir el secreto).
- Recomendación: ejecutar el check antes de `git add/commit/push`.

## Lineamiento de extracción (página por página)
- Objetivo: evitar copiar/pegar cuando sea posible, sin romper reglas técnicas de cada sitio.
- Enfoque: extractor por dominio (whitelist) + fallback manual.
- LinkedIn: solo manual (`--text`/`--file`) por ser el caso más estricto (login/dinámico/alto riesgo de bloqueo/ban).
- Sitios públicos con HTML/API legible: permitir `--url` (fetch simple, sin evasión).
- Sitios con JS/bloqueo/anti-bot: no evadir; fallback a `--text`/`--file`.
- Regla general: no automatizar postulaciones ni acciones de cuenta; solo análisis local de la oferta.

## Plan siguiente (análisis de ofertas)
1. [Hecho] Opción B local con Gemini Interactions (`gemini-3.5-flash-lite`) y salida JSON/MD.
2. [Hecho] `--url` con fetch simple + extracción de texto (best-effort).
3. [Pendiente] Extractores por dominio (empezar por sitios públicos: Remoty/ChileTrabajos/BNE cuando entregue HTML útil).
4. [Pendiente] Normalizar salida para comparar ofertas (campos: sueldo, modalidad, contrato, ubicación, calce, riesgos).
5. [Pendiente] Lote local (`tmp/`) para analizar varias URLs/textos y guardar resultados.
6. [Futuro] Opción A web: endpoint serverless con secret, CORS y rate limit.


## Configuración .env (definida)
- **Ubicación recomendada (local, fuera del repo):** `C:\Users\daos3\AppData\Local\Temp\opencode\empleo-tracker-plus.env`
- **Plantilla en repo (sin secretos):** `.env.example`
- **No commitear nunca:** `.env`, `.env.local`, ni llaves reales.

### Variables
- `AI_API_KEY` (obligatoria, secreta)
- `AI_MODEL` = `gemini-3.5-flash-lite` (o el modelo disponible en la key)
- `AI_API_MODE` = `interactions` (`generateContent` o `interactions`)

### Uso
```powershell
node scripts/ai-job-analyzer.mjs --env-file "C:\Users\daos3\AppData\Local\Temp\opencode\empleo-tracker-plus.env" --url "https://..." --json
```

### Reglas de seguridad
- No pegar la key en chat/repos/issues.
- Rotar key si se expuso.
- Usar `node scripts/security-check.mjs --staged` antes de commit.
- `.gitignore` y `security-check` deben bloquear `.env*` reales.


## Busqueda diaria programada (Opcion B+ / reporte)
- Config de perfil: `data/search-profile.json` (criterios: remoto Chile/LATAM, O'Higgins, junior/trainee/Ley 21.015, stack TI/soporte, exclusiones). **Nota (plan producto abierto):** esta configuración es local/de ejemplo para una búsqueda concreta; no debe convertirse en el perfil único del producto ni incluir datos personales. Ver `docs/PLAN-PRODUCTO-ABIERTO.md`.
- Script: `node scripts/daily-job-search.mjs`
- Salida: `reports/daily/job-search-latest.md` (local/ignorado por git en daily reports).
- Modo: `report_only_no_apply` (no postula, no contacta).
- Fuentes automaticas v1: GetOnBrd API publica (whitelist).
- Fuentes manuales por diseno: LinkedIn (solo manual por riesgo de bloqueo/login), Laborum/Computrabajo (manual/URL directa cuando haya JS/bloqueo).
- Programacion sugerida (1 vez/dia): GitHub Actions o tarea local Windows; al abrir chat pedir "revisa el ultimo scan/reporte".
