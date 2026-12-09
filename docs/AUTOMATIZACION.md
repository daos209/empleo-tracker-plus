# Actualización diaria

## Dos niveles

1. **`daily-scan.mjs`**: scan automático de fuentes y detección de candidatos; no verifica, no añade, no contacta, no auto re-ranking.
2. **`run-daily-opencode.ps1`**: agente verificador diario; solo novedades verificadas; página Notion privada + respaldo local; no toca tracker original; no contacto; no auto-postular.

## Windows diario 08:00

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\schedule-daily.ps1
```

Registra `EmpleoTrackerPlusDaily`. Cancelar `schtasks /Delete /TN EmpleoTrackerPlusDaily /F`. Verificar `schtasks /Query /TN EmpleoTrackerPlusDaily /V /FO LIST`. No `--auto`. No guardar secrets en prompt/script. No test.

## GitHub diario

Workflow `daily-scan.yml`, `cron`, `workflow_dispatch`. Output artifact. Para actualizar sitio verificado: rama + PR + revisión + `npm test`; no auto-merge. No commits/pushes/merges sin autorización. GitHub Pages `pages.yml` republica cuando `main` cambia.

## Contenido diario

- Fuentes revisadas + novedades verificadas + `Sin novedades verificadas`.
- Originales verificados + cerrada/expirada sin borrar + `Ranking=E`, `Porcentaje=0`.
- `Match`, `Ranking`, `Porcentaje` verificado sin auto re-ranking.
- `Match`, `Ranking`, `Porcentaje`, `Salario`, `Renta`, `Salud`, `Seguridad`, `Traslado`, `Alojamiento`, `Viajes`, `Licencia`, `Ajustes`, `Contacto`, `Fuente`: no inventar.
- Inclusión `Sí` vs `No verificado`; evidencia + empleador + tamaño + regla + obligación + credencial + medidas alternativas.
- Condiciones `remoto`, `híbrido`, `presencial`, `noche`, `7x2`, `7x7`, `rotativo`, `faena`, `traslado`, `alojamiento`, `viajes`, `salud`, `seguridad`, `salario`, `renta`, `match insuficiente`, `closed`, `expired`.
- Fuentes `DuocLaboral`, `3M`, `Fundación Descúbreme`, `Empleos Inclusión`, `Empleos Inclusivos`, `Empleos Nexo`, `SENADIS`, `ReIN`, `Fundalurp`, `Incluyeme`, `Jobsora`, `ChileTrabajos`, `Laborum`, `GetOnBoard`, `PwC`, `BNE`, `Corfo`, `SENCE`.
- 7 canales inclusivos verificados (Descúbreme, Empleos Inclusivos, Neo Inclusión/Empleos Nexo, Wazú, Emplea, ExpoInclusión/Incluye Laboral y OMIL Ñuñoa); no auto enviar.
- Bloqueos no closure; conflicto no expira; `No verificado`; `rendering`, `blocked`, `captcha`, `query_limit`, `mcp_missing`, `source_conflict`, `no_matching`, `not_found`.
- Pendientes verificados y acciones manuales.
