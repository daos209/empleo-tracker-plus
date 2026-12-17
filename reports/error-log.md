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

## 2026-12-16 - Cambio no detectado en tabla de vacantes (reporte usuario)

- **Tipo:** regresión/UX no documentada en momento
- **Síntoma reportado:** la tabla de vacantes "se modificó no se en qué momento" (usuario lo notó al revisar vacantes No TI). Luego aclaró: se ve más larga/compacta y con barra deslizante horizontal.
- **Impacto:** confusión; pérdida de confianza en estabilidad de UI/datos.
- **Contexto conocido:** hubo cambios previos de columnas/labels en tabla (ej. commits 3ce23fd/be31a7a/b2b078d eliminaron "% ajuste" de la tabla y lo dejaron en detalle/filtros). No se confirmó cuál cambio específico vio el usuario esta vez.
- **Datos afectados:** no se detectó pérdida de datos en `data/jobs.json` por este reporte; pendiente confirmar si fue solo cambio visual.
- **Acción inmediata:** registrar incidente; antes de cambios UI futuros documentar columna/objetivo en commit y en docs; pedir captura/comparación si reaparece.
- **Prevención:** no cambiar columnas de tabla sin nota en `docs/GUIA-DE-USO.md`/changelog; agregar checklist de UI en PR/commit (qué cambió, por qué, impacto).

## 2026-12-17 - Vacantes desaparecieron en web (scope no definido)

- **Tipo:** ui_runtime_error / process_error
- **Síntoma reportado:** en https://daos209.github.io/empleo-tracker-plus/#vacantes no aparecían vacantes (probado también en incógnito).
- **Causa:** al implementar V2-2 (filtro Chile/LATAM vs global) se usó `scope` e `isGlobalOnlyLocation()` en `filteredJobs()` pero un parche parcial dejó fuera sus declaraciones; provocó `ReferenceError` (`scope is not defined` / `isGlobalOnlyLocation is not defined`) y la UI no pudo renderizar.
- **Impacto:** vacantes no visibles en la web.
- **Detección:** reporte de usuario + simulación local de `app.js` con VM/DOM mock.
- **Corrección:** declarar `scope` y agregar `isGlobalOnlyLocation()` en `app.js`; validar con `npm test` + smoke local (VM/DOM mock).
- **Prevención:** después de parches de UI/filtros ejecutar smoke de render (simulación o navegador) además de `node --check app.js`; registrar incidente en error-log.
