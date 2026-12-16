# Índice de reportes

Reportes y registros operativos. No son la fuente de verdad de vacantes (la fuente de verdad es `data/jobs.json`).

## Qué es cada archivo

### Registros (append-only / operativos)
- `verification-log.md` — **registro principal** de verificaciones/manual checks (evidencia, qué se agregó/descartó/cambió).
- `error-log.md` — registro de errores/incidentes (404, JS roto, etc.) y prevención.

### Seguimiento
- `company-scope-review.md` — cola de revisión de alcance geográfico de empresas (heurística; requiere evidencia oficial).
- `job-search-latest.md` — resumen de última búsqueda/escaneo (generado/utilitario).
- `empresas-objetivo-2026-12-13.md` — análisis puntual (no canónico).
- `verificacion-candidatos-2026-12-12.md`, `verificacion-candidatos-2026-12-13.md` — lotes puntuales de verificación.

### Diarios
- `daily/YYYY-MM-DD.md` — reportes diarios de escaneo/estado.

### Notas preservadas
- `notes/` — análisis/notas puntuales rescatadas (contexto histórico). Ver `notes/README.md`.

## Reglas

- Nuevas verificaciones manuales: agregar línea/entrada en `verification-log.md` (no crear un MD nuevo por cada chequeo menor).
- Crear un MD nuevo en `reports/` solo para análisis puntual con nombre claro: `tema-YYYY-MM-DD.md`.
- No pegar datos sensibles (credenciales, tokens, datos personales/CV).
- Si un reporte contradice datos, gana la evidencia registrada y el JSON actualizado.
