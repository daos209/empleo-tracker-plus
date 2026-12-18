# Revisión TOS/uso por fuente

Fecha actualización: 2026-12-18
Alcance: revisión rápida/manual-asistida (browser) de URLs de términos/API. No es asesoría legal; registrar evidencia y actualizar antes de automatizar.

| Fuente | URL términos/uso revisada | Estado | Nota operativa / evidencia (2026-12-18) |
|---|---|---|---|
| DuocLaboral | https://duoclaboral.cl/terminos-y-condiciones | Restringe automatización | Sección 4 prohíbe herramientas automatizadas de extracción de datos (scraping). **Marcada manual/intake**. |
| Remotive API | https://github.com/remotive-com/remote-jobs-api (Terms of Services) | Permitido con condiciones | Permite uso API para compartir jobs; exige atribución/link a Remotive, no reenviar a terceros tipo Jooble/Neuvoo/Google Jobs/LinkedIn Jobs; delay 24h; máx ~4/día recomendado; rate limit. Mantener uso bajo y con atribución/fuente. |
| Jobicy API | https://jobicy.com/jobs-rss-feed | Uso público con condiciones | API/RSS/feed público documentado; respetar rate limit 30 req/s por IP compartido, backoff en 429, atribución Jobicy/link fuente. No abusar. |
| RemoteOK API | https://remoteok.com/api | Permitido con condiciones (según API) | La respuesta API incluye "API Terms of Service": enlazar (follow, sin nofollow) a URL en Remote OK y mencionar Remote OK como fuente; no usar logo sin permiso. Mantener atribución y bajo volumen. |
| Arbeitnow API | https://www.arbeitnow.com/api/job-board-api | Pendiente TOS escrita (endpoint público) | Endpoint API público responde JSON; no se encontró texto de TOS en la URL API (2026-12-18). Revisar términos del sitio antes de ampliar extracción. |
| GetOnBoard | https://www.getonbrd.com/terms | Pendiente (404) | `/terms` devolvió 404/no contenido visible (2026-12-18). Usar solo endpoints públicos con cuidado; tratar como conservador/manual hasta confirmar TOS. |
| ChileTrabajos | https://www.chiletrabajos.cl/terminos | Pendiente (404) | `/terminos` devolvió página no encontrada (2026-12-18). HTML público parseado de forma conservadora; no ampliar automatización sin TOS confirmada. |
| Computrabajo | https://cl.computrabajo.com/terminos-condiciones | Pendiente (redirección) | URL de términos redirigió a home (2026-12-18). Tratar como conservador; no bypass/JS scraping agresivo. |
| Laborum | https://www.laborum.cl/terminos-y-condiciones | TOS visible (revisión detallada pendiente) | Página de Términos y Condiciones carga (2026-12-18). Falta revisar cláusulas de automatización/scraping antes de ampliar extractor. |
| Trabajando.cl | https://www.trabajando.cl/terminos-y-condiciones | Pendiente (404/no visible) | URL devolvió "No encontramos la página" (2026-12-18). Conservador/manual hasta confirmar TOS. |
| LinkedIn | https://www.linkedin.com/legal/user-agreement | Manual-only | User Agreement visible (2026-12-18). Tratar como **manual only** (sin scraping/automatización de extracción/bypass). |
| HiringCafe | https://hiring.cafe/ | Pendiente | Sitio usado como fuente de discovery; revisar TOS antes de automatizar. Acceso por browser puede estar bloqueado (403 en fetch). |
| Indeed CL | https://cl.indeed.com/ | Pendiente / conservador | Revisar TOS/robots; evitar automatización agresiva. |
| Otras fuentes | N/A | Pendiente | Revisar TOS antes de activar/crear extractor automático. |

## Regla
- TOS/condiciones primero (legal). Si prohíben automatización/login: manual/intake.
- No evadir anti-bot/captcha/login/robots.
- Registrar restricción en data/sources.json y docs.
- Browser manual-asistido (sesión usuario) puede usarse para revisión puntual; no equivale a permiso de scraping masivo.
