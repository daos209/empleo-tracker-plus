# ADR 0001: Cache busting automático en build/publicación

- **Estado:** Aceptado
- **Fecha:** 2026-12-16

## Contexto
GitHub Pages/navegadores podían servir JS/CSS viejo tras un push, causando que usuarios vieran una versión desactualizada (ej. errores ya corregidos).

## Decisión
- scripts/build-data.mjs genera data/*.js y actualiza referencias en index.html con ?v=<hash> basado en contenido.
- El flujo normal usa 
pm run build / 
pm test (que incluye build).
- No se editan manualmente los ?v= salvo emergencia.

## Alternativas consideradas
- Cache busting manual: propenso a olvido.
- Desactivar cache por headers: no controlable en GitHub Pages simple.
- Cambiar a framework/bundler: complejidad innecesaria para proyecto estático.

## Consecuencias
- Positivas: reduce riesgo de JS viejo en GitHub Pages; release más reproducible.
- Costos/riesgos: index.html cambia en builds; hay que commitearlo junto a data/*.js.

## Evidencia / seguimiento
- Implementación: scripts/build-data.mjs, package.json (uild/	est).
- Verificación: 
pm test incluye build + 
ode --check app.js + tests.