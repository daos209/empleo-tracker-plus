# Plan v1.7: producto abierto para cualquier persona

- **Estado:** En ejecución (V7-1 hecho; V7-7 en curso; resto planificado).
- **Objetivo:** que Empleo Tracker+ sirva a cualquier persona que busque trabajo en Chile o remoto/LATAM (cualquier carrera, oficio, cargo, región o necesidad de inclusión), no solo al perfil y la zona que originaron el proyecto.
- **Regla central:** el repositorio guarda datos públicos de vacantes y reglas neutrales; el perfil de cada persona vive solo en su navegador y nunca se publica ni se envía.

## 1. Por qué existe este plan

Hoy la UI ya permite escribir una búsqueda propia en **Mi búsqueda**, pero varios elementos siguen sesgados hacia una sola persona:

- El borrador de correo en `app.js` (`prefillDraftForJob`) escribía una presentación fija de soporte TI y VI Región; **corregido en V7-1** con placeholders genéricos (`[Tu perfil breve...]`, `[Tu disponibilidad...]`).
- `Match con perfil`, `Ranking`, `Porcentaje ingreso` y parte de las notas de `data/jobs.json` fueron evaluados para un perfil base (TI/soporte, O'Higgins/remoto). No son un calce universal.
- El scan, las fuentes priorizadas y muchas notas están sesgadas a TI, junior y O'Higgins; faltan ocupaciones como salud, logística, administración, ventas, educación, construcción, servicios, etc.
- `data/candidates.json` contiene descartes hechos para un perfil personal; no significan “no sirve para nadie”.
- Los ejemplos de plantillas/planes y la configuración de búsqueda diaria mencionan un perfil concreto; deben quedar como configuración local de ejemplo, no como identidad del producto.
- La clasificación `Familia de cargo` (`TI` / `Adyacente` / `No TI`) es útil como filtro, pero no representa por sí sola todas las ocupaciones.

## 2. Principios de diseño

1. **Un producto, muchos perfiles.** Cualquier persona define carrera, palabras clave, ubicación o modalidad; no hay un “perfil oficial” del repositorio.
2. **Sin PII ni cuentas.** Sin backend, sin login y sin datos personales en el repo; el perfil se guarda en `localStorage` y se puede borrar.
3. **Datos objetivos separados de la afinidad personal.** La vacante debe mostrar hechos verificados; el calce con un perfil se calcula o interpreta aparte.
4. **Cobertura amplia.** El scan y las fuentes no deben limitarse a TI ni a una región; la búsqueda por carrera/oficio debe funcionar para todas las áreas.
5. **Verificación con evidencia.** Se mantiene el flujo de `data/verified-intake/` → `data/jobs.json`, sin inventar datos y sin auto-postulación/contacto.
6. **Historial neutral.** Los descartes de `candidates.json` son decisiones históricas de un perfil; no se convierten en exclusiones globales.
7. **Accesible y compartible.** Textos claros, móvil, ejemplos variados, sin barreras para personas con discapacidad o distintas trayectorias.

## 3. Backlog propuesto (v1.7)

| ID | Tarea | Prioridad | Criterio de listo |
|---|---|---|---|
| O1 | Neutralizar textos y ejemplos de una sola persona | P0 | El borrador de correo usa placeholders genéricos (`[tu perfil breve]`, `[tu disponibilidad]`); no hay carrera/región fija en la UI; los ejemplos de perfil cubren varias ocupaciones (TI, salud, logística, administración, etc.). Test que detecta textos fijos de una sola persona. |
| O2 | Separar evaluación base de calce personal | P0 | La UI explica que `Match con perfil`/`Ranking` son orientativos del perfil base; se agrega un cálculo local de calce/prioridad para la búsqueda de cada persona (sin enviar datos); no se presentan como probabilidad ni como verdad universal. |
| O3 | Búsqueda y filtros para cualquier ocupación | P0 | Se puede buscar y filtrar por carrera, oficio, cargo, región y modalidad sin depender de TI; los filtros y contadores funcionan igual para ocupaciones no TI; `Familia de cargo` sigue disponible como filtro, no como requisito. |
| O4 | Scan y fuentes multiocupación / multirregión | P1 | El scan diario guarda hallazgos de distintas áreas y regiones, no solo TI/O'Higgins; se incorporan fuentes generales permitidas y se revisan TOS sin bypass; los reportes muestran cobertura por ocupación/región. |
| O5 | Ingesta verificada neutral | P1 | Los lotes verificados no dependen de un perfil personal; `Match con perfil` puede quedar `No evaluado` o calcularse localmente; los descartes históricos de `candidates.json` no se usan como filtro global. Documentar en `REGLAS-DE-DATOS.md`. |
| O6 | Onboarding y compartición sin PII | P2 | Perfil local exportable/importable como JSON sin datos personales; filtros compartibles por URL con parámetros permitidos (carrera, región, modalidad) sin texto libre sensible; guía breve para nuevos usuarios y para publicar la página. |
| O7 | Cobertura de pruebas y documentación | P1 | Tests con perfiles de ejemplo de varias ocupaciones y regiones; documentación actualizada; gate en verde; sin PII/secretos. |

### Estado de avance

- **O1 / V7-1: Hecho (2026-12-22).** `prefillDraftForJob` usa placeholders genéricos sin carrera/región fija; `CAREER_EXAMPLES` mantiene ejemplos de varias ocupaciones (TI, administración, ventas, salud, educación, construcción, logística, gastronomía, RRHH, marketing, legal, laboratorio, producción); test de neutralidad agregado.
- **O7 / V7-7: En curso.** El test de neutralidad y docs de Actions están listos; se sumó el ajuste UI 2026-12-22 (Hallazgos retirado; Contactos y Fuentes con panel propio). Faltan pruebas con perfiles de varias ocupaciones/regiones y la guía multiperfil completa.

## 3.1 Ajuste de GitHub Actions y UI ya aplicado (2026-12-22)

- `auto-triage.yml`, `candidate-pipeline.yml`, `promotables-queue.yml`, `daily-search.yml` y `daily-scan.yml` quedaron **solo manuales (`workflow_dispatch`, sin cron)**: los cuatro primeros usaban el perfil base y no deben automatizar la búsqueda/triage de una sola persona; `daily-scan` ya no tiene vista pública.
- `daily-scan.yml` conserva el historial legado en `data/candidates.json` cuando se ejecuta manualmente; no promueve vacantes verificadas.
- **Nuevos hallazgos** fue retirado de la UI. `data/candidates.json` y sus scripts se conservan por trazabilidad sin mostrarse; la búsqueda en vivo de candidatos también salió de la UI.
- **Contactos** y **Fuentes** (antes “Cada día”, id `diario`) tienen secciones `.panel` propias; `#contacts` ya no queda fuera de `main` y `profile-modality` dejó de estar duplicado.
- `ci.yml` ejecuta dry-run de `scripts/merge-verified-batch.mjs` (sin `--apply`) para validar lotes verificados sin tocar `data/jobs.json`.
- PRs de bot: se mantiene la aprobación manual de CI por el momento, sin PAT ni GitHub App. Quedan programados `source-backlog.yml` y `agent-review.yml` (semanales), que requieren esa aprobación si abren PR.
- Pendiente para V7-4: definir el scan/fuentes multiocupación y multirregión con fuentes permitidas; hoy el scan legado sigue sesgado a TI y no alimenta la UI.

## 4. Orden sugerido de implementación

1. **O1 + O7 (base):** quitar textos fijos de una sola persona, agregar tests de neutralidad y guía de uso multiperfil.
2. **O2:** añadir calce local y aclarar el significado de Match/Ranking base (sin romper compatibilidad de `data/jobs.json`).
3. **O3:** revisar filtros, categorías y contadores con perfiles no TI.
4. **O4 + O5:** ampliar fuentes/scan y ajustar reglas de ingesta verified sin sesgo personal.
5. **O6:** exportar/importar perfil local y compartir filtros no sensibles.

Cada paso requiere confirmación explícita antes de cambios de código/datos y se valida con `npm run gate`; no se hace commit/push sin aceptación.

## 5. Qué NO se hará

- No guardar perfiles, CV, teléfonos, correos personales ni historial de postulación de terceros en el repo.
- No auto-postular, no contacto automático, no scraping con bypass de login/captcha/anti-bot/TOS.
- No crear cuentas ni backend sin decisión explícita; primero se resuelve como sitio estático y local.
- No borrar el historial de datos para “neutralizarlo”; se conserva y se documenta su origen.

## 6. Relación con el ingreso verificado

La reforma de `docs/PLAN-REFORMA-INGRESO-VERIFICADOS.md` ya dejó un tracker canónico y lotes de entrada sin copia/pega manual. Este plan usa esa base: los lotes y el tracker deben seguir siendo neutrales en el futuro, y la afinidad con cada persona se resuelve en la interfaz local, no escribiendo un único perfil en los datos.
