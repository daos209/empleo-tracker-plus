# Revisión TOS/uso por fuente

Fecha actualización: 2026-12-18
Alcance: revisión operativa/manual-asistida (browser) de URLs de términos/API. **100% = revisión operativa completada** (todas las fuentes con decisión registrada); NO es asesoría legal. Revalidar si cambian TOS.

| Fuente | URL términos/uso revisada | Estado | Nota operativa / evidencia (2026-12-18) |
|---|---|---|---|
| DuocLaboral | https://duoclaboral.cl/terminos-y-condiciones | Restringe automatización (manual) | Sección 4 prohíbe herramientas automatizadas de extracción de datos (scraping). **Manual/intake**. |
| Remotive API | https://github.com/remotive-com/remote-jobs-api (Terms of Services) | Permitido con condiciones | Permite uso API para compartir jobs; exige atribución/link a Remotive, no reenviar a terceros tipo Jooble/Neuvoo/Google Jobs/LinkedIn Jobs; delay 24h; máx ~4/día recomendado; rate limit. |
| Jobicy API | https://jobicy.com/jobs-rss-feed | Uso público con condiciones | API/RSS/feed público documentado; respetar rate limit 30 req/s por IP compartido, backoff en 429, atribución Jobicy/link fuente. |
| RemoteOK API | https://remoteok.com/api | Permitido con condiciones (según API) | La respuesta API incluye "API Terms of Service": enlazar (follow, sin nofollow) a URL en Remote OK y mencionar Remote OK como fuente; no usar logo sin permiso. |
| Arbeitnow API | https://www.arbeitnow.com/api/job-board-api + https://www.arbeitnow.com/terms | Conservador (TOS visible, sin cláusula API clara) | Endpoint API público responde JSON; términos del sitio visibles (2026-12-18) pero revisión rápida no encontró cláusula explícita sobre API/scraping. Mantener bajo volumen/conservador. |
| GetOnBoard | https://www.getonbrd.com/about/tos | Conservador (TOS visible) | TOS carga (2026-12-18). Búsqueda rápida no encontró cláusula explícita de scraping/crawler; usar API/uso conservador y revisar antes de ampliar. |
| ChileTrabajos | https://www.chiletrabajos.cl/terminos-y-condiciones | Conservador (TOS visible) | Términos cargan (2026-12-18). Sin cláusula explícita de robot/scraping hallada en búsqueda rápida; mantener modo conservador/manual. |
| Computrabajo | https://cl.computrabajo.com/avisolegal/ | Restringe crawling/automatización (manual) | Aviso legal (2026-12-18): copiado mediante tecnologías tipo "Robot/Crawler" prohibido expresamente. **No scraping/crawling**. |
| Laborum | https://www.laborum.cl/terminos-y-condiciones | Conservador (TOS visible) | TOS carga (2026-12-18). Sin match obvio de robot/scraping en búsqueda rápida; tratar como conservador/manual hasta revisión legal detallada. |
| Trabajando.cl | https://www.trabajando.cl/terminos-y-condiciones-de-servicio | Restringe automatización/bots (manual) | Términos (2026-12-18): prohíbe usar mecanismos incl. navegadores/arañas/robots/avatars/agentes inteligentes para navegar/buscar fuera de su motor. **Manual/conservador**. |
| LinkedIn | https://www.linkedin.com/legal/user-agreement | Manual-only | User Agreement visible (2026-12-18). **Manual only** (sin scraping/automatización de extracción/bypass). |
| HiringCafe | https://hiringcafe.com/terms-and-conditions | Conservador/manual | Términos visibles (2026-12-18); sin cláusula de scraping evidente en búsqueda rápida. Fetch previo 403; usar conservador/manual. |
| Indeed CL | https://cl.indeed.com/legal?hl=es | Conservador/manual | Página legal visible (2026-12-18); documento extenso. Sin decisión de automatización favorable; tratar como conservador/manual. |
| Otras fuentes | N/A | Conservador por defecto | Revisar TOS antes de activar/crear extractor automático. Default: manual. |

## Regla
- TOS/condiciones primero (legal). Si prohíben automatización/login: manual/intake.
- No evadir anti-bot/captcha/login/robots.
- Registrar restricción en data/sources.json y docs.
- Browser manual-asistido (sesión usuario) puede usarse para revisión puntual; no equivale a permiso de scraping masivo.
