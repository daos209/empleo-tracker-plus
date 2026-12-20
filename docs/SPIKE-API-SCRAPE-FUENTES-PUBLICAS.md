# Spike: API/scrape para fuentes públicas sin API (V6-12 / V6-7b)

- **Fecha:** 2026-12-20
- **Tipo:** investigación (sin implementación, sin integración)
- **Decisión:** pendiente (coordinador)
- **Restricciones obligatorias:** solo fuentes públicas/permitidas; sin bypass de login/captcha/anti-bot/JS/ToS; sin auto-postulación/contacto/envío; sin auto-promoción silenciosa a `data/jobs.json`; evidencia revisada + confirmación explícita antes de promover.

## Evidencia (verificada 2026-12-20)

| Herramienta | Repo (GitHub) | Licencia | Stars (gh repo view) | Señal técnica (descripción/topics) |
|---|---|---:|---:|---|
| Crawl4AI | https://github.com/unclecode/crawl4ai | Apache-2.0 | 89238 | Crawler/scraper Python para salida LLM-friendly (markdown/ extracción). Topics: playwright, crawler, scraping, mcp. Self-host posible; también ofrece cloud oficial. |
| Firecrawl | https://github.com/firecrawl/firecrawl | AGPL-3.0 | 222318 | Infra de crawl/scrape a markdown/datos para agentes. Topics: crawler, scraper, html-to-markdown, web-data-extraction. Servicio/API; self-host posible (AGPL). |
| Maxun | https://github.com/getmaxun/maxun | AGPL-3.0 | 18667 | Plataforma no-code para extraer/automatizar/monitorear web y exponer API estructurada. Topics: no-code, playwright, self-hosted, data-extraction, rpa. |
| web2api | https://github.com/Endogen/web2api | No verificado (gh: null) | 14 | "Website-to-API scraping platform — pure Playwright browser automation, plugin-based recipe system". Proyecto pequeño/temprano. |

## Matriz fit/riesgo (para este proyecto)

| Criterio | Crawl4AI | Firecrawl | Maxun | web2api |
|---|---|---|---|---|
| Fit fuentes públicas estáticas/HTML | Alto | Alto | Medio-Alto | Medio (no verificado en producción) |
| Fit JS-heavy público (sin bypass) | Medio-Alto (Playwright) | Medio-Alto | Medio-Alto (Playwright) | Medio (Playwright, inmaduro) |
| Fit integración pipeline actual (Node/scripts + JSON) | Medio (Python/servicio; salida adaptable) | Medio (API/servicio) | Medio-Bajo (plataforma/UI) | Medio (API propia, incierto) |
| Costo operativo / lock-in | Bajo-Medio (self-host, OSS) | Medio-Alto (SaaS/keys) o Medio (self-host AGPL) | Medio (self-host plataforma) | Bajo pero riesgo alto |
| Riesgo legal/ToS (si se usa mal) | Alto si bypass/rate abuse | Alto si bypass/rate abuse | Alto si bypass/rate abuse | Alto si bypass/rate abuse |
| Madurez/comunidad | Alta | Muy alta | Media-Alta | Baja |
| Licencia usable para spike interno | OK (Apache-2.0) | Revisar AGPL si se expone servicio | Revisar AGPL si se expone servicio | No verificado (bloqueante para adoptar) |
| Recomendación | **Candidato #1** para spike técnico futuro (self-host, OSS permisiva) en fuentes públicas permitidas | Candidato #2 solo si se acepta SaaS/costo o AGPL self-host | Candidato #3 para operadores no-code; más pesado que necesidad actual | **No adoptar ahora** (inmaduro/licencia no verificada) |

## Recomendación (investigación)

1. **No implementar ahora** sin decisión del coordinador.
2. Si se prueba: empezar por **Crawl4AI** en 1 fuente pública permitida ya conocida (p. ej. portal municipal oficial estático/HTML) y comparar salida contra fetch actual; medir ruido, campos útiles (cargo/fecha/link), y costo de normalización.
3. Mantener guardrails: respetar robots/ToS/rate-limit, sin login/captcha/anti-bot bypass, sin promoción automática; todo hallazgo entra como candidato con evidencia revisada.
4. Criterio de go/no-go: solo adoptar si reduce tiempo de revisión manual sin subir riesgo de ToS ni falsos positivos.

## Fuera de alcance (este spike)
- No instala dependencias.
- No cambia scripts/workflows.
- No scrapea fuentes.
- No crea/promueve vacantes.
