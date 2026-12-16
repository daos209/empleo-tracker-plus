# Error log

Registro de errores/incidencias para evitar repetición y dejar evidencia.

## Tipos
- `404_not_found`: URL/recurso no existe o fue removido.
- `403_forbidden`: acceso bloqueado por permisos/WAF.
- `blocked_captcha`: bloqueo anti-bot/captcha/Just a moment.
- `timeout_network`: timeout o falla de red.
- `rendering_required`: contenido requiere navegador/JS/login.
- `parse_error`: estructura cambió y el parser no pudo extraer datos.
- `data_contract_error`: JSON/datos no cumplen contrato esperado.
- `ui_runtime_error`: error de JS/UI que rompe interacción/render.
- `process_error`: error de proceso (push sin check, parche frágil, etc.).

## Registro
| Fecha | Tipo | Contexto | URL/Archivo | Evidencia | Acción/Estado |
|---|---|---|---|---|---|
| 2026-12-16 | ui_runtime_error | app.js contactos | app.js | SyntaxError por parche de template string; la web no renderizaba trabajos. | Corregido en `1237e4c`; regla: `node --check app.js` + `node --test` antes de push. |
| 2026-12-16 | process_error | cache navegador | index.html/assets | En incógnito cargaba, en normal no por JS viejo cacheado. | Mitigado con cache-busting `?v=` en index; pendiente automatizar en build. |
| TEMPLATE | 404_not_found | fuente/oferta | https://ejemplo | HTTP 404 / página no encontrada | Registrar URL real, fecha y evidencia; no asumir cierre/expiración sin confirmación. |
