# ADR 0002: Metadatos de revisión en pool de candidatos

- **Estado:** Aceptado
- **Fecha:** 2026-12-16

## Contexto
El pool data/candidates.json contenía muchos ítems heredados. Faltaba una forma explícita de marcar revisión/no calce sin borrar evidencia.

## Decisión
Agregar campos opcionales de revisión en candidatos:
- EstadoRevision (pendiente_revision_manual, evisado_sin_calce_prioritario, descartado_*, gregado_a_vacantes)
- NotaRevision
- FechaRevision

La UI muestra tabla/contadores; evisar usa metadata como fuente y keywords como fallback.

## Alternativas consideradas
- Borrar candidatos no calce: pierde trazabilidad.
- Solo notas libres: difícil de filtrar/contar.
- Mover a otro archivo sin estado: ambigüedad.

## Consecuencias
- Positivas: trazabilidad, filtros/contadores claros, sin borrado de historial.
- Costos/riesgos: esquema JSON crece; cambios futuros deben mantener compatibilidad.

## Evidencia / seguimiento
- Datos/UI: data/candidates.json, data/candidates.js, pp.js, index.html.
- Regla: no borrar candidatos por limpieza; clasificar con evidencia/metadatos.