# Guía de uso

## Pestañas

| Pestaña | Para qué sirve |
|---|---|
| **Vacantes** | Buscar y filtrar solo las vacantes verificadas. |
| **Seguimiento** | Registrar estado local de postulaciones y recordatorios. |
| **Mi búsqueda** | Guardar una búsqueda por carrera, oficio o cargo de cada persona. |
| **Empresas** | Revisar empresas, sector, región y datos verificados. |
| **Contactos** | Ver canales, correos, requisitos y crear borradores. |
| **Fuentes** (antes **Cada día**) | Revisar métricas por fuente en su propio panel; no ejecuta el scan. |

El CV no es una pestaña: `CV_TEMPLATE.md` es una plantilla vacía y el CV real no se sube.

## Vacantes

- Buscar por cargo, empresa, requisitos, palabra clave, ubicación o notas.
- Filtrar por `Match`, `Ranking`, `Familia`, `Estado`, `Modalidad`, ubicación, inclusión y condiciones.
- Filtros rápidos: abiertas, A/B, match alto, TI, adyacente, no TI, remoto/LATAM, inclusión verificada, inclusión no verificada, cerrada y expirada.
- **Filtros guardados:** `Guardar filtros` recuerda selecciones en este navegador. `Limpiar` borra filtros y guardado. No se guarda texto libre.
- La búsqueda es amplia: incluye ofertas generales **aunque no declaren inclusión**. `Ley inclusión=No verificado` no excluye ni equivale a `No`.
- Exportar el resultado a CSV.
- Ocultar cerradas/expiradas/descartadas solo en la vista; no se borran de los datos.

## Fuentes y hallazgos legados

- **Nuevos hallazgos** fue retirado de la interfaz el 2026-12-22. El historial legado sigue en `data/candidates.json` y `scripts/daily-scan.mjs`, pero no se muestra ni se usa para promociones locales.
- El workflow `daily-scan.yml` quedó **solo manual** (`workflow_dispatch`); si se ejecuta, guarda candidatos sin verificar en `data/candidates.json` y abre un PR, sin modificar `data/jobs.json`.
- La pestaña **Fuentes** (id interno `diario`) muestra el reporte de `data/source-report.json` en su propio panel. No ejecuta el scan ni promueve vacantes.
- Las vacantes verificadas nuevas entran por `data/verified-intake/` → `scripts/merge-verified-batch.mjs` con evidencia revisada y confirmación explícita.

Los candidatos legados son **sin verificar**: no se agregan a `data/jobs.json` ni reciben `Match`, `Ranking` o `Porcentaje` automático. Verifica siempre el original, la vigencia, los requisitos y las condiciones.

## Mi búsqueda

Cada persona puede escribir:

- **Carrera, oficio o área:** enfermería, administración, construcción, logística, ventas, educación, prevención de riesgos, etc.
- **Cargos o palabras clave:** separados por coma, en español y/o inglés.
- **Ubicación y modalidad:** Chile/desde Chile, remoto/LATAM, híbrido o presencial.

Botones:

- **Guardar perfil:** guarda la búsqueda solo en este navegador.
- **Ver vacantes:** lleva la primera palabra clave a **Vacantes** y aplica el filtro de búsqueda.
- **Borrar perfil:** borra solo el perfil local de este navegador.

**Privacidad:** el perfil se guarda solo en `localStorage` del navegador. No se envía a GitHub, no se publica y no debe incluir nombre, RUT, teléfono, correo, dirección, salud, CV ni otros datos personales. Usa solo carrera, oficio y palabras clave.

**Ejemplos incluidos:** TI/programación, administración/contabilidad, ventas/atención al cliente, salud/enfermería, educación/docencia, construcción/obras, logística/bodega, gastronomía/turismo, RRHH/reclutamiento, marketing/diseño, legal/compliance, laboratorio/calidad y producción/mantenimiento. Son ejemplos editables, no una lista cerrada.

La búsqueda no tiene backend ni conoce el perfil de cada visitante: se aplica **en el navegador de cada persona**. El scan legado de `scripts/daily-scan.mjs` sigue sesgado a TI y no alimenta las vacantes verificadas; su ampliación multiocupación/multirregión está planificada en V7-4 (`docs/PLAN-PRODUCTO-ABIERTO.md`).

## Empresas y contactos

- **Empresas:** separar marca, empleador legal, concesionaria o contratista solo si está verificado.
- **Contactos:** pestaña propia con búsqueda, filtro, selección, borradores y listado. Revisar fuente, contacto RRHH, correo y WhatsApp listado.
- **Canales inclusivos:** canales verificados con fuente y correo. Ver [`CONTACTOS.md`](CONTACTOS.md).
- Un correo verificado no es una autorización para contacto masivo.

## Borradores: `.eml`, `mailto` y CSV

Se pueden crear borradores para muchas empresas, pero **no se envían automáticamente**.

- **Una empresa:** crear `mailto` o `.eml`, revisar y enviar manual.
- **Varias empresas:** seleccionar, crear un `.eml` por destinatario, revisar cada uno y enviar manual.
- **CSV:** importar destinatarios y plantilla en un programa de correo solo después de revisión.
- El adjunto se elige localmente y no se sube.
- No hay SMTP, claves, LinkedIn, WhatsApp automático ni postulación automática.
- Máximo recomendado: ~3 postulaciones individuales al día; no contacto masivo.
- No contactar si la vacante no está verificada o el contacto no está verificado.

## CV

- `CV_TEMPLATE.md` es una plantilla vacía.
- El CV real se adjunta localmente y no se sube al repositorio.
- No incluir datos personales en el proyecto.

## Exportar y respaldar

- Exportar vacantes CSV desde **Vacantes**.
- Exportar contactos CSV desde **Contactos**.
- Crear respaldo completo con `npm run backup`.
- Ver [`DATOS-Y-RESPALDO.md`](DATOS-Y-RESPALDO.md).
