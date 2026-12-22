# Datos, fuentes y respaldo

## Archivos

| Archivo | Contenido |
|---|---|
| `data/jobs.json` | 250 vacantes verificadas. |
| `data/companies.json` | 474 empresas. |
| `data/contacts.json` | Contactos y canales inclusivos verificados con fuente y correo. |
| `data/candidates.json` | Historial legado de candidatos **sin verificar**; sin vista en la UI desde 2026-12-22. |
| `data/source-report.json` | Métricas por fuente: candidatos, errores, bloqueos y última ejecución. |
| `data/status.json` | Estado de avance y porcentaje listo para uso. |
| `data/sources.json` | Fuentes del scan. |
| `data/*.js` | Copias generadas para el navegador. |

No incluir datos personales, CV, teléfono, correo personal, dirección, foto ni credenciales.

## Fuentes

El scan revisa, entre otras:

- DuocLaboral: ofertas, prácticas y otros.
- 3M Workday.
- Remotive API.
- Jobicy LATAM API.
- Fuentes generales e inclusivas.
- 7 canales inclusivos verificados.

Una fuente bloqueada o sin coincidencias no se marca como cerrada. Ver [`AUTOMATIZACION.md`](AUTOMATIZACION.md) para el detalle y los bloqueos.

## Incorporar una vacante verificada

1. Abrir el original y confirmar vigencia.
2. Verificar cargo, empresa, empleador legal, ubicación, modalidad, condiciones, salario/renta, requisitos, salud, seguridad, traslado, alojamiento y viajes.
3. Revisar duplicado por `Link original`.
4. Completar los campos con evidencia; lo faltante queda `No verificado`.
5. Evaluar `Match`, `Ranking`, `Familia` y `Porcentaje` sin auto re-ranking.
6. Revisar inclusión solo con evidencia completa.
7. Ejecutar `npm run build` y `npm test`.
8. Crear un PR revisado; no hacer merge automático.

No inventar datos ni modificar el tracker para forzar un resultado.

## Respaldo

```sh
npm run backup
```

Crea `backups/YYYY-MM-DD/` con:

- `jobs.json`, `companies.json`, `contacts.json`, `candidates.json`, `source-report.json`;
- `jobs.csv`, `companies.csv`, `contacts.csv`, `candidates.csv`;
- `jobs.md`;
- `Final_Table.md`, `Final_Table_Short.md`.

No borrar cerradas/expiradas. No modificar originales. Notion es fuente principal si se usa; este proyecto es respaldo e interfaz estática. Ver [`NOTION.md`](NOTION.md).

## Actualización diaria y verified-intake

- Scan legado: `.github/workflows/daily-scan.yml` **solo manual** (`workflow_dispatch`, sin cron desde 2026-12-22).
- Local: `npm run scan` (legado, historial sin UI).
- Reporte de fuentes: `npm run report:sources`; visible en la pestaña **Fuentes** (id `diario`).
- Vacantes verificadas: `data/verified-intake/<lote>.json` → dry-run/`--apply` con `scripts/merge-verified-batch.mjs` (solo con evidencia revisada y confirmación explícita); `ci.yml` valida con dry-run sin aplicar.
- Windows/OpenCode: ver [`AUTOMATIZACION.md`](AUTOMATIZACION.md).

El scan legado guarda candidatos sin verificar y métricas de fuentes; no modifica `jobs.json`, no asigna match/ranking/porcentaje, no contacta y no postula. No existe auto-promoción a `data/jobs.json`.
