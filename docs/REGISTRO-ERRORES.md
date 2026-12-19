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
