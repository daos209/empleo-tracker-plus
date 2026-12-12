# Empleo Tracker

**Demo pública:** https://daos209.github.io/empleo-tracker-plus/

**Proyecto estático, objetivo, reutilizable y sin información personal.** Busca, filtra, revisa y respalda vacantes verificadas **Chile + remoto/LATAM** para **cualquier carrera, oficio o cargo**. Familias **TI**, **Adyacente**, **No TI**. La búsqueda incluye ofertas generales, aunque no declaren inclusión. No auto-postular. No contacto automático. No inventar.

Datos incluidos: **107 vacantes**, **222 empresas**, contactos verificados / no verificados, **candidatos diarios sin verificar** en `data/candidates.json`, condiciones, inclusión Ley N°21.015, match verificado sin auto re-ranking, cerrada/expirada sin borrar. No se incluye nombre, CV propio, teléfono, correo personal, dirección, foto, documentos ni claves.

## Plan de avance y criterio de cierre

El avance se mide por **criterios P0 cumplidos**, no por tiempo ni por cantidad de commits. La **versión 1.0** se considera **100 %** cuando todos los P0 están en `Hecho`, `npm test` pasa, Pages está desplegado, el último scan diario terminó bien y no quedan bloqueos P0.

La búsqueda diaria sigue funcionando como **operación automática** después del cierre; no es un loop de desarrollo eterno. Las ideas nuevas pasan al backlog v1.1.

**Estado actual (2026-12-12):** 11/11 P0, **100 % del alcance v1.0**. Tag de cierre: `v1.0.0`.

Ver: [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md).

## Abrir

### GitHub Pages

1. Hacer **fork** o crear un repositorio propio.
2. Subir esta carpeta al repositorio; rama `main`.
3. **Settings → Pages → Source: GitHub Actions**.
4. El workflow `.github/workflows/pages.yml` ejecuta `npm test`, construye datos y publica.
5. URL típica: `https://USUARIO.github.io/REPOSITORIO/`.

### Netlify / Cloudflare Pages / Vercel

- **Publish directory:** `.`
- **Build command:** `npm run build && npm test` (o simplemente `npm test`)
- **Node:** `18+`; recomendado `24`.

### Local

```sh
npm test
npm start
# http://localhost:4173
```

También se puede servir con `python -m http.server`. Los datos se cargan con `<script>`, no requieren backend. Abrir `index.html` directamente puede funcionar, pero servir HTTP es recomendado.

## Qué hace

- Buscar por cargo, empresa, requisitos, keywords, ubicación, notas.
- Filtrar `Match`, `Ranking`, `Familia`, `Estado`, `Modalidad`, ubicación, inclusión, condiciones.
- Filtros rápidos abiertas, A/B, match alto, TI, adyacente, no TI, remoto/LATAM, inclusión verificada, inclusión no verificada, cerrada, expirada.
- Búsqueda amplia: incluye ofertas generales y empresas sin etiqueta de inclusión. `Ley inclusión=No verificado` no excluye ni equivale a `No`.
- Pestaña **Nuevos**: búsqueda automática diaria + actualización manual + búsqueda en vivo.
- Pestaña **Mi búsqueda**: cada persona define carrera, oficio o cargo y palabras clave para filtrar candidatos y buscar en vivo. El perfil queda solo en su navegador; no incluye datos personales.
- Ver todos los campos verificados y `No verificado`.
- Ver empresas; separar marca / empleador legal / concesionaria / contratista si está verificado.
- Ver contactos verificados y no verificados; fuentes; contacto RRHH; correo; WhatsApp listado.
- Seleccionar **varias empresas** para crear:
  - enlaces `mailto`;
  - **un `.eml` por empresa**, con mensaje revisado y adjunto opcional elegido localmente;
  - CSV de destinatarios / borradores.
- **No envía** `.eml`, `mailto`, correo, WhatsApp, LinkedIn ni formularios. La persona revisa y pulsa enviar.
- Generar plantilla CV vacía `CV_TEMPLATE.md`. El CV real se adjunta localmente; no se sube.
- Exportar vacantes CSV, contactos CSV, respaldos completos con `npm run backup`.
- Páginas separadas incluidas en respaldos `Final_Table.md`, `Final_Table_Short.md`, JSON, CSV.

## Búsqueda automática y manual: pestaña Nuevos

- **Automática:** `.github/workflows/daily-scan.yml` corre a diario (12:00 UTC; aproximadamente 09:00 en Chile con horario de verano, puede variar) y también con `workflow_dispatch`. Busca en DuocLaboral, 3M, Remotive, Jobicy y fuentes generales, guarda candidatos en `data/candidates.json`, ejecuta `npm test`, hace commit y despliega Pages dentro del mismo workflow. No necesitas escribir instrucciones cada día.
- **Al día siguiente:** los candidatos nuevos aparecen en la pestaña **Nuevos** con `Primera detección` y enlace al original. GitHub puede retrasar la ejecución; no es una hora exacta garantizada. La CDN de Pages puede cachear archivos hasta ~10 minutos; si no ves el cambio, espera o usa **Actualizar lista programada**.
- **Actualizar lista programada:** vuelve a leer el último `data/candidates.json` sin ejecutar el scan.
- **Buscar ahora (en vivo):** consulta desde tu navegador Remotive y Jobicy (fuentes con CORS). Los resultados en vivo no se guardan ni se envían.
- **Búsqueda completa en GitHub:** abre el workflow para ejecutarlo manualmente con todas las fuentes, incluido DuocLaboral. Requiere sesión de GitHub. Una página estática no puede lanzar Actions sin token/backend; por eso este botón abre el workflow.
- **Candidato ≠ vacante verificada:** no se agrega a `data/jobs.json`, no recibe `Match`, `Ranking` ni `Porcentaje` automático, no se postula y no se contacta. Verifica original, vigencia, requisitos, condiciones, duplicado e inclusión antes de actuar.
- **Sin secretos en el repo:** el workflow usa el `GITHUB_TOKEN` de Actions con permiso de escritura para publicar candidatos. No hay SMTP, LinkedIn, WhatsApp ni postulación automática.

## Mi búsqueda por carrera u oficio

La página sirve para **cualquier persona**, no solo para un perfil TI. En la pestaña **Mi búsqueda** cada persona puede escribir:

- **Carrera, oficio o área**: por ejemplo, enfermería, administración, construcción, logística, ventas, educación, prevención de riesgos.
- **Cargos o palabras clave**: separados por coma, en español y/o inglés, para encontrar títulos equivalentes.
- **Ubicación y modalidad**: Chile/desde Chile, remoto/LATAM, híbrido o presencial.

**Privacidad:** el perfil se guarda solo en `localStorage` del navegador. No se envía a GitHub, no se publica y no debe incluir nombre, RUT, teléfono, correo, dirección, salud, CV ni otros datos personales. Usa solo carrera, oficio y palabras clave.

**Qué hace el botón:**

- **Guardar y ver resultados:** aplica el filtro a los candidatos de **Nuevos** y ordena primero las coincidencias. Los campos `No verificado` no se descartan automáticamente; revísalos en el original.
- **Buscar ahora con mi perfil:** consulta Remotive y Jobicy con las palabras clave priorizadas. Los resultados en vivo no se guardan ni se envían y siguen siendo candidatos sin verificar. Si devuelve 0, no significa que no exista trabajo: prueba una palabra más general o en inglés, revisa **Nuevos** o ejecuta la búsqueda completa; un bloqueo o 0 resultados no es cierre ni expiración.
- **Buscar en vacantes verificadas:** lleva la primera palabra clave a la pestaña **Vacantes**. Es un respaldo revisado, no una búsqueda completa de todas las carreras.
- **Limpiar mi búsqueda:** borra solo el perfil local y los resultados en vivo de la sesión.

**Ejemplos incluidos:** TI/programación, administración/contabilidad, ventas/atención al cliente, salud/enfermería, educación/docencia, construcción/obras, logística/bodega, gastronomía/turismo, RRHH/reclutamiento, marketing/diseño, legal/compliance, laboratorio/calidad y producción/mantenimiento. Son ejemplos editables, no una lista cerrada.

La búsqueda automática de GitHub sigue siendo amplia y guarda candidatos de distintas áreas. No puede conocer el perfil de cada visitante sin backend; por eso el filtro por carrera se aplica **en el navegador de cada persona**. Para cambiar las fuentes o los términos del scan automático hay que editar `data/sources.json` / `scripts/daily-scan.mjs` en el repositorio, sin agregar datos personales.

## “Más automático” sin contacto silencioso

Puedes automatizar **creación de borradores para muchas empresas**, no enviar sin revisión.

- **Una empresa:** crear `mailto` / `.eml`, revisar y enviar manual.
- **Varias empresas:** seleccionar, crear `.eml` por destinatario, revisar cada uno, enviar manual.
- **CSV:** importar destinatarios + plantilla en un programa de correo **solo después de revisión**; no incluye SMTP ni claves.
- **No masivo** sin canal oficial, permiso, revisión previa, límite diario, lista blanca, posibilidad de cancelar, registro y no-spam. Máximo recomendado ~3/day para postulaciones individuales, no contacto masivo. No contactar si la vacante no está verificada o el contacto no está verificado.

## Canales inclusivos verificados

El proyecto incluye **7 canales de empleo inclusivo** con correo y fuente oficial, además de las empresas. En la interfaz usa el filtro **“Solo canales inclusivos”**. No son vacantes confirmadas ni prueban `Ley inclusión=Sí` para un empleador.

| Canal | Correo verificado | Fuente oficial |
|---|---|---|
| Fundación Descúbreme | `contacto@descubreme.cl` | https://www.descubreme.cl/quiero-trabajar/ |
| Fundación Empleos Inclusivos | `contacto@empleosinclusivos.com` | https://empleosinclusivos.com/ |
| Fundación Neo Inclusión / Empleos Nexo | `contacto@fundacionneoinclusion.cl` | https://www.fundacionneoinclusion.cl/centro-de-apoyo-al-empleo |
| Fundación Wazú | `hola@fundacionwazu.cl` | https://fundacionwazu.cl/ |
| Fundación Emplea | `activacionlaboral@fundacionemplea.cl` | https://fundacionemplea.cl/?programasempresa=intermediacion-laboral |
| ExpoInclusión / Incluye Laboral | `contacto@expoinclusion.cl` | https://www.expoinclusion.cl/ |
| OMIL Ñuñoa · Inclusión Laboral | `omil@nunoa.cl` | https://www.nunoa.cl/servicios-y-tramites/inclusion-para-personas-en-situacion-de-discapacidad-pesd |

Cada ficha muestra los requisitos publicados y el uso recomendado del correo. El correo de Descúbreme era solo un ejemplo: por eso se incorporaron varios canales. Algunos son de orientación o intermediación; otros son portales o ferias. Verifica siempre la vigencia y las condiciones en la fuente original antes de enviar. Un correo verificado no es una autorización para contacto masivo.

**Fundación Descúbreme:** condiciones publicadas: mayor de 18; autónomo/a; credencial de discapacidad (o tramitando) o pensión invalidez; curriculum vitae actualizado. No verifica vacante concreta ni que una persona cumpla las condiciones. Su **medida alternativa** Ley N°21.015 no implica `Ley inclusión=Sí` para terceros.

## Reglas de datos

- `Match con perfil`: `Alto`, `Medio`, `Bajo`, `No evaluado`.
- `Ranking`: `A`, `B`, `C`, `D`, `E`.
- `Familia de cargo`: `TI`, `Adyacente`, `No TI`, `No evaluado`.
- `Porcentaje ingreso`: `0–100`, **heurístico, no probabilidad empírica**.
- `Estado`: `Abierta`, `Por revisar`, `Postulada`, `En proceso`, `Cerrada`, `Expirada`, `Descartada`.
- `Cerrada`, `Expirada`, `Descartada`: `Ranking=E`, `Porcentaje=0`, no borrar; conservar link + fuente + historial.
- `No verificado` no es `No`; ausencia de etiqueta de inclusión no excluye; ausencia no es cierre; error/bloqueo no es expiración.
- No inventar salario, renta, contacto, match, ranking, porcentaje, cierre, expiración, seniority, tipo, licencia, salud, seguridad, traslado, alojamiento, viajes, movilidad, ajustes, empleador legal, marca, requisitos, fuente, postulación.
- `Ley inclusión=Sí` solo con evidencia verificada + empleador + tamaño + regla + obligación + **Credencial de Discapacidad vigente**; **Ley N°21.015 art. 157 bis**, **empleador legal 100+**, **1%** PcD/asignatarias pensión invalidez, medidas alternativas verificadas. No sumar grupo/marca/franquicia/contratistas.
- `Nº fila`, `Nº empresa`; contiguo `1–107`, `1–222` en respaldo actual; conservar `Nº fila`, `Nº empresa`, `Cerrada`, `Expirada`, `Match`, `Ranking`, `Porcentaje`.
- No auto-postular; no contacto; no scraping LinkedIn; no perfil LinkedIn; no `n8n`; no `Make`; no bulk; no auto re-ranking; no test records; no secrets.

## Actualización cada día

### GitHub Actions

`.github/workflows/daily-scan.yml`, diario + `workflow_dispatch`. Ejecuta `node scripts/daily-scan.mjs`. Revisa fuentes generales e inclusivas + **3M** + **DuocLaboral** `Search[jobOfferType]=0/1/2` + **Remotive API** + **Jobicy LATAM API (100)**; detecta candidatos + duplicados + bloqueos; **no verifica automáticamente**; **no añade** a `jobs.json`; **no modifica** match/ranking/porcentaje; **no contacto**. El alcance es **todas las ofertas y carreras**, no solo las etiquetadas como inclusivas ni solo TI.

Los candidatos se guardan en `data/candidates.json` con `Estado=Candidato sin verificar`, `Ley inclusión=No verificado`, `Match=No evaluado`, `Ranking=No verificado`, `Porcentaje ingreso=null`. El workflow ejecuta `npm test`, hace commit de `data/candidates.json` + `data/candidates.js` con `GITHUB_TOKEN` y despliega Pages en el mismo run (los commits del bot no disparan otro workflow); no hay auto-merge de vacantes verificadas ni cambios al tracker. Artifacts 30 días. Para publicar novedades verificadas al tracker, crear un PR revisado; no merge automático.

`checks`, `renderingChecks`, `candidates`, `rejectedOrBlocked`, `verifiedJobsAdded=0`. Bloqueos `blocked`, `captcha`, `Cargando`, `Espere`, `Just a moment`, `403`, `404`, `DNS`, `TLS`, `rendering`, `no_matching`, `no_verified`, `match_insufficient`, `source_conflict`, `closed`, `expired`, `query_limit`, `mcp_missing`. No retry idéntico; cambiar método. No closure.

### Windows + OpenCode verificado

Requiere `opencode` instalado + autenticado + permisos Notion si se usa Notion. No `--auto`. No claves en repo.

```powershell
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\schedule-daily.ps1
# O ejecutar hoy:
powershell -NoProfile -ExecutionPolicy Bypass -File scripts\run-daily-opencode.ps1
# Cancelar:
schtasks /Delete /TN EmpleoTrackerPlusDaily /F
```

Diario 08:00. Prompt `automation/daily-update-prompt.txt`. Salida local `reports/daily/YYYY-MM-DD.md`, `.json`, logs. Crea página Notion privada `Actualización diaria verificada - YYYY-MM-DD`, si permisos. No modifica `Empleo Tracker`, `Empresas`, `Perfil base`, originales. No test. No auto-postular/contacto. No auto re-ranking. Si no hay novedades verificadas, `Sin novedades verificadas` + fuentes + bloqueos + pendientes.

## Respaldo

```sh
npm run backup
```

Crea `backups/YYYY-MM-DD/`: `jobs.json`, `companies.json`, `contacts.json`, `candidates.json`, `jobs.csv`, `companies.csv`, `contacts.csv`, `candidates.csv`, `jobs.md`, `Final_Table.md`, `Final_Table_Short.md`. No borrar cerradas/expiradas. No modificar originales. Notion es fuente principal si el usuario la usa; este proyecto es respaldo + interfaz estática. Ver `docs/NOTION.md`.

## Fuentes / actualizar datos

`data/jobs.json`, `data/companies.json`, `data/contacts.json` son respaldo verificado. `data/candidates.json` es la bandeja diaria de candidatos **sin verificar**, separada del tracker. `data/sources.json` lista fuentes. Ejecutar `npm run build`. Para incorporar novedades verificadas, verificar original + vigencia + duplicado + todos los campos; mantener `No verificado`; no inventar match/ranking/porcentaje; no re-ranking; no contacto. No incluir datos personales. Conservar originales.

## Seguridad

Sin backend, sin telemetría, sin secrets, sin auto envío, sin scraping LinkedIn, sin auto-postular. El adjunto de correo se lee en navegador y no se sube. Los `.eml` generados son borradores locales. Revisar datos personales antes de compartir. No incluir tokens GitHub, Notion, SMTP, contraseñas, credenciales, CVs, fotos ni datos de salud. No revelar credenciales. No contactar empresas sin decisión de persona.
