# Índice de documentación

Este directorio contiene la documentación operativa del proyecto.  
Regla: si un documento no está listado aquí, es borrador/legacy y debe revisarse antes de usarlo.

## Leer primero (orden)

1. `../README.md` — qué es el proyecto, cómo correrlo y estructura general.
2. `GUIA-DE-USO.md` — uso diario del tracker (UI).
3. `ESTADO.md` — estado real actual (vigente).
4. `PLAN-DE-AVANCE.md` — plan vigente y backlog.
5. `REGLAS-DE-DATOS.md` — reglas de datos (qué se puede registrar y cómo).
- `CONVENCION-MIGRACION-JSON.md` - regla para cambios de esquema en `data/*.json`.
- `adr/` - decisiones de arquitectura/operación (ADRs).

## Documentos por propósito

### Uso y operación
- `GUIA-DE-USO.md` — uso de la UI/pestañas.
- `INSTALACION.md` — instalación/despliegue local.
- `DATOS-Y-RESPALDO.md` — datos, respaldo y restauración.
- `RELEASE-Y-ROLLBACK.md` - checklist de publicación GitHub Pages y rollback.
- `AUTOMATIZACION.md` — escaneo/reportes automáticos (qué hace y qué NO hace).
- `NOTION.md` — uso de Notion/manual sync (sin secretos).

### Reglas y calidad
- `REGLAS-DE-DATOS.md` — reglas de evidencia, estados, inclusión, campos.
- `REGISTROS-Y-COORDINACION.md` — dónde registrar cada cosa, naming, y reglas para agentes/análisis/programación.
- `FUENTES-INCLUSION-LABORAL.md` — fuentes de inclusión laboral (contexto/referencia).

### Contacto / CV / envío
- `CONTACTOS.md` — gestión de contactos y borradores (manual).
- `PLANTILLAS-CV.md` — plantillas CV.
- `../CV_TEMPLATE.md` — plantilla base de CV (raíz; referencia rápida).
- `ENVIO-BORRADORES.md` — borradores de envío (manual; sin auto-envío).

### Planes / análisis (contexto)
- `PLAN-DE-AVANCE.md` — **vigente** (v1.2 en progreso).
- `ESTADO.md` — **vigente** (snapshot de estado).
- `PLAN-IA-OPCION-B-A.md` - plan específico IA (vigente como plan técnico, no ejecutado completo).
- `PLAN-APROBACION-CI-PRS-BOT.md` - registro y plan operativo de aprobación de CI en PRs de `github-actions[bot]` (aprobación manual; opt-in futuro con token).
- `PLAN-REFORMA-INGRESO-VERIFICADOS.md` - reforma de ingreso verificado unificado por lotes (`data/verified-intake/` → `data/jobs.json`), con `data/candidates.json` como historial legado.
- `PLAN-PRODUCTO-ABIERTO.md` - plan v1.7: producto utilizable por cualquier persona (cualquier carrera, oficio, región o necesidad de inclusión), sin perfil único ni PII.
- `PLAN-V1.1.md` — histórico (v1.1 completado).
- `ANALISIS-RADAR-LABORAL.md` — insumo/análisis de referencia (no fuente de verdad de vacantes).
- `REFERENCIAS-EXTERNAS-IDEAS.md` - registro de ideas tomadas de proyectos externos (no plan vigente, no canon de datos).

## Convención

- Canon de vacantes/empresas/contactos/candidatos: `data/*.json` (no Markdown).
- Los `.md` explican, registran evidencia o documentan decisiones; no reemplazan el JSON.
- Si hay conflicto: `data/*.json` + `reports/verification-log.md` > planes/análisis.
- Ver `REGISTROS-Y-COORDINACION.md` antes de crear nuevos MD.
