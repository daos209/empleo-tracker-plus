# Trabajando.cl (Chile)

- Tipo: portal privado de empleo (trabajando.cl / trabajando.com)
- Uso: revisión manual-asistida. Sin bypass/login/captcha/anti-bot. No scraping masivo.

## URLs útiles
- Home: https://www.trabajando.cl/
- Listado Chile: https://www.trabajando.cl/trabajo-empleo/chile
- Búsqueda por keyword (confirmada por UI 2026-12-19): https://www.trabajando.cl/trabajo-empleo/<termino-url-encoded>
  - Ejemplo: https://www.trabajando.cl/trabajo-empleo/soporte%20ti
- Oferta: https://www.trabajando.cl/trabajo/<id>-<slug>
  - Ejemplo: https://www.trabajando.cl/trabajo/6162243-tecnico-en-electricidad-telecomunicaciones-informatica-o-electronica-sistemas-de-seguridad

## Notas
- Patrón `/trabajo-empleo/chile/<termino>` probado 2026-12-19: **no válido** (devuelve "No encontramos la página...").
- Patrón correcto (UI): `/trabajo-empleo/<termino>`.
- Verificar vigencia en ficha.
