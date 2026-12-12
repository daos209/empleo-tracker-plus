# Guía de uso

## Pestañas

| Pestaña | Para qué sirve |
|---|---|
| **Vacantes** | Buscar y filtrar las 107 vacantes verificadas. |
| **Nuevos** | Ver candidatos diarios sin verificar y buscar en vivo. |
| **Mi búsqueda** | Buscar según carrera, oficio o cargo de cada persona. |
| **Empresas** | Revisar empresas, sector, región y datos verificados. |
| **Contactos** | Ver canales, correos, requisitos y crear borradores. |
| **CV** | Generar una plantilla vacía; el CV real no se sube. |
| **Cada día** | Revisar la actualización automática y métricas por fuente. |

## Vacantes

- Buscar por cargo, empresa, requisitos, palabra clave, ubicación o notas.
- Filtrar por `Match`, `Ranking`, `Familia`, `Estado`, `Modalidad`, ubicación, inclusión y condiciones.
- Filtros rápidos: abiertas, A/B, match alto, TI, adyacente, no TI, remoto/LATAM, inclusión verificada, inclusión no verificada, cerrada y expirada.
- **Filtros guardados:** `Guardar filtros` recuerda selecciones en este navegador. `Limpiar` borra filtros y guardado. No se guarda texto libre.
- La búsqueda es amplia: incluye ofertas generales **aunque no declaren inclusión**. `Ley inclusión=No verificado` no excluye ni equivale a `No`.
- Exportar el resultado a CSV.
- Ocultar cerradas/expiradas/descartadas solo en la vista; no se borran de los datos.

## Nuevos

- **Actualizar lista programada:** relee el último `data/candidates.json` sin ejecutar el scan.
- **Exportar candidatos CSV:** descarga los candidatos filtrados (sin datos personales).
- **Buscar ahora (en vivo):** consulta Remotive y Jobicy desde el navegador. Los resultados no se guardan ni se envían.
- **Mi búsqueda / carrera:** abre el perfil local.
- **Ejecutar búsqueda completa en GitHub:** abre el workflow para lanzarlo con todas las fuentes. Requiere sesión de GitHub; una página estática no puede lanzar Actions sin token/backend.
- **Solo primera detección hoy:** filtra los candidatos nuevos del día.
- **Posible duplicado:** marca empresa + cargo equivalentes; no borra ni fusiona.

Los candidatos son **sin verificar**: no se agregan a `data/jobs.json`, no reciben `Match`, `Ranking` ni `Porcentaje` automático, no se postula y no se contacta. Verifica siempre el original, la vigencia, los requisitos y las condiciones.

## Mi búsqueda

Cada persona puede escribir:

- **Carrera, oficio o área:** enfermería, administración, construcción, logística, ventas, educación, prevención de riesgos, etc.
- **Cargos o palabras clave:** separados por coma, en español y/o inglés.
- **Ubicación y modalidad:** Chile/desde Chile, remoto/LATAM, híbrido o presencial.

Botones:

- **Guardar y ver resultados:** filtra los candidatos de **Nuevos** y ordena primero las coincidencias. Los campos `No verificado` no se descartan.
- **Buscar ahora con mi perfil:** consulta Remotive y Jobicy con las palabras clave priorizadas. No se guarda ni se envía.
- **Buscar en vacantes verificadas:** lleva la primera palabra clave a **Vacantes**.
- **Limpiar mi búsqueda:** borra solo el perfil local y los resultados en vivo de la sesión.

**Privacidad:** el perfil se guarda solo en `localStorage` del navegador. No se envía a GitHub, no se publica y no debe incluir nombre, RUT, teléfono, correo, dirección, salud, CV ni otros datos personales. Usa solo carrera, oficio y palabras clave.

**Ejemplos incluidos:** TI/programación, administración/contabilidad, ventas/atención al cliente, salud/enfermería, educación/docencia, construcción/obras, logística/bodega, gastronomía/turismo, RRHH/reclutamiento, marketing/diseño, legal/compliance, laboratorio/calidad y producción/mantenimiento. Son ejemplos editables, no una lista cerrada.

La búsqueda automática de GitHub sigue siendo amplia. No puede conocer el perfil de cada visitante sin backend; por eso el filtro por carrera se aplica **en el navegador de cada persona**. Para cambiar fuentes o términos del scan hay que editar `data/sources.json` / `scripts/daily-scan.mjs`, sin agregar datos personales.

## Empresas y contactos

- **Empresas:** separar marca, empleador legal, concesionaria o contratista solo si está verificado.
- **Contactos:** revisar fuente, contacto RRHH, correo y WhatsApp listado.
- **Canales inclusivos:** 7 canales verificados. Ver [`CONTACTOS.md`](CONTACTOS.md).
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
