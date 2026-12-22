# ADR 0003: Ingreso verificado unificado por lotes

- **Estado:** Aceptado
- **Fecha:** 2026-12-22

## Contexto
El proyecto tenía dos listas paralelas: `data/jobs.json` (vacantes verificadas) y `data/candidates.json` (bandeja de candidatos). En la práctica, `candidates.json` se usó como lugar de copia/pega manual desde portales y también como origen de una "promoción" hacia `jobs.json`. Eso produjo:

- duplicados y doble mantenimiento entre hallazgos y vacantes;
- verificación registrada en dos esquemas distintos;
- riesgo de copiar/pegar datos incompletos o sin evidencia;
- confusión sobre cuál archivo era la fuente de verdad.

La búsqueda manual del 2026-12-22 confirmó el problema: varias ofertas encontradas ya estaban en `jobs.json` (por ejemplo #166, #180, #121/#131, #29, #123) y otras seis eran nuevas.

## Decisión
Unificar el ingreso de vacantes verificadas en un solo tracker canónico y separar solo los **lotes de entrada**, no los esquemas:

1. **`data/jobs.json`** sigue siendo el único tracker canónico de vacantes verificadas. No se edita a mano para agregar filas nuevas.
2. **`data/verified-intake/YYYY-MM-DD-<ámbito>.json`** contiene lotes ordenados de ofertas ya revisadas, con evidencia por ítem. Es un archivo de entrada trazable, no una segunda lista de vacantes.
3. **`scripts/merge-verified-batch.mjs`** valida, deduplica por URL normalizada y detecta posibles duplicados por empresa+cargo, asigna `id` y `Nº fila` solo al aplicar, y con `--apply` incorpora al tracker. Es dry-run por defecto.
4. **`data/candidates.json`** queda congelado como historial legado/scan automático: no recibe nuevas ofertas verificadas por copia/pega manual ni se usa como fuente principal de verificación. No se borra historial.
5. Los hallazgos verificados se unen a vacantes **por lote y script**, no copiando entre pestañas ni promoviendo silenciosamente.

## Reglas de seguridad
- `--apply` exige `approved: true` y `evidenceReviewed: true` en el lote, además de evidencia (URL + resumen) y validaciones por ítem.
- El lote inicial queda con `approved: false` hasta que la persona revisa y aprueba explícitamente.
- No auto-postular, no contactar, no inventar campos; lo faltante queda `No verificado`.
- No se eliminan registros para "limpiar"; los duplicados se omiten o se reportan.

## Alternativas consideradas
- **Seguir copiando/pegando directo a `jobs.json`:** mantiene el riesgo de duplicados y errores de esquema.
- **Convertir `candidates.json` en el tracker único:** rompe la separación entre scan automático sin verificar y vacante verificada, y obliga a migrar 452 registros históricos.
- **Eliminar `candidates.json`:** pierde historial y rompe workflows/tests de scan automático.
- **Varios archivos con esquemas distintos por fuente:** vuelve a crear el dilema de dos listas y complica deduplicar.

## Consecuencias
- **Positivas:** una sola fuente de verdad (`data/jobs.json`), ingreso ordenado por lotes, dedupe centralizado, evidencia por oferta, trazabilidad de qué lote agregó cada vacante y menos copia/pega manual.
- **Costos/riesgos:** hay que mantener el esquema de lotes y la validación; `candidates.json` permanece como legado y la UI de Nuevos hallazgos no se modifica en esta fase.
- **Seguimiento:** ver `docs/PLAN-REFORMA-INGRESO-VERIFICADOS.md` y `scripts/merge-verified-batch.mjs`.
