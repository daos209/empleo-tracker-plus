# Informe del plan (Empleo Tracker+)

Fecha: 2026-12-18
Fuente: `docs/PLAN-DE-AVANCE.md`

## Resumen
Plan de cierre/operación del tracker (Chile + remoto/LATAM, TI/Adyacente/No TI) con enfoque en evidencia, privacidad y cumplimiento TOS (sin bypass/captcha/login automatizado).

## Avance (%)
| Área | % | Nota |
|---|---:|---|
| v1.0 | 100% | Cerrada |
| v1.1 | 100% | Cerrada |
| v1.2 (alcance planificado/manual) | 100% | 10/10 |
| Inclusión (decisión documentada) | 100% | 165/165; incluye overrides manuales documentados |
| Revisión browser fuentes activas (lote) | 100% | Fuentes activas revisadas; alertas/correos nuevos = flujo continuo |
| TOS/automatización segura | 100% | Revisión operativa completa; revalidar si cambian |
| V2-4 Notion auto-sync | 0% | Bloqueado por token/MCP write |

## P0 (definición de listo v1.0)
11/11 completados: datos mínimos, filtros, sin secretos/PII, UI usable, Pages, scan diario, docs, tests/backup, release v1.0.0.

## Operación actual
- Revisión manual-asistida por browser disponible (usuario inicia sesión; sin credenciales por agente; sin bypass).
- Nuevos links/alertas: investigar -> agregar/cerrar solo con evidencia.
- Fallos externos (404/403/JS/redirect/login/DOM/cierre/etc.): caso a caso, registrar evidencia/fecha, no asumir.
- Caso excepcional (confidencial no verificable): se puede cerrar con nota/evidencia y decisión usuario; no borrar; no inventar inclusión.

## TOS
- Revisión operativa completa (2026-12-18). No asesoría legal.
- Revalidar cuando haya señal/necesidad (bloqueo/cambio API-HTML/cambio legal/antes de automatizar).
- Evidencia en `reports/tos-review.md`; decisión en `data/sources.json`.

## Bloqueos
- V2-4 Notion auto-sync: pendiente de token/MCP write (modo manual/CSV).
