# Reglas de datos

## Campos y valores

- `Match con perfil`: `Alto`, `Medio`, `Bajo`, `No evaluado`.
- `Ranking`: `A`, `B`, `C`, `D`, `E`.
- `Familia de cargo`: `TI`, `Adyacente`, `No TI`, `No evaluado`.
- `Porcentaje ingreso`: `0–100`, **heurístico, no probabilidad empírica**.
- `Estado`: `Abierta`, `Por revisar`, `Postulada`, `En proceso`, `Cerrada`, `Expirada`, `Descartada`.
- `Ley inclusión`: `Sí`, `No`, `No verificado`, `No aplica`.

- `Mención inclusión en oferta`: `Sí`, `No`, `No verificado`.
- `Norma/ley mencionada`: `No mencionada`, `No verificado`, `Ley 21.015`, `Ley 21.690`, `Ley 21.275`, `Otra` (separar con `;` si hay varias).

## Reglas de cierre

- `Cerrada`, `Expirada` y `Descartada`: `Ranking=E`, `Porcentaje=0`, no borrar.
- Conservar link, fuente, fecha e historial.
- No borrar cerradas/expiradas para “limpiar” la tabla.
- Un error, bloqueo, captcha, 403, 404 o resultado vacío **no es cierre ni expiración**.
- La ausencia de una vacante en una fuente no prueba que esté cerrada.

## `No verificado` no es `No`

- `No verificado` significa que falta evidencia, no que la condición sea negativa.
- La ausencia de etiqueta de inclusión no excluye una oferta.
- No usar inclusión como filtro obligatorio para buscar.
- No convertir un dato faltante en `No` para completar una tabla.

## Inclusión y Ley N°21.015

`Ley inclusión=Sí` solo con evidencia verificada de:

- empleador legal identificado;
- tamaño del empleador;
- regla aplicable;
- obligación legal;
- **Credencial de Discapacidad vigente** cuando corresponda;
- Ley N°21.015, artículo 157 bis;
- empleador legal con 100+ trabajadores;
- 1 % de personas con discapacidad o asignatarias de pensión de invalidez;
- medidas alternativas verificadas.

No sumar grupo, marca, franquicia o contratistas para alcanzar el tamaño. Un canal inclusivo no prueba `Ley inclusión=Sí` para un empleador.

## No inventar

No inventar salario, renta, contacto, match, ranking, porcentaje, cierre, expiración, seniority, tipo de contrato, licencia, salud, seguridad, traslado, alojamiento, viajes, movilidad, ajustes, empleador legal, marca, requisitos, fuente ni postulación.

Si falta un dato: `No verificado`.

## Integridad

- `Nº fila` y `Nº empresa` contiguos; en el respaldo actual: `1–107` y `1–222`.
- Conservar `Nº fila`, `Nº empresa`, `Cerrada`, `Expirada`, `Match`, `Ranking` y `Porcentaje`.
- No duplicar `Link original`.
- No renumerar para ocultar huecos.
- No agregar registros de prueba.
- No hacer auto re-ranking.
- No modificar el tracker verificado para “hacer que pase” un test.

## Contacto y postulación

- No auto-postular.
- No contacto automático.
- No scraping de LinkedIn.
- No editar el perfil de LinkedIn.
- No `n8n`, `Make`, SMTP automático ni envío masivo.
- No enviar correos, WhatsApp ni formularios desde la página.
- La persona revisa y decide manualmente.
- - No incluir datos personales del usuario (CV, teléfono, correo personal, dirección, foto, documentos, credenciales).
- No guardar secretos/tokens.
- Sí se puede guardar información pública útil para buscar trabajo (URLs de vacantes/empresas, canales corporativos de postulación publicados por la empresa, nombres de empresa/cargo, ubicación laboral, requisitos y evidencia).
- Datos de terceros para búsqueda laboral: permitido solo si son públicos y relevantes (ej. nombre/cargo público, correo/teléfono corporativo publicado para contacto laboral, URL de perfil/empresa pública, canal RRHH). Guardar con fuente.
- No guardar datos sensibles/privados de terceros (dirección personal, documentos, datos no públicos) ni dumps masivos sin contexto laboral.

## Candidatos diarios

- `data/candidates.json` es una bandeja separada de `data/jobs.json`.
- `Estado=Candidato sin verificar`.
- `Ley inclusión=No verificado`.
- `Match=No evaluado`.
- `Ranking=No verificado`.
- `Porcentaje ingreso=null`.
- No se agregan automáticamente al tracker.
- No se contacta ni postula desde un candidato.

Ver también [`AUTOMATIZACION.md`](AUTOMATIZACION.md) y [`PLAN-DE-AVANCE.md`](PLAN-DE-AVANCE.md).

## Ingreso de vacantes verificadas (reforma 2026-12-22)

- `data/jobs.json` es el único tracker canónico de vacantes verificadas.
- Las ofertas nuevas ya revisadas se guardan en lotes ordenados bajo `data/verified-intake/YYYY-MM-DD-<ámbito>.json`, con `evidence` (URL, fecha y resumen) por ítem. No se copian/pegan a mano en `data/candidates.json`.
- `scripts/merge-verified-batch.mjs` es dry-run por defecto. Con `--apply` solo escribe si el lote tiene `approved: true` y `evidenceReviewed: true`, cada ítem tiene evidencia y pasa validaciones/dedupe por URL normalizada; los posibles duplicados por empresa+cargo se reportan como advertencia. Asigna `id` y `Nº fila` solo al aplicar.
- Campos opcionales de trazabilidad en la vacante: `Origen`, `Lote verificado`, `Evidencia revisada el`.
- `data/candidates.json` queda congelado como historial legado/scan automático: no recibe ofertas verificadas por copia/pega manual ni se usa como fuente principal de verificación. No se borra historial.
- Si falta un dato, usar `No verificado`; no inventar requisitos, fechas, renta, inclusión ni empresa.
- No auto-postular, no contactar y no hacer commit/push sin aprobación explícita.
- Ver [`PLAN-REFORMA-INGRESO-VERIFICADOS.md`](PLAN-REFORMA-INGRESO-VERIFICADOS.md) y [`adr/0003-ingreso-verificado-unificado.md`](adr/0003-ingreso-verificado-unificado.md).
