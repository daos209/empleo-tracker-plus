# Actualización diaria

## Dos niveles

1. **`daily-scan.mjs`**: scan automático de fuentes, detección de candidatos y guardado en `data/candidates.json`; no verifica, no añade a `data/jobs.json`, no contacta, no auto re-ranking.
2. **`run-daily-opencode.ps1`**: agente verificador diario; solo novedades verificadas; página Notion privada + respaldo local; no toca tracker original; no contacto; no auto-postular.

## Windows diario 08:00

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\schedule-daily.ps1
```

Registra `EmpleoTrackerPlusDaily`. Cancelar `schtasks /Delete /TN EmpleoTrackerPlusDaily /F`. Verificar `schtasks /Query /TN EmpleoTrackerPlusDaily /V /FO LIST`. No `--auto`. No guardar secrets en prompt/script. No test.

## GitHub diario

Workflow `daily-scan.yml`, `cron` 2 veces al día (`0 12,0 * * *` UTC, mañana y noche aprox. Chile) + `workflow_dispatch`. Busca en DuocLaboral, 3M, Remotive, Jobicy y fuentes generales; guarda candidatos en `data/candidates.json` y métricas por fuente en `data/source-report.json`; ejecuta `npm test`; crea/actualiza un PR en la rama `auto/daily-scan` con `peter-evans/create-pull-request@v8` (`contents: write` + `pull-requests: write`), sin push directo a `main`. Requiere activar **Allow GitHub Actions to create and approve pull requests** en Settings → Actions → General (ver `docs/INSTALACION.md`). Además, los PRs creados por `github-actions[bot]` requieren que un mantenedor apruebe el run `CI` pendiente (`action_required`) antes de que se ejecute; ver [`PLAN-APROBACION-CI-PRS-BOT.md`](PLAN-APROBACION-CI-PRS-BOT.md). Los candidatos son **sin verificar** y no modifican el tracker. Output artifact 30 días.

### Flujos legados (solo manuales) y verificación

- `auto-triage.yml`, `candidate-pipeline.yml`, `promotables-queue.yml` y `daily-search.yml` usaban el perfil base (TI/soporte/O'Higgins) y quedaron solo con `workflow_dispatch` (**sin cron**) para no automatizar decisiones o búsquedas de una sola persona. No forman parte del flujo vigente de vacantes verificadas.
- El flujo vigente es `data/verified-intake/<lote>.json` → dry-run/`--apply` con `scripts/merge-verified-batch.mjs` → `data/jobs.json` (solo con aprobación humana explícita).
- `ci.yml` ejecuta un dry-run de `merge-verified-batch.mjs` (sin `--apply`) para validar lotes sin escribir el tracker; `daily-scan.yml` sigue siendo el auto-scan de historial legado y tampoco promueve a `jobs.json`.
- La ampliación del scan a todas las ocupaciones/regiones y la neutralización completa de textos/UI siguen en `docs/PLAN-PRODUCTO-ABIERTO.md` (V7).

Manual desde la página: **Actualizar lista programada** relee el último JSON; **Buscar ahora** consulta Remotive/Jobicy desde el navegador (CORS, no guarda); **Ejecutar búsqueda completa en GitHub** abre el workflow (requiere sesión; una página estática no puede lanzar Actions sin token/backend). La CDN de Pages puede cachear hasta ~10 minutos. Para actualizar sitio verificado: rama + PR + revisión + `npm test`; no auto-merge. No commits/pushes/merges sin autorización. No contacto ni auto-postulación.

## Contenido diario

- Fuentes revisadas + novedades verificadas + `Sin novedades verificadas`.
- Originales verificados + cerrada/expirada sin borrar + `Ranking=E`, `Porcentaje=0`.
- `Match`, `Ranking`, `Porcentaje` verificado sin auto re-ranking.
- `Match`, `Ranking`, `Porcentaje`, `Salario`, `Renta`, `Salud`, `Seguridad`, `Traslado`, `Alojamiento`, `Viajes`, `Licencia`, `Ajustes`, `Contacto`, `Fuente`: no inventar.
- Inclusión `Sí` vs `No verificado`; evidencia + empleador + tamaño + regla + obligación + credencial + medidas alternativas.
- Condiciones `remoto`, `híbrido`, `presencial`, `noche`, `7x2`, `7x7`, `rotativo`, `faena`, `traslado`, `alojamiento`, `viajes`, `salud`, `seguridad`, `salario`, `renta`, `match insuficiente`, `closed`, `expired`.
- Fuentes `DuocLaboral`, `3M`, `Remotive API`, `Jobicy LATAM API`, `Fundación Descúbreme`, `Empleos Inclusión`, `Empleos Inclusivos`, `Empleos Nexo`, `SENADIS`, `ReIN`, `Fundalurp`, `Incluyeme`, `Jobsora`, `ChileTrabajos`, `Laborum`, `GetOnBoard`, `PwC`, `BNE`, `Corfo`, `SENCE`.
- Candidatos diarios: `data/candidates.json` (`Estado=Candidato sin verificar`, `Ley inclusión=No verificado`, `Match=No evaluado`, `Ranking=No verificado`, `Porcentaje ingreso=null`). Separados del tracker; no auto match/ranking; no auto postular.
- 7 canales inclusivos verificados (Descúbreme, Empleos Inclusivos, Neo Inclusión/Empleos Nexo, Wazú, Emplea, ExpoInclusión/Incluye Laboral y OMIL Ñuñoa); no auto enviar.
- Bloqueos no closure; conflicto no expira; `No verificado`; `rendering`, `blocked`, `captcha`, `query_limit`, `mcp_missing`, `source_conflict`, `no_matching`, `not_found`.
- Pendientes verificados y acciones manuales.

## Cierre y no-loop

El avance de la versión se mide por criterios P0, no por tiempo. La búsqueda diaria es un loop operativo continuo, separado del loop de construcción finito. El cierre de v1.0 está en [`PLAN-DE-AVANCE.md`](PLAN-DE-AVANCE.md) y el cierre de v1.1 en [`PLAN-V1.1.md`](PLAN-V1.1.md).
