# Herramientas MCP / integraciones (registro)

Objetivo: registrar herramientas útiles y también las no recomendadas por ahora, para decidir con contexto cuando el proyecto evolucione.

## Disponibles ahora
- **OpenCode Browser MCP (`browse`)**: revisión manual-asistida en navegador real (sin bypass).
- **webfetch/websearch**: revisión pública rápida.
- **GitHub Actions**: búsqueda diaria programada (sin PC, sin auto-postulación).

## Recomendadas (evaluar 1 por vez)
- **GitHub MCP**: ver runs/artifacts/issues y disparar workflows.
- **Fetch/RSS MCP**: monitoreo de fuentes públicas permitidas.
- **Search MCP (Brave/Exa/Tavily)**: encontrar URLs oficiales reales.
- **Notificaciones MCP (Telegram/Discord)**: avisos al usuario (no a empleadores).
- **Calendar MCP**: recordatorios personales de seguimiento.

## No recomendadas por ahora (registradas, no usar por defecto)
> Solo re-evaluar si cambian reglas/alcance y con confirmación explícita.

- **Auto-postulación / auto-aplicación a vacantes**: prohibido por reglas del proyecto.
- **Auto-DM/email masivo/contacto a empleadores**: prohibido.
- **Bypass de login/captcha/anti-bot o scraping agresivo**: prohibido / alto riesgo TOS.
- **Herramientas que exijan PII/credenciales sensibles en repo**: riesgo de seguridad.

## Criterio de adopción
1. Beneficio claro para búsqueda/organización (no postulación).
2. Compatible con TOS y privacidad.
3. Sin secretos en repo.
4. Cambio pequeño y reversible.
5. Confirmación explícita antes de implementar.

## Prueba visual móvil (real)
- Servidor local: `node scripts/serve.mjs` (http://localhost:4173).
- Abrir Chrome real con DevTools (automatizado): `npm run mobile:check` (opcional URL: `node scripts/open-mobile-devtools.mjs http://localhost:4173/#nuevos`)
- En DevTools: `Ctrl+Shift+M` (Toggle device toolbar) para probar viewport móvil.
- Captura rápida móvil (headless): `chrome --headless=new --window-size=390,844 --screenshot=... http://localhost:4173/`
- Cerrar servidor al terminar.
