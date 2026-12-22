# Plan y ejecución — Mover candidatos (Nuevos hallazgos) a Vacantes

> **Histórico / retirado (2026-12-22):** la vista **Nuevos hallazgos** y sus botones de promoción local, exportación de aprobados y búsqueda en vivo fueron retirados de la UI. Los scripts legados se conservan por trazabilidad. El flujo vigente es `data/verified-intake/` → `scripts/merge-verified-batch.mjs`. Ver `PLAN-PRODUCTO-ABIERTO.md`.

**Fecha:** 2026-12-21  
**Estado:** ejecutado y verificado en navegador real (`http://localhost:4173`).  
**Alcance:** movimiento rápido y reversible de hallazgos a Vacantes en la UI, exportación de aprobados para persistir con trazabilidad y corrección de errores de render que bloqueaban el flujo.

## 1. Diagnóstico (qué pasaba)

1. **"Nuevos hallazgos" estaba roto al abrirse:** `switchSubtab('nuevos')` llamaba a `renderMixedTable()`, una tabla mixta experimental que lanzaba
   `ReferenceError: Cannot access 'combinedCandidates' before initialization` (variable local con el mismo nombre que la función) y además usaba
   variables/helpers inexistentes (`cFamilia`, `cArea`, `reviewStateOfCandidate`, `Nº fila` en candidatos). El subtab quedaba mostrando la tabla de Vacantes o una vista incompleta.
2. **No existía acción para mover un candidato a Vacantes:** candidatos y vacantes son ofertas de trabajo, pero el candidato está "sin verificar" y la vacante es verificada.
   El único camino era CLI (`build-promotables` -> `build-promote-drafts` -> `approved.json` -> `apply-promotions.mjs`), lento para mover 1 o pocos hallazgos.
3. **La promoción no cerraba el ciclo:** `scripts/apply-promotions.mjs` agregaba la vacante pero no marcaba al candidato de origen como `Promovido`;
   había que ejecutar aparte `mark-promoted-candidates.mjs`, dejando el hallazgo visible en Nuevos hallazgos (el "detalle" del desarrollo).
4. **El detalle de vacante (`renderDetail`) fallaba:** usaba `contratoBadgeClass()`, `expiryLabel()` y `daysUntil()` sin definirlas (regresión desde `d049948`),
   así que abrir "Ver" en cualquier vacante lanzaba `ReferenceError` y no se podía revisar la evidencia desde la UI.
5. **ID duplicado** `candidate-live-status` en `index.html` (dos elementos con el mismo id): el estado se escribía solo en el primero.

## 2. Plan (fases)

- **Fase A — Reparar la vista Nuevos hallazgos:** retirar la tabla mixta rota y usar la tabla de candidatos (`renderCandidates()` sobre `#candidate-list`)
  en `switchSubtab`, inicialización y hash `#nuevos`. Verificar 0 errores de consola y que el contador del subtab coincida.
- **Fase B — Mover a Vacantes (local, reversible):** botón `Mover a Vacantes` por candidato.
  - Convierte el candidato a vacante con esquema válido: `Estado=Por revisar`, `Cerrada=false`, `Ranking=E`, `Porcentaje ingreso=0`, `Match=No evaluado`,
    `Ley inclusión/Mención/Norma=No verificado`, `Notas` con aviso de no verificado y `Origen=Promovido desde Nuevos hallazgos`.
  - Se guarda solo en `localStorage` (`empleo-tracker-local-promotions-v1`) y se fusiona en memoria con `jobs`: aparece en Vacantes con badge **Promovido local · Por revisar** y contador de promovidas locales.
  - Si la URL ya existe en Vacantes, **no duplica**: marca el hallazgo como promovido local apuntando a la vacante existente.
  - Reversible con **Quitar (local)** en la fila, **Quitar promoción local** en el detalle, o **Quitar promovidos locales** en Nuevos hallazgos.
  - `localStorage`: `empleo-tracker-candidate-state-v1` guarda `promoted/promotedTo/promotedAt` para ocultar el hallazgo de Nuevos hallazgos.
- **Fase C — Persistir con evidencia y trazabilidad:** botón **Exportar aprobados JSON** descarga `empleo-tracker-promovidos-approved.json` compatible con
  `apply-promotions.mjs`. Al aplicar con `--apply`, el script agrega la vacante a `data/jobs.json` y marca el candidato de origen en `data/candidates.json`
  (`EstadoCandidato=Promovido`, `PromovidoAVacanteId`, `PromovidoEl`) sin borrar historial.
- **Fase D — Reparar detalle y duplicados HTML:** definir `contratoBadgeClass`, `daysUntil`, `expiryLabel`; quitar `candidate-live-status` duplicado; actualizar ayuda visible.
- **Fase E — Pruebas y documentación:** test unitario de `candidateToJobDraft` y de wiring UI/script; probar en navegador real; actualizar runbook, registro de errores y gate.

## 3. Ejecución (archivos)

- `app.js`
  - Eliminada la tabla mixta rota; `Nuevos hallazgos` usa `renderCandidates()`.
  - Bloque de promoción local: `candidateToLocalJob`, `promoteCandidateToJob`, `findJobByCandidateUrl`, `renderLocalPromotionsNote`, `removeLocalPromotion`,
    `clearLocalPromotions`, `exportPromotedApprovedJson`, `hydrateLocalPromotions`; fusión/depuración al cargar si la URL ya fue publicada.
  - `combinedCandidates()` excluye hallazgos con promoción local; `renderJobs()` muestra badge/fila local, "Quitar (local)" y contador de locales; `renderDetail()` agrega "Quitar promoción local".
  - Helpers de detalle restaurados: `contratoBadgeClass`, `daysUntil`, `expiryLabel`.
- `index.html`
  - `#subtab-nuevos`: botones `#export-promoted-approved` y `#clear-local-promotions`, párrafo `#local-promotions-note`, ayuda de "Mover a Vacantes"; eliminado id duplicado.
- `styles.css`
  - Estilos de fila promovida local, badge y botón primario en acciones (claro/oscuro).
- `scripts/lib/candidate-job-schema.mjs`
  - Nueva función exportada `candidateToJobDraft(candidate, { today, id, fila })` con mapeo equivalente al de la UI y valores válidos para validación.
- `scripts/apply-promotions.mjs`
  - Con `--apply`, marca al candidato de origen (`sourceCandidateUrl` / URL del borrador) como `Promovido` con `PromovidoAVacanteId` y `PromovidoEl`; dry-run no escribe datos.
  - Reporte incluye `wouldMarkCandidates`, `candidatesMarked`, `candidateMarks`.
- `tests/project.test.mjs`: nuevo test de mapeo, UI, helpers y marcado de candidato.
- `docs/RUNBOOK-CANDIDATE-PIPELINE.md`: ruta rápida UI + comandos.
- `docs/REGISTRO-ERRORES.md`: registro de ambos errores de render.

## 4. Reglas respetadas

- **Sin auto-promoción:** mover en la UI no toca `data/jobs.json` ni publica; es local y reversible. La persistencia requiere exportar aprobados y ejecutar `--apply` con confirmación explícita.
- **Evidencia primero:** la vacante local queda `Por revisar`, con badge visible y nota de "candidato sin verificar"; el detalle mantiene enlace Original y campos `No verificado` (no se inventan salario, fechas, ley ni match).
- **Sin duplicados:** si la URL ya está en Vacantes no se crea otra vacante; se enlaza el hallazgo a la existente.
- **Trazabilidad:** se conserva el historial del candidato; al aplicar se marca `EstadoCandidato`, `PromovidoAVacanteId`, `PromovidoEl`.
- **Sin auto-postulación, contacto automático, n8n/Make, bypass ni envíos.** Sin commit/push sin aceptación explícita.

## 5. Verificación realizada

- **Navegador real (Chrome, `http://localhost:4173`), 0 errores de consola:**
  - `Nuevos hallazgos`: 8 candidatos visibles, botón "Mover a Vacantes" por fila, subtab `Verificadas (244)` / `Nuevos hallazgos (8)`.
  - Mover 1: candidato desaparece de Nuevos hallazgos (7), Vacantes pasa a 245 con `L1`, badge "Promovido local · Por revisar", fila resaltada, contador "1 promovida local", nota y botones Exportar/Quitar habilitados.
  - Recarga: persiste (245 / 1 local, 7 hallazgos) desde `localStorage`.
  - Detalle de vacante normal y de vacante local: abren sin errores; el local ofrece "Quitar promoción local".
  - "Quitar (local)" y "Quitar promoción local" devuelven 244 / 8 y limpian `localStorage`.
  - Mover 2 y **Quitar promovidos locales**: vuelve a 244 / 8 y deshabilita Exportar/Quitar.
  - **Exportar aprobados JSON**: descarga `empleo-tracker-promovidos-approved.json` (1 item, `approved:true`, `evidenceReviewed:true`, `sourceCandidateUrl`, `draftJob`).
- **CLI (dry-run real):** `node scripts/apply-promotions.mjs --input <descargado>` -> `mode=dry-run input=1 ready=1 applied=0 skipped=0`; sin escritura.
- **CLI (`--apply` en copia temporal aislada):** 244 -> 245 vacantes, candidato `Operations Specialist` pasa a `EstadoCandidato=Promovido`, `PromovidoAVacanteId=245`, `PromovidoEl=2026-12-21`; `validate-data` mantiene 28 advertencias no bloqueantes y 0 errores nuevos.
- **Gate:** `npm run gate` (25 -> 26 tests) — ver `gate-output.txt`.

## 6. Uso diario

1. **Vacantes -> Nuevos hallazgos** -> revisar el original -> **Mover a Vacantes** (rápido, local, reversible).
2. Al revisar evidencia, **Exportar aprobados JSON**.
3. Confirmar y aplicar: `node scripts/apply-promotions.mjs --input <archivo> --apply`.
4. `npm run gate` y, solo con aceptación explícita, commit/push.
