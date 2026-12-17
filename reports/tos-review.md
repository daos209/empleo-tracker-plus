# Revisión TOS/uso por fuente (inicial)

Fecha: 2026-12-17
Alcance: revisión rápida de fuentes automatizadas/clave. No es asesoría legal; registrar evidencia y actualizar antes de automatizar.

| Fuente | URL términos/uso | Estado | Nota operativa |
|---|---|---|---|
| DuocLaboral | https://duoclaboral.cl/terminos-y-condiciones | Restringe automatización | Sección 4 prohíbe herramientas automatizadas de extracción de datos (scraping). **Marcada manual/intake**. |
| Remotive API | https://github.com/remotive-com/remote-jobs-api (Terms of Services) | Permitido con condiciones | Permite uso API para compartir jobs; exige atribución/link a Remotive, no reenviar a terceros tipo Jooble/Neuvoo/Google Jobs/LinkedIn Jobs; delay 24h; máx ~4/día recomendado; rate limit. Mantener uso bajo y con atribución/fuente. |
| Jobicy API | https://jobicy.com/jobs-rss-feed | Uso público con condiciones | API/RSS/feed público documentado; respetar rate limit 30 req/s por IP compartido, backoff en 429, atribución Jobicy/link fuente. No abusar. |
| RemoteOK API | https://remoteok.com/api | Pendiente confirmación TOS escrita | API pública usada; revisar términos/política del sitio antes de ampliar. Respetar rate limit. |
| Arbeitnow API | https://www.arbeitnow.com/api/job-board-api | Pendiente confirmación TOS escrita | API pública usada; revisar términos/política del sitio antes de ampliar. Respetar rate limit. |
| GetOnBoard | https://www.getonbrd.com/ | Pendiente confirmación TOS | Usar API/endpoints públicos con cuidado; revisar TOS antes de ampliar extracción. |
| ChileTrabajos | https://www.chiletrabajos.cl/ | Pendiente confirmación TOS | HTML público parseado; revisar TOS/robots y mantener modo conservador/manual si hay restricción. |
| Otras fuentes | N/A | Pendiente | Revisar TOS antes de activar/crear extractor automático. |

## Regla
- TOS/condiciones primero (legal). Si prohíben automatización/login: manual/intake.
- No evadir anti-bot/captcha/login/robots.
- Registrar restricción en data/sources.json y docs.
