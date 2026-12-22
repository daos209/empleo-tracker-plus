# Plan de reforma: ingreso verificado unificado

- **Estado:** Implementado y aplicado el lote inicial 2026-12-22 (6 vacantes nuevas, `data/jobs.json` pasa de 244 a 250 registros). Sin commit/push.
- **Fecha:** 2026-12-22
- **Decisión estructural:** [`adr/0003-ingreso-verificado-unificado.md`](adr/0003-ingreso-verificado-unificado.md)

## 1. Dilema que resuelve

Antes existían dos listas que se solapaban:

- `data/jobs.json`: tracker de vacantes verificadas (244 registros al iniciar esta reforma; 250 tras aplicar el lote inicial).
- `data/candidates.json`: bandeja de 452 candidatos, usada históricamente para copiar/pegar avisos desde portales y luego "promover" algunos hacia `jobs.json`.

Eso duplicaba el mantenimiento, mezclaba verificación con candidatos sin verificar y hacía que un hallazgo tuviera que copiarse manualmente de un archivo/pestaña a otro. Además, en la búsqueda del 2026-12-22 varias ofertas ya estaban en `jobs.json` y se habrían duplicado si se cargaban sin dedupe.

## 2. Flujo nuevo

```
Búsqueda/revisión con evidencia
        │
        ▼
data/verified-intake/YYYY-MM-DD-<ámbito>.json   (lote ordenado, 1 archivo por fecha/fuente)
        │  node scripts/merge-verified-batch.mjs --input <lote>          (dry-run)
        │  aprobación explícita de la persona -> approved: true
        ▼  node scripts/merge-verified-batch.mjs --input <lote> --apply
data/jobs.json                                   (único tracker canónico de vacantes verificadas)
        │
        ▼
npm run build -> data/*.js -> UI "Vacantes"
```

Flujo legado que queda congelado:

```
daily-scan -> data/candidates.json (historial legado / scan automático)
```

`candidates.json` no se usa para nuevas ofertas verificadas ni como paso obligatorio hacia `jobs.json`. No se borra su historial ni se rompen los workflows/tests existentes.

## 3. Archivos y responsabilidades

| Archivo/carpeta | Rol |
|---|---|
| `data/jobs.json` | Fuente de verdad de vacantes verificadas. Solo se modifica con `--apply` aprobado. |
| `data/verified-intake/` | Lotes JSON de entrada, uno por fecha/fuente/ámbito. Guardan evidencia y quedan como registro de revisión. |
| `scripts/merge-verified-batch.mjs` | Valida, deduplica, previsualiza (dry-run) e incorpora con `--apply`. |
| `reports/verified-merge-latest.json` | Reporte del último dry-run/apply (listos, omitidos, duplicados posibles, ids asignados). |
| `data/candidates.json` | Historial legado/scan automático; sin copia/pega manual de hallazgos verificados. |
| `data/*.js` | Generados por `scripts/build-data.mjs`; nunca editar a mano. |

## 4. Formato del lote

Cada lote es un JSON con:

- `batchId`, `fecha`, `reviewedAt`, `fuente_busqueda`, `approved`, `evidenceReviewed`, `status`, `nota`.
- `items[]`: cada ítem tiene `evidenceReviewed: true`, `evidence: { url, checkedAt, summary }` y `draftJob` con el esquema de vacante (campos faltantes se muestran como `No verificado`).

Campos de clasificación exigidos en `draftJob`: `Cargo`, `Empresa`, `Link original`, `Fuente`, `Estado`, `Match con perfil`, `Ranking`, `Familia de cargo`, `Porcentaje ingreso` (0-100). El script completa el resto con `blankJobDraft` y agrega trazabilidad opcional: `Origen`, `Lote verificado`, `Evidencia revisada el`.

## 5. Guardrails del script

- **Dry-run por defecto.** Sin `--apply` no escribe `data/jobs.json`; solo genera reporte.
- **Aprobación explícita.** Con `--apply` exige `approved: true` y `evidenceReviewed: true` en el lote; si falta, termina con error sin escribir.
- **Evidencia obligatoria.** Cada ítem requiere resumen, URL de evidencia y URL coincidente con `Link original`.
- **Dedupe por URL normalizada** contra `jobs.json` y contra otros ítems del lote (`duplicate_url_existing_job_*`, `duplicate_url_in_batch_or_planned_*`).
- **Posible duplicado por empresa+cargo** (texto normalizado/tokens): solo advertencia `possible_duplicate_company_cargo`, no omite automáticamente.
- **Esquema/enums:** valida estado, match, ranking, familia, porcentaje y campos de inclusión.
- **Empresa:** si la empresa ya existe en `companies.json` (por nombre normalizado), asigna su `Nº empresa` y `Marca`; si no, deja `No verificado` (sin inventar ni crear empresas automáticamente).
- **No hace commit, push, PR, postulación ni contacto.**

## 6. Lote inicial: `data/verified-intake/2026-12-22-ohiggins.json`

Contiene 6 ofertas nuevas revisadas el 2026-12-22 con aviso activo en ChileTrabajos (Rancagua):

| # | Cargo | Empresa | Match/Ranking | Porcentaje |
|---|---|---|---|---|
| 245 | Técnico en Redes y Telecomunicaciones (Bernardo O'Higgins) | GOCAR Ltda. | Alto / A | 76 |
| 246 | Técnico Terreno POS (Bernardo O'Higgins) | GOCAR Ltda. | Medio / B | 58 |
| 247 | Técnico/a de Soporte TI (Mesa de ayuda y terreno) | Servicios Tecnológicos del Sur | Alto / A | 78 |
| 248 | Técnico en Informática | Clínica Visión | Alto / A | 74 |
| 249 | Técnico en Informática con apoyo administrativo | Transporte (confidencial) | Medio / B | 58 |
| 250 | Técnico en Telecomunicaciones (Instalación Domiciliaria) | XR3 | Medio / C | 52 |

Estado del lote: `evidenceReviewed: true`, `approved: true`, `approvedAt: "2026-12-22"`, `status: "aprobado"`. Aplicado a `data/jobs.json` con `--apply` (filas 245-250).

### Ofertas descartadas por ya existir en `jobs.json`

No se incluyen para evitar duplicados:

- SLP Soluciones Informáticas (ID 3645755) → ya en #166.
- GOCAR Técnico Microinformático (ID 3888442) → ya en #180.
- VALIO mesa de ayuda N1/N2 (ID 6160640 / #121 y #131) → ya en el tracker.
- Accenture Soporte Terreno N1/N2 (R00339425) → ya en #29.
- PIKIN Soporte TI (ID 1009937) → ya en #109 (Cerrada).
- Fundación Triangular Inclusiva (ID 3941110) → ya en #123.

Ofertas no incorporadas por no tener verificación suficiente: Ranco Cherries (aviso LinkedIn no abrió) y Ferrostaal (agregador sin detalle verificable). Quedan fuera del lote; no se inventan datos.

## 7. Resultado del dry-run y de la aplicación

Dry-run previo (sin modificar datos):

```bash
node scripts/merge-verified-batch.mjs --input data/verified-intake/2026-12-22-ohiggins.json
```

- `mode=dry-run`, `lotes=1`, `input=6`, `ready=6`, `applied=0`, `skipped=0`.
- `approved=false` en esa previsualización, `evidenceReviewed=true`.
- Sin duplicados de URL ni posibles duplicados por empresa+cargo.
- `data/jobs.json` y `data/candidates.json` no fueron modificados hasta la aprobación.

Aplicación (con aprobación explícita de la persona, 2026-12-22):

```bash
node scripts/merge-verified-batch.mjs --input data/verified-intake/2026-12-22-ohiggins.json --apply
```

- `mode=apply`, `lotes=1`, `input=6`, `applied=6`, `skipped=0`.
- `data/jobs.json`: 244 → 250 vacantes; filas 245-250 con `Origen`, `Lote verificado` y `Evidencia revisada el`.
- `data/candidates.json`: sin cambios (452 candidatos, historial legado).
- Reporte completo: `reports/verified-merge-latest.json`.

## 8. Cómo aplicar futuros lotes (solo con aprobación explícita)

1. Revisar el lote y el reporte dry-run.
2. Si la persona aprueba, cambiar en el lote `"approved": false` a `"approved": true` y `"status": "pendiente_aprobacion"` a `"status": "aprobado"`.
3. Ejecutar:

```bash
node scripts/merge-verified-batch.mjs --input data/verified-intake/<nuevo-lote>.json --apply
npm run validate
npm run gate
```

4. Revisar `git diff` antes de cualquier commit/push. El script no hace commit/push. El lote `2026-12-22-ohiggins.json` ya fue aplicado; si se vuelve a ejecutar, el dedupe omite sus URLs ya existentes.

## 9. Validación y pendientes

- `tests/project.test.mjs` incluye guardrails de la reforma (lote aprobado, evidencia por ítem, dry-run, dedupe, sin auto-postulación/commit) y verifica las 6 vacantes aplicadas (filas 245-250, total 250).
- `npm run gate` debe seguir en verde antes de publicar.
- Resuelto 2026-12-22: **Nuevos hallazgos** fue retirado de la UI; `data/candidates.json` se conserva como historial legado sin mostrarse y `daily-scan.yml` quedó solo manual. La pestaña **Fuentes** (id `diario`) muestra el reporte de fuentes en su propio panel.
