# Registros y coordinación (agentes / análisis / programación)

Objetivo: evitar desorden de archivos y pérdida de contexto. Define dónde registrar, cómo nombrar y cómo coordinar trabajo.

## 1) Fuente de verdad (qué va dónde)

| Tipo de información | Dónde va | No va en |
|---|---|---|
| Vacantes verificadas / estado de postulación | `data/jobs.json` | MD sueltos |
| Empresas | `data/companies.json` | MD sueltos |
| Contactos | `data/contacts.json` | MD sueltos |
| Candidatos/escaneo | `data/candidates.json` | MD sueltos |
| Fuentes | `data/sources.json` + `data/source-report.json` | notas sueltas |
| Evidencia de verificación manual | `reports/verification-log.md` | archivos nuevos por micro-chequeo |
| Errores/incidentes | `reports/error-log.md` | chat solamente |
| Documentación de uso/reglas/planes | `docs/*.md` (solo los listados en `docs/README.md`) | raíz/tmp |
| Borradores temporales | `tmp/` (solo local/temporal) | commits normales |

## 2) Reglas para agentes (coordinar)

Antes de tocar algo:
1. Leer `docs/README.md`, `docs/ESTADO.md`, `docs/PLAN-DE-AVANCE.md`, `docs/REGLAS-DE-DATOS.md`.
2. Confirmar la fuente de verdad (`data/*.json`) antes de proponer cambios.
3. No crear MD nuevos si ya existe el registro destino (usar `verification-log.md` / `error-log.md`).

Al terminar cambios:
1. Registrar evidencia en `reports/verification-log.md` (si hubo verificación/agregado/descartes).
2. Registrar error en `reports/error-log.md` si hubo falla evitable (404, parsing, UI rota, etc.).
3. Actualizar `docs/ESTADO.md` solo cuando cambie el estado real.
4. Actualizar `docs/PLAN-DE-AVANCE.md` solo para backlog/estado de plan (no logs diarios).
5. Correr pruebas/validaciones relevantes antes de push (`node --check app.js`, tests, build según corresponda).

## 3) Reglas para análisis

- Un análisis puntual = 1 archivo: `reports/<tema>-YYYY-MM-DD.md`.
- Debe incluir: fecha, objetivo, fuentes/URLs revisadas, resultado, acción recomendada.
- No duplicar la tabla de vacantes en MD; enlazar `Nº fila`/URL.
- Si el análisis produce un cambio real, el cambio va a `data/*.json` y la evidencia al `verification-log.md`.

## 4) Reglas para programación / UI

- Cambios de UI/lógica: commit separado de cambios de datos cuando sea posible.
- No romper `data/*.json` ni esquema esperado por tests.
- Antes de push: `node --check app.js` + `node --test tests/project.test.mjs` (mínimo).
- Si se toca `data/*.json`, regenerar con `node scripts/build-data.mjs`.
- No agregar secretos, tokens, CVs reales, datos personales o credenciales.

## 5) Naming (nombres claros)

- Docs vigentes: nombre por propósito (`GUIA-DE-USO.md`, `REGLAS-DE-DATOS.md`).
- Planes históricos: marcar “histórico” en el título y listarlos como histórico en `docs/README.md`.
- Reportes puntuales: `tema-YYYY-MM-DD.md` (minúsculas/guiones, sin espacios ambiguos).
- Evitar: `nuevo.md`, `temp2.md`, `final-final.md`, notas sin fecha/contexto.

## 6) Control de desorden

- `tmp/` es zona temporal: no crear ahí documentación oficial.
- Si un archivo en `tmp/` queda útil, moverlo a `docs/` o `reports/` con nombre correcto y agregarlo al índice.
- No crear carpetas nuevas sin actualizar el README/índice correspondiente.
- Si aparece un MD no listado en `docs/README.md` o `reports/README.md`, tratarlo como no oficial hasta clasificarlo.
