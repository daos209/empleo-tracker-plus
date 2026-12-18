# Revisión TOS/uso por fuente

Fecha actualización: 2026-12-18
Alcance: revisión rápida/manual-asistida (browser) de URLs de términos/API. No es asesoría legal; registrar evidencia y actualizar antes de automatizar.

| Fuente | URL términos/uso revisada | Estado | Nota operativa / evidencia (2026-12-18) |
|---|---|---|---|
| DuocLaboral | https://duoclaboral.cl/terminos-y-condiciones | Restringe automatización | Sección 4 prohíbe herramientas automatizadas de extracción de datos (scraping). **Marcada manual/intake**. |
| Remotive API | https://github.com/remotive-com/remote-jobs-api (Terms of Services) | Permitido con condiciones | Permite uso API para compartir jobs; exige atribución/link a Remotive, no reenviar a terceros tipo Jooble/Neuvoo/Google Jobs/LinkedIn Jobs; delay 24h; máx ~4/día recomendado; rate limit. Mantener uso bajo y con atribución/fuente. |
| Jobicy API | https://jobicy.com/jobs-rss-feed | Uso público con condiciones | API/RSS/feed público documentado; respetar rate limit 30 req/s por IP compartido, backoff en 429, atribución Jobicy/link fuente. No abusar. |
| RemoteOK API | https://remoteok.com/api | Permitido con condiciones (según API) | La respuesta API incluye "API Terms of Service": enlazar (follow, sin nofollow) a URL en Remote OK y mencionar Remote OK como fuente; no usar logo sin permiso. Mantener atribución y bajo volumen. |
| Arbeitnow API | https://www.arbeitnow.com/api/job-board-api | Pendiente TOS escrita (endpoint público) | Endpoint API público responde JSON; no se encontró página TOS visible en URLs probadas (`/terms-and-conditions`, `/privacy-policy` redirigen a home, 2026-12-18). Revisar términos del sitio antes de ampliar. |
| GetOnBoard | https://www.getonbrd.com/about/tos | TOS visible (sin cláusula scraping obvia en búsqueda rápida) | TOS carga (2026-12-18). Búsqueda rápida no encontró "robot/crawler/scraping/extracción"; aún requiere lectura completa antes de automatizar. Conservador. |
| ChileTrabajos | https://www.chiletrabajos.cl/terminos-y-condiciones | TOS visible (sin cláusula scraping obvia en búsqueda rápida) | Términos cargan (2026-12-18). Búsqueda rápida no encontró cláusula explícita de robot/scraping; mantener modo conservador/manual hasta revisión completa. |
| Computrabajo | https://cl.computrabajo.com/avisolegal/ | Restringe crawling/automatización | Aviso legal (2026-12-18) indica que copiado mediante tecnologías tipo "Robot/Crawler" no es necesario para uso correcto y queda prohibido expresamente. **No scraping/crawling**. |
| Laborum | https://www.laborum.cl/terminos-y-condiciones | TOS visible (revisión detallada pendiente) | Página de Términos y Condiciones carga (2026-12-18). Falta revisar cláusulas de automatización/scraping antes de ampliar extractor. |
| Trabajando.cl | https://www.trabajando.cl/terminos-y-condiciones-de-servicio | Restringe automatización/bots | Términos (2026-12-18) prohíben usar dispositivo/mecanismo (incl. navegadores, arañas, robots, avatars o agentes inteligentes) para navegar/buscar fuera de su motor de búsqueda. **Manual/conservador**. |
| LinkedIn | https://www.linkedin.com/legal/user-agreement | Manual-only | User Agreement visible (2026-12-18). Tratar como **manual only** (sin scraping/automatización de extracción/bypass). |
| HiringCafe | https://hiring.cafe/ | Pendiente | No se encontró `/terms` (404, 2026-12-18). Sitio de discovery; acceso fetch puede dar 403. Conservador/manual. |
| Indeed CL | https://cl.indeed.com/legal?hl=es | TOS visible (revisión detallada pendiente) | Página legal carga (2026-12-18). Contiene secciones de políticas; falta revisar cláusula específica de scraping/acceso automatizado en detalle. Conservador. |
| Otras fuentes | N/A | Pendiente | Revisar TOS antes de activar/crear extractor automático. |

## Regla
- TOS/condiciones primero (legal). Si prohíben automatización/login: manual/intake.
- No evadir anti-bot/captcha/login/robots.
- Registrar restricción en data/sources.json y docs.
- Browser manual-asistido (sesión usuario) puede usarse para revisión puntual; no equivale a permiso de scraping masivo.
