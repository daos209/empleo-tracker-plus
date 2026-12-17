# Convención de migración JSON

Aplica cuando cambia la estructura de data/*.json (campos nuevos/renombrados/tipos).

## Reglas
- Compatibilidad primero: preferir campos **adicionales opcionales** antes que renombrar/eliminar.
- No borrar historial/registros por limpieza de esquema.
- Si un campo se vuelve obligatorio, definir default y backfill.
- Actualizar en el mismo cambio:
  - data/*.json (canon)
  - scripts/build-data.mjs si afecta build
  - pp.js / index.html si afecta UI
  - 	ests/project.test.mjs (o test nuevo)
  - docs/REGLAS-DE-DATOS.md / doc relevante

## Checklist mínimo de migración
- [ ] Describir el cambio (qué campo, por qué, default).
- [ ] Aplicar backfill con script reproducible (si aplica).
- [ ] Correr 
pm run build.
- [ ] Correr 
pm test.
- [ ] Registrar decisión en ADR si es estructural.

## Ejemplo aplicado
- 2026-12-16: se agregaron EstadoRevision, NotaRevision, FechaRevision en candidates.json (campos opcionales, sin borrar registros). Ver ADR 0002.