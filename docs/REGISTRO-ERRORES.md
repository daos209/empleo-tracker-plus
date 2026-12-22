# Registro de errores (dev/prod)

Objetivo: registrar errores para evitar repetición en desarrollo y producción.

## Cómo usar
- Registrar apenas se detecte un error o regresión.
- Incluir causa raíz y prevención concreta.
- Enlazar commit/PR/archivo afectado.

## Plantilla
- **Fecha:**
- **Entorno:** dev / prod / ambos
- **Síntoma:**
- **Causa raíz:**
- **Impacto:**
- **Fix aplicado:**
- **Prevención (regla/check):**
- **Archivos relacionados:**
- **Commit/PR:**
- **Estado:** abierto / mitigado / cerrado

## Errores registrados

### 2026-12-19 — URLs 404 por rutas inventadas (GetOnBrd/ChileTrabajos)
- **Entorno:** dev
- **Síntoma:** webfetch devolvió 404 en rutas supuestas (`/trabajos/informatica/remoto`, `/empleos/soporte-tecnico`, etc.).
- **Causa raíz:** se asumió patrón de URL sin validar en el sitio real.
- **Impacto:** pérdida de tiempo y riesgo de omitir fuentes correctas.
- **Fix aplicado:** verificación en navegador/búsqueda del sitio y registro de URLs reales.
- **Prevención (regla/check):** no asumir rutas; usar buscador/filtros del sitio; registrar en `reports/url-patterns.md`.
- **Archivos relacionados:** `reports/url-patterns.md`, `.opencode/agents/investigador.md`
- **Commit/PR:** `a194996`
- **Estado:** mitigado

### 2026-12-19 — Duplicados al agregar vacantes sin revisar existentes
- **Entorno:** dev
- **Síntoma:** se intentaron agregar 2 vacantes ya existentes.
- **Causa raíz:** no se validó duplicado por URL/ID antes de insertar.
- **Impacto:** riesgo de duplicados en tracker.
- **Fix aplicado:** se detectó por test/validación y se revirtió.
- **Prevención (regla/check):** revisar duplicado por `Link original`/ID antes de agregar; correr `npm test`.
- **Archivos relacionados:** `data/jobs.json`, `tests/project.test.mjs`
- **Commit/PR:** (sin commit; revertido local)
- **Estado:** cerrado

## 2026-12-19 - Nuevos hallazgos no mostraba candidatos (ReferenceError)
- **Síntoma:** la tabla "Nuevos hallazgos" no mostraba trabajos.
- **Causa raíz:** en `prelimMatchForCandidate()` se llamó `tokenizeTerms()` (no existe en `app.js`), provocando `ReferenceError` y cortando el render de candidatos.
- **Fix:** reemplazado por split local (`String(q).toLowerCase().trim().split(/\s+/)`).
- **Prevención:** al agregar helpers nuevos, verificar que existan en `app.js`; probar en navegador la pestaña Nuevos hallazgos; considerar test DOM/smoke para `renderCandidates()`.

## 2026-12-19 - normalizeModality faltante en daily-scan.mjs
- **Síntoma:** riesgo de `ReferenceError` en scan Arbeitnow cuando el job no es remoto.
- **Causa raíz:** se usaba `normalizeModality()` sin definirla.
- **Fix:** se agregó helper `normalizeModality()`.
- **Prevención:** `node --check` en scripts tocados + revisar referencias a helpers antes de usar.

### 2026-12-21 — Nuevos hallazgos roto por tabla mixta experimental (`renderMixedTable`)
- **Entorno:** dev/prod (UI estática)
- **Síntoma:** al pulsar el subtab **Nuevos hallazgos** la consola mostraba `ReferenceError: Cannot access 'combinedCandidates' before initialization` y la vista no renderizaba la tabla de candidatos.
- **Causa raíz:** `renderMixedTable()` declaraba `const combinedCandidates = combinedCandidates();` (auto-sombra en TDZ) y usaba variables/helpers inexistentes (`cFamilia`, `cArea`, `reviewStateOfCandidate`). Además escribía en `#jobs-body` (panel oculto de Verificadas) en vez de `#candidate-list`.
- **Impacto:** no se podía revisar ni mover hallazgos desde la UI.
- **Fix aplicado:** retirada la tabla mixta; `switchSubtab`, init y hash `#nuevos` usan `renderCandidates()` sobre `#candidate-list`.
- **Prevención (regla/check):** test que prohíbe `renderMixedTable` en `app.js`; verificar el subtab en navegador real con 0 errores de consola.
- **Archivos relacionados:** `app.js`, `index.html`, `tests/project.test.mjs`, `docs/PLAN-MOVER-CANDIDATOS-A-VACANTES.md`
- **Commit/PR:** (sin commit; pendiente de aceptación)
- **Estado:** cerrado

### 2026-12-21 — Detalle de vacante sin helpers (`contratoBadgeClass`, `expiryLabel`, `daysUntil`)
- **Entorno:** dev/prod (UI estática)
- **Síntoma:** pulsar **Ver** en cualquier vacante lanzaba `ReferenceError: contratoBadgeClass is not defined` y el diálogo no se abría.
- **Causa raíz:** `renderDetail()` usaba `contratoBadgeClass`, `expiryLabel` y `daysUntil` desde `d049948` sin definirlas en `app.js`.
- **Impacto:** no se podía revisar el detalle/evidencia de una vacante ni quitar una promoción local desde el detalle.
- **Fix aplicado:** helpers definidos en `app.js` (badge de contrato, días hasta expiración y etiqueta de expiración).
- **Prevención (regla/check):** test que exige las definiciones; prueba de apertura del detalle normal y local en navegador real.
- **Archivos relacionados:** `app.js`, `tests/project.test.mjs`
- **Commit/PR:** (sin commit; pendiente de aceptación)
- **Estado:** cerrado
