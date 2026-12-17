# Referencias externas (ideas)

> **Propósito:** registrar ideas útiles observadas en proyectos/repos externos para Empleo Tracker+.  
> **No es** plan vigente, backlog aprobado ni fuente de verdad de vacantes/datos.  
> Si una idea se adopta, debe pasar a PLAN-DE-AVANCE.md / ESTADO.md / issue o commit con evidencia.

## Convención
- Una entrada por referencia externa.
- Cada entrada debe indicar: fecha, fuente, qué se observó, ideas aplicables, riesgos/no aplica, y estado.
- No copiar código ajeno sin revisar licencia/compatibilidad.
- No guardar secretos, tokens ni datos personales.

## Entrada 2026-12-17 — sebarocks/theyrethink-ai (README público)

- **Fuente:** https://github.com/sebarocks/theyrethink-ai (solo README público revisado; no se auditó código interno).
- **Tipo:** referencia externa / benchmark de organización de proyecto.
- **Contexto observado:** proyecto de reescritura (FastAPI + SvelteKit) con documentación operativa y control de fases.

### Ideas aplicables a Empleo Tracker+

| Idea | Cómo aplicaría aquí | Prioridad sugerida | Estado |
|---|---|---|---|
| Índice de docs con roles claros | Mantener docs/README.md como mapa canónico (qué leer primero, qué es vigente/histórico). | Alta | Parcial (ya existe; mantener actualizado) |
| Estado por fases con DoD/puertas | En PLAN-DE-AVANCE.md/ESTADO.md, marcar fase, criterio de cierre y evidencia (tests/commit). | Alta | Parcial |
| ADRs (decisiones de arquitectura) | Crear docs/adr/ solo para decisiones estructurales (ej. cache-busting, modelo de candidatos, AI local-first). | Media | Pendiente |
| Runbook de operación/corte | Tener checklist corto para release/publicación GitHub Pages y rollback (backup/restore ya existe). | Media | Parcial |
| Backup/restore ensayado | Mantener respaldo y prueba de restauración documentada (docs/DATOS-Y-RESPALDO.md, eports/). | Alta | Parcial |
| Registro de migraciones/cambios de esquema | Cuando cambie estructura JSON, dejar nota de migración y compatibilidad en docs/ + test. | Media | Parcial |
| Comandos/flujo de arranque claro | Mantener comandos canónicos (
pm test, 
pm run build, etc.) visibles en README/docs. | Alta | Hecho |
| Separación “canónico vs referencia” | Reforzar: data/*.json + eports/verification-log.md son fuente de verdad; MDs son soporte. | Alta | Hecho |

### No aplica / con cuidado
- Stack y complejidad de ese repo (FastAPI, SvelteKit, Docker, migraciones DB) no aplican directamente: este proyecto es **estático** (HTML/CSS/JS + JSON).
- No agregar infraestructura (Docker/DB/backend) sin necesidad real y decisión explícita.
- No copiar estructura de docs sin adaptar; evitar crear carpetas/archivos ambiguos.

### Próxima acción sugerida (si se aprueba)
- [ ] Definir si conviene crear docs/adr/ para decisiones de arquitectura (solo cuando haya una decisión real).
- [ ] Agregar checklist de release/rollback corto en docs/ (nombre propuesto: docs/RELEASE-Y-ROLLBACK.md).

## Evaluación rápida de herramientas OSINT (2026-12-17)

| Herramienta | Qué hace | ¿Sirve en este proyecto? | Regla / cuidado |
|---|---|---|---|
| Sherlock | Busca nombres de usuario en redes sociales. | No. No aporta a verificación de vacantes. | No usar para perfilar personas; no guardar datos personales. |
| theHarvester | OSINT de correos/subdominios/hosts desde fuentes públicas. | Uso puntual posible para identificar canales corporativos públicos de postulación. | No guardar datos personales del usuario. Se puede registrar contacto público útil para buscar trabajo (correo/teléfono corporativo publicado, cargo/nombre público, URL fuente), sin datos privados/sensibles ni dumps masivos. No contacto masivo/automático. |
| SpiderFoot | Automatización OSINT amplia (muchos módulos). | No recomendado (sobrekill). | Alto riesgo de recolectar datos innecesarios/sensibles; fuera de alcance. |

**Decisión del proyecto:** no integrar estas herramientas al flujo automático. Si se usa OSINT, usar solo evidencia pública útil para búsqueda laboral (vacante/empresa/canal de contacto público/cargo público), con fuente, sin datos personales del usuario, sin datos privados/sensibles de terceros y sin dumps masivos sin contexto. Respetar privacidad/ToS.
