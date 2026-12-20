# Plan de avance y cierre al 100 %

**├Ültima revisi├│n:** 2026-12-20
**Alcance que se mide:** versi├│n 1.0 del proyecto est├ítico + b├║squeda diaria.
**Regla central:** el avance se mide por criterios cumplidos, no por tiempo ni por cantidad de commits. Un ciclo termina cuando su criterio de aceptaci├│n est├í cumplido o cuando se declara bloqueado/diferido.

---


## Avance (% actualizable)

| ├ürea | % | Nota |
|---|---:|---|
| v1.0 | 100% | Cerrada |
| v1.1 | 100% | Cerrada |
| v1.2 (alcance planificado/manual) | 100% | 10/10 |
| Inclusi├│n (decisi├│n documentada) | 100% | 165/165; incluye overrides manuales documentados |
| Revisi├│n browser fuentes activas (lote) | 100% | Fuentes activas del tracker revisadas (Duoc, CT, CL, Lab, Trabajando, GetOnBrd, HiringCafe, BNE/Accenture/Google/Remotive/etc.). Cierres evidenciados: N┬║72, N┬║141. Alertas/correos nuevos = flujo continuo |
| TOS/automatizaci├│n segura | 100% | Revisi├│n operativa completa (2026-12-18): todas las fuentes con decisi├│n registrada (manual/conservador/condiciones). No asesor├¡a legal; revalidar si cambian TOS. |
| Notion sync | N/A | Descartado (no requerido; proyecto/seguimiento quedan en el repo) |

_Actualizar estos % en cada sesi├│n cuando cambie el estado._

## 1. Qu├® significa ÔÇ£100 %ÔÇØ

El 100 % **no** significa cubrir todas las vacantes del mercado: el mercado cambia todos los d├¡as. Significa que la **versi├│n 1.0** cumple todo su alcance definido y queda en modo mantenimiento.

La versi├│n 1.0 alcanza el 100 % cuando:

- todos los ├¡tems **P0** de la tabla est├ín en `Hecho`;
- `npm test` pasa;
- el ├║ltimo despliegue de GitHub Pages termin├│ bien;
- la ├║ltima ejecuci├│n del workflow diario termin├│ bien;
- no hay datos personales, secretos ni auto-contacto;
- la documentaci├│n y este plan est├ín actualizados;
- no queda ning├║n bloqueo P0 abierto.

Cuando eso ocurra:

1. marcar la tabla como `100 %`;
2. crear el tag `v1.0.0` como punto de cierre;
3. pasar a **mantenimiento**: solo se abren incidentes o mejoras de una versi├│n posterior.

Las ideas nuevas **no reabren** la v1.0. Se anotan en el backlog v1.1.

---

## 2. Dos bucles separados

### A. Bucle de construcci├│n (finito)

Sirve para construir y cerrar la v1.0. Tiene fases, criterios y un final claro.

- Entrada: un ├¡tem P0 con criterio de aceptaci├│n.
- Trabajo: implementar, probar y dejar evidencia.
- Salida: `Hecho`, `Bloqueado`, `Diferido` o `Descartado`.
- Final: todos los P0 en `Hecho` ÔåÆ 100 % de la v1.0.

### B. Bucle operativo diario (continuo, autom├ítico)

Sirve para que aparezcan candidatos nuevos cada d├¡a. **No es un loop de desarrollo eterno** y no impide cerrar la v1.0.

- Se ejecuta solo con GitHub Actions.
- ├ëxito = scan + tests + commit + deploy completados.
- Una ejecuci├│n fallida es un incidente de mantenimiento, no una raz├│n para reabrir todo el proyecto.
- Si fallan 3 ejecuciones seguidas, se abre un incidente, se pausa el trabajo de mejoras y se corrige el workflow.
- Los candidatos siguen siendo `Candidato sin verificar`; el escaneo no verifica, no contacta y no postula.

---

## 3. Fases y puertas

| Fase | Objetivo | Criterio de salida | Estado |
|---|---|---|---|
| 0. Inventario | Entender datos, fuentes, reglas y restricciones | Reglas de datos y alcance documentados | Hecho |
| 1. Datos | Tracker verificado, empresas, contactos y respaldos | 107 vacantes, 222 empresas, 7 canales, tests de datos | Hecho |
| 2. Interfaz | Buscar, filtrar, revisar y exportar | P├ígina est├ítica funcional; `Nuevos` y `Mi b├║squeda` | Hecho |
| 3. Automatizaci├│n | Scan diario + candidatos separados + Pages | Workflow diario, commit del bot y deploy | Hecho |
| 4. Cierre 1.0 | Actions actualizadas, tests, plan y publicaci├│n | Tabla P0 completa + Pages + workflow verificados | Hecho |
| 5. Mantenimiento | Operar, corregir incidentes y evaluar v1.1 | Revisi├│n semanal; sin nuevos P0 | Continuo |

**Regla de puerta:** no se avanza a la fase siguiente si queda un P0 de la fase actual abierto, salvo que se declare expl├¡citamente `Bloqueado` y se saque del alcance 1.0.

---

## 4. Tablero P0 de la v1.0

El porcentaje de avance se calcula as├¡:

```text
avance = P0 en Hecho / P0 totales ├ù 100
```

No se usa el tiempo transcurrido ni la cantidad de archivos modificados.

| ID | Entregable | Criterio de aceptaci├│n | Estado |
|---|---|---|---|
| P0-01 | Datos verificados | 107 vacantes, 222 empresas y 7 canales con tests | Hecho |
| P0-02 | Interfaz y filtros | B├║squeda, filtros, fichas, CSV y respaldos funcionando | Hecho |
| P0-03 | Mi b├║squeda | Cada persona puede filtrar por su carrera, oficio o cargo; perfil solo en `localStorage` | Hecho |
| P0-04 | Scan diario | Workflow diario + manual, candidatos separados y sin verificar | Hecho |
| P0-05 | Privacidad | Sin nombre, CV, tel├®fono, correo personal, direcci├│n, foto ni secretos | Hecho |
| P0-06 | Sin auto-contacto | No auto-postular, no enviar correo, no scraping de LinkedIn, no bulk | Hecho |
| P0-07 | Actions actualizadas | `checkout@v7`, `setup-node@v7`, Node 24 y actions de Pages vigentes | Hecho |
| P0-08 | Tests completos | `npm test` pasa con los datos actuales | Hecho |
| P0-09 | Plan y documentaci├│n | Este documento enlazado desde README y reglas de cierre visibles | Hecho |
| P0-10 | Publicaci├│n | Cambios publicados en `main` y Pages desplegado | Hecho |
| P0-11 | Workflow verificado | ├Ültima ejecuci├│n del scan actualizado termina bien | Hecho |

**Avance actual:** 11 / 11 P0 = **100 %** del alcance v1.0.

**Cierre v1.0:** 2026-12-12. Tag de cierre: `v1.0.0`. El proyecto queda en modo mantenimiento; la b├║squeda diaria contin├║a como operaci├│n autom├ítica.

---

## 5. Loop de trabajo con salida

Cada ├¡tem se trabaja as├¡:

1. **Entrada:** elegir un solo ├¡tem P0/P1 con criterio de aceptaci├│n y evidencia esperada.
2. **Timebox:** una sesi├│n de 45ÔÇô90 minutos o un d├¡a como m├íximo.
3. **Ejecuci├│n:** cambio peque├▒o + prueba + evidencia (test, captura, link o log).
4. **Salida:** marcar `Hecho`, `Bloqueado`, `Diferido` o `Descartado`.
5. **Registro:** actualizar la tabla, el README o el backlog y hacer commit.

### Reglas para no quedar en bucle

- **Un objetivo principal por sesi├│n.** No abrir tres frentes a la vez.
- **M├íximo 2 intentos id├®nticos.** Al tercero, cambiar de m├®todo o declarar bloqueo.
- **Si no hay evidencia nueva, se cierra la sesi├│n.** No repetir por inercia.
- **Si depende de una credencial, permiso o API externa, se marca `Bloqueado`.** No se reintenta en cada vuelta.
- **Si aparece una idea nueva, va al backlog.** No se implementa en medio del cierre.
- **Si un test falla, se corrige antes de agregar otra funci├│n.**
- **No se empuja un cambio sin `npm test`.**
- **No se toca el tracker verificado para ÔÇ£hacer que paseÔÇØ un test.**
- **No se inventan datos para completar una tabla.**

### Criterios de parada de una tarea

| Situaci├│n | Acci├│n |
|---|---|
| Criterio de aceptaci├│n cumplido | Cerrar y no seguir puliendo |
| Dos intentos sin avance | Cambiar m├®todo o declarar bloqueo |
| Dependencia externa no disponible | `Bloqueado` + responsable + pr├│xima revisi├│n |
| Idea fuera del alcance 1.0 | Mover al backlog v1.1 |
| Riesgo de dato personal o contacto autom├ítico | Detener y revisar antes de continuar |

---

## 6. Definici├│n de terminado (Definition of Done)

Un ├¡tem est├í `Hecho` solo si cumple todo lo que corresponda:

- [ ] El cambio est├í implementado.
- [ ] `npm test` pasa.
- [ ] No se agregaron datos personales ni secretos.
- [ ] No se agreg├│ auto-postulaci├│n, auto-contacto ni scraping prohibido.
- [ ] Los datos nuevos siguen siendo `No verificado` cuando corresponde.
- [ ] La documentaci├│n afectada est├í actualizada.
- [ ] Hay evidencia verificable: test, link, log o captura.
- [ ] El cambio est├í commiteado y, si corresponde, publicado.

### Cierre de la v1.0

- [x] P0-01 a P0-11 en `Hecho`.
- [x] `npm test` verde (14/14).
- [x] Pages responde con la versi├│n nueva.
- [x] ├Ültimo `daily-scan` verde.
- [x] Sin P0 bloqueados.
- [x] Tabla de avance en 100 %.
- [x] Tag `v1.0.0` creado como punto de cierre.

---

## 7. Backlog fuera de la v1.0

Estos ├¡tems no impiden llegar al 100 % de la v1.0. Se trabajan despu├®s o quedan bloqueados.

### Plan v1.1

El plan detallado est├í en [`PLAN-V1.1.md`](PLAN-V1.1.md). La v1.1 qued├│ cerrada al **100 %** con **6/6 P0**:

1. Filtros guardados.
2. Exportar candidatos filtrados.
3. Deduplicaci├│n visible.
4. M├®tricas de fuentes.
5. Accesibilidad y m├│vil.
6. Release v1.1.0.

El resto (m├ís fuentes LATAM, historial por vacante, sin├│nimos y m├ís ejemplos) es P1 y queda como backlog posterior; no reabre la v1.1.

### Backlog siguiente (candidato v1.2)

| ├ìtem | Objetivo | Criterio de salida |
|---|---|---|
| Notion sin discrepancias (asistido por chat/MCP) | Mantener local y Notion alineados sin sync autom├ítico GitHubÔåÆNotion | Dry-run diff por `N┬║ fila`/`Link original`; aplicar solo cambios confirmados en lotes; registro de fecha/resultado; sin duplicados |
| M├ís fuentes LATAM | Aumentar cobertura | 2ÔÇô3 fuentes nuevas con pruebas y sin romper scan |
| Historial por vacante | Ver cambios | Registro de cambios verificables por vacante |
| Filtro remoto Chile/LATAM vs global | Evitar resultados no deseados | Toggle filtro ubicaci├│n; por defecto Chile/LATAM |
| Calidad de candidatos | Menos ruido | Dedupe URL distinta, ocultar visto, descartar local |
| Vista postulaciones | Seguimiento manual | Lista postuladas + fecha/pr├│ximo paso, sin auto-env├¡o |
| Alertas locales de perfil | Detectar calces | Aviso en navegador para nuevos candidatos que calzan; sin correo |
| Exportaci├│n manual de cambios | Respaldo/Notion | CSV/paquete diario para copiar a Notion sin sync autom├ítico |
| Cola de verificaci├│n de candidatos | Evitar que queden sin verificar | Lista priorizada (nuevo/antiguo, calce perfil, fuente), checklist de verificaci├│n (link activo, duplicado, condiciones, evidencia), marcar verificado/descartado/bloqueado con fecha; sin auto-postular |

## v1.2 (cerrado, legacy)

**Progreso v1.2:** cerrado/legacy (v1.0 y v1.1 cerradas al 100%). Snapshot hist├│rico: 164 vacantes, 461 empresas, 16 contactos, 450 candidatos (revisados por metadatos; 0 pendientes manuales), 112 fuentes.

| ID | Prioridad | Tarea | Criterio de listo | Estado | % |
|---|---|---|---|---|---|
| V2-1 | P0 | Cola de ofertas por verificar (leads, no personas) | Priorizar vacantes activas TI/soporte/dev/remoto Chile; checklist (link activo, duplicado, condiciones, evidencia), marcar verificado/descartado/bloqueado con fecha; solo agregar a jobs.json si calza. El pool es intake, no objetivo. | Hecho para pool actual (450 candidatos clasificados; 0 pendientes manuales; evidencia en `reports/verification-log.md`). Regla continua: todo candidato nuevo entra como sin verificar. | 100% |
| V2-2 | P0 | Filtro remoto Chile/LATAM vs global | Toggle filtro ubicaci├│n; por defecto Chile/LATAM; evita resultados worldwide no deseados | Hecho (UI + filtro local, default Chile/LATAM) | 100% |
| V2-3 | P0 | Calidad de candidatos | Dedupe URL distinta, ocultar visto, descartar local, priorizaci├│n por calce | Hecho (dedupe URL, ocultar vistos/descartados, estado local persistente, limpieza local; priorizaci├│n por calce por perfil) | 100% |
| V2-4 | P0 | Notion (solo lectura en repo + sync asistido) | BD Notion como referencia/registro manual: `Empleo Tracker +` (https://www.notion.so/2ed260887a6b80d8a5a0f096f23e94a4); repo sigue siendo fuente para GitHub Pages. Export manual/paquete listo (seguimiento CSV, reportes JSON/MD, sync por chat MCP con confirmaci├│n). Sync autom├ítico queda fuera por falta de credencial/token en repo (dependencia externa, no evadir). | Hecho (modo manual/asistido; auto-sync bloqueado por credencial externa) | 100% |
| V2-5 | P1 | M├ís fuentes Chile (extracci├│n real) | Agregar extraction para fuentes p├║blicas permitidas; registrar SIEMPRE en empresas/fuentes aunque no haya candidato. Fuentes con JS/login/TOS/anti-bot quedan en modo manual/intake (sin evasi├│n). | Hecho (alcance permitido): extractores p├║blicos activos (GetOnBoard/ChileTrabajos/PortalTrabajo/indeed-cl/Remotive/Jobicy/RemoteOK/Arbeitnow). Duoc/LinkedIn/manual-only por TOS/bloqueo; otras pendientes solo como manual/intake. | 100% |
| V2-6 | P1 | Vista postulaciones/seguimiento manual | Lista postuladas + fecha/pr├│ximo paso/recordatorio local; sin auto-env├¡o | Hecho (tab Seguimiento local, pr├│ximo paso/recordatorio, export CSV) | 100% |
| V2-7 | P1 | Historial y exportaci├│n manual | Historial por vacante (cambios verificables) + exportaci├│n CSV/paquete diario para Notion manual | Hecho: historial local por vacante (modal), seguimiento CSV, reportes JSON/MD diarios para paquete manual. | 100% |
| V2-8 | P1 | Scraping/APIs por fuente permitida | Implementar m├®todo por fuente: API/RSS/HTML seg├║n permita su ToS/tecnolog├¡a; health check y fallback a manual | Hecho (alcance permitido): m├®todo por fuente (api/rss/html/manual), health en source-report (`lastOk/lastError/lastCount/status/accessMode`), fallback manual ante bloqueo/JS/TOS. Sin evasi├│n. | 100% |
| V2-9 | P2 | CVs y flujo borradores | UI CV verificado; seleccionar CV base; generar borradores/carta/postulaci├│n personalizada; registro manual | Hecho: plantillas CV/borrador, versi├│n CV local, adjunto local opcional, checklist manual CV+postulaci├│n, registro en Seguimiento. Sin auto-env├¡o. | 100% |
| V2-10 | P1 | Verificar postulantes en vacantes verificadas | Registrar n├║mero de postulantes cuando la fuente lo publica; si no, ÔÇ£No publicado por fuenteÔÇØ con evidencia | Hecho (116/116 revisadas: 53 con n├║mero publicado, 63 sin n├║mero publicado por fuente; evidencia 2026-12-13) | 100% |

- Regla de automatizaci├│n (2026-12-17): automatizar lo m├íximo posible (scan/report/validaci├│n/build), pero **toda incorporaci├│n de vacante debe ser revisada** con evidencia antes de pasar a `data/jobs.json`. Fuentes bloqueadas/JS/login se marcan manuales (sin evasi├│n).

- Regla manual/automatizaci├│n por versi├│n (2026-12-17): lo manual no se elimina: avanza en versiones nuevas junto con automatizaci├│n permitida. Cada p├ígina/fuente tiene TOS distintos; si no se puede automatizar legalmente, se mantiene flujo manual/intake.

### Regla de seguimiento
- No marcar tarea como completa sin evidencia (commit/test/registro).
- Cada tarea cerrada actualiza este porcentaje y `docs/ESTADO.md`.
- Los candidatos permanecen "sin verificar" hasta pasar checklist manual.

### Bloqueados o fuera de alcance

| ├ìtem | Estado | Motivo |
|---|---|---|
| Sincronizaci├│n autom├ítica GitHubÔåÆNotion | Bloqueado | Requiere integraci├│n/token separado; no se guardan secretos en el repo. Actualizaci├│n asistida por chat/MCP s├¡ es posible con confirmaci├│n, sin conectar GitHub a Notion |
| Actualizaci├│n de perfil LinkedIn | Bloqueado | Sin API/connector; no se hace scraping ni edici├│n autom├ítica |
| CV definitivo | Bloqueado | Faltan datos verificables y renderizador; conservar DOCX corregido |
| 3M Workday | Bloqueado | Errores de API/renderizado; un bloqueo no es cierre |
| Tarea programada local de Windows | Pendiente | No registrada/verificada; GitHub Actions s├¡ est├í activo |
| `SkeletonAPP` CVE | Fuera de este repo | Rama/PR separada; no merge sin autorizaci├│n |
| Auto-postulaci├│n / contacto masivo | Prohibido | Regla del proyecto |

---

## 8. Operaci├│n diaria saludable

No se revisa a mano cada d├¡a para ÔÇ£ver si funcionaÔÇØ. Se revisa el estado del workflow:

```powershell
gh run list --workflow=daily-scan.yml --limit 5
gh run list --workflow=pages.yml --limit 5
```

- **Verde:** no hacer nada; seguir con el plan.
- **Rojo 1 vez:** revisar el paso fallido; puede ser transitorio.
- **Rojo 3 veces seguidas:** abrir incidente, pausar mejoras y corregir.
- **Candidatos nuevos:** se revisan manualmente antes de cualquier contacto.
- **Nunca:** auto-postular, enviar correos autom├íticos o hacer scraping de LinkedIn.

---

## 9. Registro de avance

| Fecha | Cambio | Evidencia | Estado |
|---|---|---|---|
| 2026-12-09 | Base est├ítica, datos, filtros, respaldos y Pages | Tests y sitio publicado | Hecho |
| 2026-12-10 | B├║squeda por carrera/oficio, sanitizaci├│n y candidatos ampliados | Tests y prueba de UI | Hecho |
| 2026-12-12 | Acciones actualizadas, plan de cierre y publicaci├│n | `npm test` 14/14; Pages 200; daily-scan 49014728536 success; tag `v1.0.0` | Hecho |
| 2026-12-12 | README breve y detalles movidos a `docs/` | README 4,5 KB; 4 gu├¡as nuevas; `npm test` | Hecho |
| 2026-12-12 | Panel de avance para uso | `docs/ESTADO.md`; banner en el sitio; 11/11 P0; tests 16/16 | Hecho |
| 2026-12-12 | Plan v1.1 creado | `docs/PLAN-V1.1.md`; 0/6 P0; alcance y fases | Planificado |
| 2026-12-12 | v1.1.0 cerrada | Filtros guardados, export CSV candidatos, duplicados, m├®tricas de fuentes, accesibilidad/m├│vil; `npm test` 19/19; Pages/daily scan verdes; tag `v1.1.0` | Hecho |
| 2026-12-18 | Alineaci├│n v1.2 + inclusi├│n (lotes) | `data/status.json/js` alineado (v1.2 10/10 alcance manual); inclusi├│n revisada por evidencia/espejos; registro 78 S├¡ / 82 No / 4 pendientes (lote) | Hecho |
| 2026-12-18 | Revisi├│n browser Duoc + cierre N┬║32 | Duoc (sesi├│n iniciada): 108/109/116 cerradas por "oferta no fue encontrada"; 112/113/114/115/130 re-verificadas activas sin menci├│n inclusi├│n. N┬║32 cerrada excepcional (sin publicaci├│n verificable). Estado final inclusi├│n: 78 S├¡ / 85 No / 1 No verificado (ID 32 cerrado). `npm test` OK; commits `c1b45c8`,`897cbee` | Hecho |

---

## 10. Revisi├│n y cierre

- **Cada sesi├│n:** actualizar la tabla P0 y el registro.
- **Cada semana:** revisar backlog, workflows y bloqueos.
- **Al llegar a 100 %:** declarar v1.0 cerrada, crear el tag `v1.0.0` y pasar a mantenimiento.
- **Despu├®s del cierre:** solo incidentes P0 y mejoras v1.1; no reabrir la v1.0 por ideas nuevas.

## Registro de decisiones (operaci├│n)
- 2026-12-13: Protecci├│n anti-bot/scraping para el sitio p├║blico: **no prioritaria por ahora**.
- 2026-12-18: Revisi├│n manual-asistida por browser: **disponible** (lote, m├ís automatizada que revisi├│n manual). Requiere sesi├│n iniciada por el usuario en el navegador conectado; sin ingreso de credenciales por el agente, sin bypass/login/captcha/anti-bot, y respetando TOS. Evidencia visible antes de marcar/cerrar.
- 2026-12-18: Caso excepcional (puede repetirse): si una vacante confidencial no tiene publicaci├│n verificable (URL redirige/listado sin detalle o no se encuentra tras revisi├│n manual), se puede **cerrar** con nota/evidencia de b├║squeda y decisi├│n del usuario; se conserva el registro (no se elimina) y no se inventa menci├│n de inclusi├│n (queda No verificado si no hubo texto).
- 2026-12-18: Errores/fallos externos (variados, pueden repetirse): 404/410, 403/bloqueo, 5xx, timeout, redirecci├│n a listado, JS vac├¡o, login wall, DOM cambiado, aviso removido, duplicado/republicaci├│n, etc. Tratar caso a caso: registrar evidencia/fecha, no asumir cierre ni menci├│n de inclusi├│n sin texto visible; si luego aparece la misma vacante se actualiza; si difiere, se verifica como registro distinto.

## Control de cambios TOS (c├│mo saber si cambi├│)
- Revisi├│n cuando haya se├▒al o necesidad (no fija): antes de automatizar, al ver 403/429/bloqueo/captcha/login/cambio API-HTML, o si se detecta cambio legal.
- Abrir URL de t├®rminos/API en browser y comparar cambios.
- Registrar evidencia/fecha en `reports/tos-review.md` y decisi├│n en `data/sources.json`.
- Si hay duda o restricci├│n nueva: pasar a manual/intake (sin bypass).
- 2026-12-13: Referencias oficiales inclusi├│n laboral (para verificaci├│n, no prueba por vacante): trabajoydiscapacidad.gob.cl (normativa/gestores/datos), BNE secci├│n inclusiva (https://www.bne.cl, https://ms.bne.cl/ley-de-inclusion-laboral), Senadis (Ley 21.015/gu├¡as), Direcci├│n del Trabajo (registro contratos), Incluyeme/Incluye Laboral/fundaciones como canales de intermediaci├│n. Regla tracker: no marcar Ley inclusi├│n=S├¡ sin evidencia de vacante/empleador + tama├▒o/obligaci├│n + credencial v├ílida.
- 2026-12-15: Fuentes de inclusi├│n laboral/empleo agregadas y visibles en GitHub (`data/sources.json` + `data/source-report.*`, `scan:false` cuando corresponde) y documentadas en `docs/FUENTES-INCLUSION-LABORAL.md`. Incluye BNE (filtro discapacidad), SENCE Discapacidad, Emplea X Chile, Fundaci├│n Emplea/Linktree, TACAL, AVANZA Inclusi├│n, OMIL Rancagua/Muni Rancagua, Indeed/Opcionempleo/Torre, etc. No guardar datos personales.
- 2026-12-18: Revisi├│n inclusi├│n (menci├│n/norma) en lote con navegador (p├║blico, sin bypass). ChileTrabajos + HiringCafe + Computrabajo (detalle) + Duoc (sesi├│n iniciada por usuario, revisi├│n manual). Resultado: 78 S├¡ / 85 No / 1 No verificado (N┬║32 Computrabajo redirige a listado; confidencial, sin espejo confirmado). Reporte: `reports/inclusion-pending-manual-2026-12-18.md`.


---

## 6. v1.2 (cerrado, legacy) - planificaci├│n operativa

**Objetivo:** mejorar b├║squeda/verificaci├│n sin romper reglas (sin auto-postulaci├│n, sin PII, sin bypass anti-bot).

### Prioridades
| Prioridad | Tarea | Criterio de salida | Estado |
|---|---|---|---|
| P0 | Verificar candidatos pendientes (soporte TI/junior remoto Chile, corredor ChimbarongoÔÇôRancaguaÔÇôCuric├│) | Solo agregar vacantes con URL p├║blica y evidencia; excluir pr├ícticas | En curso |
| P0 | Mantener tracker actualizado (cerradas/expiradas/postuladas) | Estado/fechas/notas verificadas; sin borrar historial | En curso |
| P1 | Mejorar filtros UI (contrato, remoto, vencimiento) | Filtro usable + tests/build OK | Hecho (parcial) |
| P1 | Normalizar sueldo/contrato para priorizar | Orden/filtro consistente; preferir contrato sobre honorarios | Pendiente |
| P1 | Dedupe y calidad de datos | Sin duplicados por URL/ID; campos obligatorios completos | Pendiente |
| P2 | Adaptadores de fuentes (BNE/OMIL/Computrabajo) | Extracci├│n m├ís robusta sin bypass anti-bot | Pendiente |
| Descartado | Sync autom├ítico Notion | No requerido; proyecto/seguimiento en repo | Descartado |

### Decisiones vigentes
- Priorizar empleos **con contrato** (indefinido/plazo fijo/dependiente) y sueldo sobre m├¡nimo; honorarios solo si el usuario lo decide.
- Priorizar **O'Higgins admin/inventario** y **remoto Chile soporte TI/junior** (sin pr├ícticas).
- Agregar solo ofertas con **URL p├║blica verificada**. Jooble/alertas no son evidencia de vacante.
- Notion: solo por chat MCP, con confirmaci├│n y dry-run antes de aplicar.
- Anti-bot: no bypass; usar fuentes p├║blicas/manual intake.

### Rutina recomendada (manual)
1. Revisar candidatos nuevos (remoto/O'Higgins/soporte TI).
2. Verificar URL p├║blica y evidencia.
3. Agregar/actualizar tracker (build + tests + push).
4. Marcar cerradas/expiradas/postuladas con fecha.
5. Actualizar plan/README solo si cambian n├║meros o reglas.

## An├ílisis de mercado (no es b├║squeda de vacantes)
- **RADAR Laboral** (https://www.subtrab.gob.cl/radarlaboral/): an├ílisis de demanda laboral en Chile/regiones (O'Higgins), ocupaciones y habilidades.
- **ENADI** (https://www.subtrab.gob.cl/enadi/): proyecci├│n de demanda por proyectos de inversi├│n/oficios.
- **Frecuencia sugerida:** RADAR semanal (O'Higgins + nacional) y revisi├│n mensual completa; ENADI mensual o cuando haya nuevos proyectos/regi├│n. Portales de inclusi├│n: verificaci├│n mensual de links.

## B├║squeda de vacantes (separada)
- Portales/BNE/GetOnBrd/ChileTrabajos/otros: b├║squeda diaria de vacantes reales (ya definida en scan diario).

## C├│mo conectar ambos (manual, verificable)
1. Revisar RADAR/ENADI y anotar se├▒ales (ocupaci├│n, regi├│n, per├¡odo, fuente URL).
2. Convertir se├▒al en criterio de b├║squeda (data/search-profile.json: roles/keywords/regi├│n).
3. Buscar vacantes reales en portales y verificar URL/fecha antes de agregar.
4. Registrar evidencia en reports/verification-log.md; solo agregar a data/jobs.json si est├í verificada.
- **L├¡mite:** RADAR/ENADI orientan qu├® buscar; no reemplazan una vacante real verificada.

## Alcance / planificaci├│n de datos
- [ ] Ampliar cobertura geogr├ífica de b├║squeda: incluir corredor ChimbarongoÔÇôRancaguaÔÇôCuric├│/Teno (O'Higgins/Maule norte) adem├ís de O'Higgins y remoto Chile, priorizando soporte TI/junior y tambi├®n No TI verificables.
- [ ] Revisar/normalizar alcance geogr├ífico de empresas (no asumir una sola sede). Prioridad: grandes empleadores con m├║ltiples plantas/sucursales (Carozzi corregido con portal oficial; revisar similares con evidencia).
- [ ] Cuando una empresa tenga varias ubicaciones, registrar "Ubicaci├│n/alcance" con evidencia (portal oficial/fuente) y no una sola comuna por defecto.

## Pendiente t├®cnico (cache/web)
- [ ] Automatizar versi├│n cache-busting (`?v=`) en `index.html` al ejecutar `scripts/build-data.mjs` (o hash por archivo) para evitar que GitHub Pages/navegador sirvan JS/CSS/data viejos.
- [ ] Antes de push UI: `node --check app.js` + `node --test` (regla obligatoria).


## Ideas externas (por evaluar, no aprobadas)
> Fuente de detalle: `docs/REFERENCIAS-EXTERNAS-IDEAS.md` (registro de referencia).  
> Estas ideas **no cambian** el alcance ni las reglas hasta que se aprueben.

| Idea | Uso en este proyecto | Estado | Decisi├│n |
|---|---|---|---|
| ADRs livianos en `docs/adr/` | Registrar decisiones estructurales (cache-busting, modelo candidatos, AI local-first) con contexto/alternativas. | Implementado | Aprobado (2026-12-17) |
| Checklist release/rollback | Checklist corto para GitHub Pages: build/test, cache-bust, push, verificaci├│n en web, rollback por commit. | Implementado | Aprobado (2026-12-17) |
| Convenci├│n de ÔÇ£migraci├│n JSONÔÇØ | Cuando cambie esquema de `data/*.json`, documentar compatibilidad + script + test. | Implementado | Aprobado (2026-12-17) |
| Mantener ÔÇ£comandos can├│nicosÔÇØ en docs | Evitar ambig├╝edad operativa (ya existe en parte: `npm test`, `npm run build`). | Parcial | Mantener |

<!-- PLAN_PROGRESS_START -->
**Resumen autom├ítico v1.2:** 100% (10 ├¡tems)
- V2-1: 100%
- V2-2: 100%
- V2-3: 100%
- V2-4: 100%
- V2-5: 100%
- V2-6: 100%
- V2-7: 100%
- V2-8: 100%
- V2-9: 100%
- V2-10: 100%
<!-- PLAN_PROGRESS_END -->

## Regla operativa: c├│mo detectar cierre/expiraci├│n de vacante
- No asumir cierre por una sola se├▒al d├®bil.
- Evidencia v├ílida: aviso original indica cerrada/expirada/proceso finalizado/no disponible; desaparece del listado oficial con verificaci├│n; fecha de expiraci├│n vencida (evidencia); confirmaci├│n del empleador/fuente oficial.
- **No es evidencia de cierre:** 403, captcha, timeout, error de red, login requerido, cambio temporal de portal.
- 404: registrar incidente/evidencia; solo marcar cerrada si tambi├®n hay confirmaci├│n de baja/expiraci├│n (si no, dejar nota "link ca├¡do/no confirmado").
- Al cerrar: mantener registro (no borrar), `Estado`=Cerrada/Expirada/Descartada, `Ranking`=E, `Porcentaje ingreso`=0, `Cerrada el`/nota con evidencia.

## Plan v1.3 (propuesta, mejora continua)

Objetivo: mejorar calidad operativa y UX sin romper reglas (sin auto-postulaci├│n, sin bypass, sin PII).

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---|---:|---|
| V3-1 | Indicador "stale" (d├¡as desde ├║ltima revisi├│n) + filtro "requiere revisi├│n" | Hecho | 100% | Columna Estado muestra "Revisada hace X d├¡as/sin fecha" y filtro `Revisi├│n` (requiere revisi├│n / reciente). |
| V3-2 | Validaci├│n de esquema JSON en tests/CI (campos, enums, N┬║ fila contiguo) | Hecho | 100% | Test `V3-2` valida esquema/enums de jobs/candidates/contacts/sources; adem├ís normaliz├│ faltantes de esquema en jobs 148-165. |
| V3-3 | Vista r├ípida de acciones (Postular/Revisar/Seguimiento/Cerradas) + filtro menci├│n inclusi├│n s├¡ / Ley no verificada | Hecho | 100% | Barra de acciones r├ípidas + presets (postular/revisar/seguimiento/cerradas/menci├│n s├¡ + ley no verificada). |
| V3-4 | Reporte salud de fuentes (OK/bloqueado/manual/cambi├│) | Hecho | 100% | `scripts/source-health-report.mjs` genera `reports/source-health.{md,json}` desde `data/source-report.json` (local, con fecha). |
| V3-5 | Normalizaci├│n suave ubicaci├│n/modalidad/contrato (sin inventar) | Hecho | 100% | `scripts/normalize-data.mjs` (idempotente). Aplicado: 8 normalizaciones seguras (H├¡bridaÔåÆH├¡brido, Full timeÔåÆFull-time). |

Notas:
- Notion sync descartado (no requerido; proyecto/seguimiento quedan en el repo).
- Alertas/correos nuevos: flujo continuo (investigar -> evidencia -> agregar/cerrar).

## Plan de automatizaci├│n amplia (masiva pero revisada)

Objetivo: capturar m├ís vacantes autom├íticamente desde fuentes permitidas, dejando revisi├│n humana obligatoria antes de `data/jobs.json`.

| ID | Acci├│n | Salida esperada | Estado |
|---|---|---|---|
| A1 | Importador masivo de intake | Script para pegar URLs/texto y generar `data/intake-links.json` (dedupe, normalizaci├│n). | Hecho (`scripts/import-intake-links.mjs`) |
| A2 | Registro de adaptadores por fuente | Definir por fuente: `api/rss/html/manual`, URL base, campos, rate limit, enabled/scan. | Parcial |
| A3 | Parsers seguros por fuente p├║blica | Extraer t├¡tulo/empresa/ubicaci├│n/link/fecha cuando el HTML/API sea p├║blico. | Parcial |
| A4 | Detecci├│n de cambio/rotura de p├ígina | Guardar `lastOk`, `lastError`, `lastCount`, hash de muestra/selector; alertar si 0 resultados inesperados, 403/captcha, o cambia estructura. | Pendiente |
| A5 | Reporte de salud de fuentes | `data/source-report.json/md` con estado: ok, manual, bloqueado, cambi├│ estructura, requiere reprogramar. | Parcial |
| A6 | Ejecuci├│n programada | GitHub Actions corre scan+reporte; commit solo de candidatos/reportes; nunca auto-postula. | Parcial (ya existe) |
| A7 | Cola de revisi├│n humana | Revisar candidatos nuevos, marcar verificado/descartado y reci├®n ah├¡ pasar a `data/jobs.json`. | En curso |
| A8 | Dedupe entre fuentes | Detectar duplicados por URL normalizada + empresa+cargo+ubicaci├│n; marcar ÔÇ£duplicado en otra fuenteÔÇØ pero conservarlo como evidencia. No eliminar ni bajar prioridad del registro principal; vincular fuente secundaria. | Parcial |

Reglas: sin evasi├│n anti-bot/login/captcha; sin PII del usuario; sin datos privados/sensibles de terceros; toda vacante verificada requiere evidencia.
- Regla TOS por fuente (2026-12-17): antes de automatizar una fuente, revisar sus **T├®rminos y Condiciones/pol├¡tica de uso** (prioridad legal) y tambi├®n robots/controles t├®cnicos. Si los TOS proh├¡ben scraping/extracci├│n automatizada o requieren login, usar modo manual/intake de URLs y registrar la restricci├│n. Aunque robots/anti-bot se puedan evadir t├®cnicamente, **no se evaden** en este proyecto.
- Restricci├│n Duoc (2026-12-17): T├®rminos DuocLaboral proh├¡ben herramientas automatizadas de extracci├│n de datos (scraping). Duoc queda en modo manual/intake de URLs; no usar extracci├│n automatizada.
- Regla de incompletos/no verificados (2026-12-17): mantener registros incompletos como `No verificado` (no inventar). Guardar URL/fuente/evidencia y listar campos faltantes para completar despu├®s; no descartarlos solo por faltar detalles.


## Faltante / Plan v1.4 (cerrado, 100%)

> Objetivo: cerrar pendientes operativos sin romper reglas (sin auto-postulaci├│n/contacto, sin bypass/login/captcha/TOS, sin PII). Confirmar antes de cambios de datos/c├│digo/commit.

| ID | Tarea faltante | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V4-1 | Decisi├│n candidatos revisados: MQO Desarrollador/a y Soporte TI Junior (ChileTrabajos 3951527) y Coldwell Banker Analista Programador (3908256) | Hecho | 100% | Ambas agregadas con evidencia browser 2026-12-18 (#175 MQO, #176 Coldwell Banker). |
| V4-2 | Revisi├│n vigencia vacantes ÔÇ£Por revisarÔÇØ/antiguas (con evidencia; sin bypass) | Hecho (alcance verificable) | 100% | 2026-12-18: #34 expirada, #9 cerrada, #20/#35/#106 activas, #30/#38 cerradas por override (Computrabajo sin resultados), #77 expirada, 27 HiringCafe confirmadas activas en browser, #76 enriquecida, #10 cerrada por regla operativa confirmada por usuario. |
| V4-3 | Triage ÔÇ£Nuevos hallazgosÔÇØ (candidatos sin verificar) | Hecho | 100% | 2026-12-18: 450 revisados; 8 duplicados ya en jobs; 2 O'Higgins No TI; 2 Truelogic 410 Gone. |
| V4-4 | Revalidar Empleos P├║blicos por se├▒al | Hecho | 100% | 2026-12-18: curl 403; browser accesible. B├║squeda manual realizada; #177 DIPRECA registrada. |
| V4-5 | Mejora UI de revisi├│n de candidatos (orden/contador pendientes; estado "Visto" local) | Hecho | 100% | Contador pendientes + orden pendientes/nuevos/recientes + subtabs Vacantes/Nuevos hallazgos. `npm test` OK. |
| V4-6 | Cerrar definici├│n/seguimiento v1.4 en docs | Hecho | 100% | Plan actualizado con decisiones/fechas (2026-12-18). |

**Notas de contexto (2026-12-18):**
- `main` actualizado: 178 vacantes / 472 empresas / 18 contactos / 450 candidatos / 118 fuentes.
- Extra confirmado: #178 Usercode SpA (IA/hiperautomatizaci├│n junior, remoto Chile) agregada con evidencia GetOnBrd.
- Regla operativa confirmada por usuario: si no se encuentra oferta en revisi├│n directa/fuente y no hay ficha revisable, se puede cerrar por override documentado; si reaparece, reabrir.

## Notas operativas v1.5
- 2026-12-19: si webfetch devuelve landing/login/anti-bot y no expone ficha (ej. Duoc/Laborum/Jobsora), registrar intento y usar navegador manual-asistido (Chrome conectado). Si aparece login/captcha, el usuario puede resolverlo manualmente; el agente contin├║a solo despu├®s, sin bypass/automatizaci├│n. Si no se puede revisar, dejar `No verificado` con evidencia.
- 2026-12-19: en Duoc/Laborum el link directo puede redirigir; confirmar en la p├ígina/listado propio de la fuente (cargo+empresa). Si la fuente muestra ÔÇ£oferta no encontradaÔÇØ/no existe en su propio listado, registrarlo como evidencia de no encontrada en revisi├│n.

## Plan v1.5 (cerrado, legacy)

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V5-1 | Revisi├│n puntual O'Higgins/soporte TI (2 pasadas) | Hecho | 100% | #179-#182 agregadas con evidencia. #180 corregida URL real (3888442). #181 era duplicado de #131 (conservada como descartada). |
| V5-2 | Triage candidatos top (O'Higgins/TI-junior/remoto Chile) | Hecho | 100% | Sin nuevos accionables (1 falso positivo, 1 duplicado #173). |
| V5-3 | Revalidaci├│n por se├▒al (sin bypass) | Hecho | 100% | Sin cierres pendientes; 2 falsos positivos por parseo fecha (#120/#121) corregidos. |
| V5-4 | UI aviso fecha cierre (factual) | Hecho | 100% | Muestra "Cierra..." / "Fecha cierre pasada (revisar)"; no autocierra. |
| V5-UI | Simplificaci├│n UI P1 | Hecho | 100% | Modo simple/avanzado, menos botones, barra acciones. |
| V5-D1 | Detalle/sueldo por lotes (evidencia) | Hecho | 100% | Lotes 1-12: enriquecidas/revisadas/bloqueadas 59+ IDs (incl. #112 enriquecida por navegador; #41/#138 enriquecidas; #130 #113 #114 #115 #169 #170 #172 no encontradas en Duoc por navegador, cerradas con evidencia; #106 anti-bot Jobsora; #146 login IncluyeLaboral). #35 con salario publicado (boleta $1.000.000 l├¡q, 1 mes). Sin inventar sueldos. |
| V5-R1 | Regla anti-falso-cierre | Hecho | 100% | Antes de cerrar por "No encontrada en revisi├│n", buscar cargo+empresa en otras fuentes. LinkedIn: usar navegador (sesi├│n manual-asistida), no scraping/webfetch directo. |
| V5-UI P2 | Tabla/badges m├ís compactos | Hecho | 100% | CSS compactado (tabla/acciones/badges m├ís densos) sin tocar datos/l├│gica. |
| V5-5 | Nuevas fuentes seguras | Hecho | 100% | Agregada fuente oficial p├║blica: BNE Listado OMIL (directorio). BNE/EmpleosP├║blicos ya exist├¡an; sin scraping/bypass. |
| V5-E1 | Empresas: revisi├│n/enriquecimiento | Hecho | 100% | 474/474 con revisi├│n registrada (2026-12-19). Lote profundo con evidencia: 15+ empresas (BC Tecnolog├¡a, SupportYourApp, Canonical, Mactec, Kibernum, Carozzi, Softys, Euromonitor, SGS, Cencosud, Global66, Principal, USS, ACHS, NTT DATA Chile, etc.). Resto: baseline con URL/estado/nota sin inventar (pendiente enriquecimiento profundo futuro). |
| V5-E2 | P├íginas/fuentes de trabajo: revisi├│n | Hecho | 100% | 119 fuentes revisadas (2026-12-19): categor├¡a/acceso/TOS/├║ltima revisi├│n registradas. URLs rotas corregidas con navegador (Radar Laboral, Empleo 360, mintrab ley inclusi├│n). Se mantuvieron fuentes bloqueadas/anti-bot marcadas como restringidas/manual. |
| V5-E3 | P├íginas/fuentes de inclusi├│n laboral: revisi├│n | Hecho | 100% | Fuentes de inclusi├│n clasificadas y revisadas (2026-12-19). Corregidas referencias MinTrabajo/Subtrab por navegador; dominios ca├¡dos (empleosinclusivos.cl, subdominios antiguos) marcados con evidencia. Sin confundir menci├│n con cumplimiento Ley 21.015. |

## Plan v1.6 (automatizaci├│n segura, acotada)

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V6-1 | GitHub Actions b├║squeda diaria (sin PC) | Hecho | 100% | Workflow programado 3 veces al d├¡a + manual ejecuta b├║squeda segura y publica artifact en `reports/daily/`. Sin commit/push autom├ítico, sin postulaci├│n/contacto. No omite empleos (incluye todos los hallazgos, marcando score/URL). |
| V6-2 | Mejoras peque├▒as (opcional) | Pendiente | 0% | Solo con confirmaci├│n expl├¡cita; 1 mejora por vez; sin auto-edici├│n repo ni loops de agentes. |
| V6-3 | UI m├│vil + ayuda arriba | Hecho | 100% | V6-3a ayuda arriba. V6-3b pulido m├│vil + fix ancho tabla en celular. Validaci├│n visual m├│vil confirmada por usuario (2026-12-19). |
| V6-4 | B├║squeda unificada Vacantes + Nuevos hallazgos | Hecho | 100% | Barra/categor├¡a com├║n filtra ambos subtabs; tabla Nuevos hallazgos alineada; contadores; sincronizaci├│n Vacantes/global/Nuevos hallazgos; perfil aplica a ambos; resumen de resultados y limpiar deja vista inicial. |

| V6-5 | Match/Ranking/Salario/Ley en Nuevos hallazgos (evidencia + preliminar) | Hecho | 100% | V6-5a/c/d hechos. V6-5b validado contra APIs p├║blicas (Remotive/Jobicy/RemoteOK/Arbeitnow) y adaptadores principales corregidos (GetOnBrd/ChileTrabajos/Duoc/normalizeModality). Monitoreo de nuevos adaptadores pasa a V6-7. |

| V6-6 | Flujo "Candidato (sin verificar)" -> revisi├│n -> vacante verificada | Hecho | 100% | V6-6a cola local/UI. V6-6b lotes A1-A40 completados (evidencia inicial). V6-6c promociones solo con confirmaci├│n: #187 MQO (soporte/dev TI junior) y #188 Maquintel (junior software/rob├│tica). V6-6d QA OK. Promociones futuras quedan bajo demanda con evidencia + confirmaci├│n. |

| V6-7 | Automatizaci├│n + expansi├│n de fuentes (agentes sin conflictos) | Hecho | 100% | Fase cerrada (B1-B35 registradas/verificadas, proceso aut├│nomo sin bypass documentado; SURA/Copec descartados por no confirmaci├│n). Sin integraci├│n autom├ítica en daily-search. |
| V6-7b | Expansi├│n continua de fuentes + decisi├│n de integraci├│n por fuente | En curso | 95% | Backlog en curso. B36 ENAP, B37 Metro, B38 Banco de Chile (trabajaenelchile.cl, oficial; nota Imperva) registradas. B39 Codelco (https://www.codelco.com/trabaja-en-codelco / https://empleos.codelco.cl/search/?locale=es_ES, SuccessFactors, p├║blica) verificada 2026-12-20: 17 vacantes visibles, incluye 6ta Reg. O'Higgins; sin calce TI junior observado hoy. Decisi├│n: apta condicionada; no integrar a daily-search autom├ítico a├║n (JS/estructura variable). B40 Entel (https://trabajaenentel.com/chile ÔåÆ https://jobs.airavirtual.com/entel, AIRA) verificada 2026-12-20: landing oficial p├║blica; listado AIRA din├ímico/JS no verificable por fetch simple. Decisi├│n: apta condicionada para monitoreo manual; no integrar a daily-search autom├ítico a├║n; no mezclar con ÔÇ£Entel ConnectÔÇØ (ChileTrabajos/terceros) sin validaci├│n. B41 SONDA (https://carrera.sonda.com/, SuccessFactors, p├║blica) verificada 2026-12-20: portal TI oficial con vacantes Chile visibles (incluye ÔÇ£Desarrollador JuniorÔÇØ RM). Decisi├│n: apta condicionada/prioritaria para monitoreo manual; no integrar a daily-search autom├ítico a├║n (SuccessFactors/JS/cookies). B42 Municipalidad de Rancagua (https://munirancagua.gob.cl/ofertas-laborales; canales relacionados OMIL/CORMUN https://cormun.cl/servicios/trabajaconnosotros.php) verificada 2026-12-20: fuente oficial local O'Higgins; p├ígina ofertas no entreg├│ listado ├║til por fetch simple (posible JS/vac├¡o). Decisi├│n: apta condicionada para monitoreo manual local prioritario; no integrar a daily-search autom├ítico a├║n. B43 Bolsa Nacional de Empleo BNE (https://www.bne.cl/buscar-empleo, oficial Min. Trabajo/ChileAtiende) verificada 2026-12-20: portal p├║blico nacional con filtros por regi├│n (incluye O'Higgins), inclusi├│n y ocupaci├│n. Decisi├│n: apta condicionada para monitoreo manual/semi-autom├ítico; no integrar a daily-search autom├ítico a├║n sin revisar TOS/endpoint y adapter estable. B44 Agrosuper (https://trabajos.agrosuper.cl/, portal oficial enlazado desde agrosuper.cl/personas) verificada 2026-12-20: vacantes p├║blicas visibles, presencia O'Higgins (Rancagua/Lo Miranda/Do├▒ihue etc.). Decisi├│n: apta condicionada para monitoreo manual O'Higgins; no integrar a daily-search autom├ítico a├║n (portal din├ímico). B45 Kibernum (https://kibernum-chile.pandape.computrabajo.com/, portal empleos TI; ecosistema kibernum.com/workibchile.com) verificada 2026-12-20: 95 ofertas visibles, fuerte se├▒al TI. Decisi├│n: apta condicionada para monitoreo manual TI/junior; no integrar a daily-search autom├ítico a├║n (tercero/estructura variable/TOS). B46 BancoEstado (https://bancoestado.trabajando.cl/ / https://bancoestado.hiringroom.com/jobs) verificada 2026-12-20: portales p├║blicos con vacantes activas (incluye TI). Decisi├│n: apta condicionada para monitoreo manual; no integrar a daily-search autom├ítico a├║n (terceros/estructura variable/TOS). B47 Correos de Chile (https://www.correos.cl/ -> https://correos.trabajando.cl/; tambi├®n perfil Laborum oficial enlazado) verificada 2026-12-20: portal p├║blico accesible, vacantes operativas/admin regionales variables. Decisi├│n: apta condicionada para monitoreo manual (cobertura nacional/regional; calce TI/junior no evidente); no integrar a daily-search autom├ítico a├║n (tercero/estructura variable/TOS). B48 Grupo Falabella (https://jobs.falabella.com/ / https://muevete.falabella.com/, enlazado desde sitios oficiales) verificada 2026-12-20: portal p├║blico multi-negocio con ├íreas TI/Data y cobertura nacional. Decisi├│n: apta condicionada para monitoreo manual (O'Higgins+TI/junior/soporte/datos); no integrar a daily-search autom├ítico a├║n (portal din├ímico/estructura variable/TOS). B49 SMU (https://www.smu.cl/contacto, 'Trabaja con nosotros'; portales https://smu.trabajando.cl/ / https://unimarc.trabajando.cl/) verificada 2026-12-20: oficial corporativo, presencia en 16 regiones (incluye O'Higgins). Decisi├│n: apta condicionada para monitoreo manual O'Higgins/No TI y ocasional TI/soporte; no integrar a daily-search autom├ítico a├║n (Rubrika/terceros/estructura variable/TOS). B50 Nestl├® Chile (https://www.nestle.cl/trabajos / buscar-trabajos; SuccessFactors nestleHRprdBX; https://nestle.pandape.computrabajo.com/) verificada 2026-12-20: oficial p├║blica, incluye ├írea IT y vacantes nacionales. Decisi├│n: apta condicionada para monitoreo manual (IT/junior/ubicaciones cercanas; O'Higgins no verificado en muestra); no integrar a daily-search autom├ítico a├║n (SuccessFactors/Pandap├®/estructura variable/TOS). B51 Cencosud (https://www.cencosud.com/ -> https://empleos.cencosud.com/; https://cencosud.csod.com/ux/ats/careersite/5/home?c=cencosud; https://cencosud.trabajando.cl/) verificada 2026-12-20: oficial pública, cobertura nacional retail/corporativo/digital. Decisión: apta condicionada para monitoreo manual (O'Higgins+TI/junior/soporte/datos); no integrar a daily-search automático aún (CSOD/terceros/estructura variable/TOS). B52 CCU (https://www.trabajaenccu.cl/ / https://ccu.trabajando.cl/, referenciado por canales oficiales CCU) verificada 2026-12-20: portal público con vacantes/prácticas multi-región. Decisión: apta condicionada para monitoreo manual (O'Higgins/cercanas, TI/soporte/admin o No TI según oferta); no integrar a daily-search automático aún (portal tercero/estructura variable/TOS). B53 Walmart Chile (https://postulawalmartchile.cl/, oficial; enlazado desde walmartchile.cl) verificada 2026-12-20: portal público nacional (retail/DC/plantas), evidencia pública incluye operación en Rancagua/O'Higgins. Decisión: apta condicionada para monitoreo manual O'Higgins/No TI y ocasional TI/corporativo; no integrar a daily-search automático aún (portal dinámico/estructura variable/TOS). B54 Copec (https://ww2.copec.cl/nuestra-empresa/trabaja-con-nosotros -> LinkedIn jobs oficial https://www.linkedin.com/company/copec-s.a./jobs) verificada 2026-12-20: fuente oficial pública; canal de vacantes en LinkedIn. Decisión: apta condicionada para monitoreo manual-asistido (sin scraping/webfetch detalle LinkedIn; cobertura nacional/O'Higgins posible). No integrar a daily-search automático. B55 Municipalidad de Rengo (https://municipalidadrengo.cl/; OMIL https://municipalidadrengo.cl/tramites-y-servicios/tramites-municipales/omil; concursos en noticias) verificada 2026-12-20: sitio oficial público, llamados/convenio SENCE OMIL; sin portal ATS estable. Decisión: apta condicionada para monitoreo manual local O'Higgins (No TI/roles públicos; TI/junior ocasional). No integrar a daily-search automático. B56 CGE (https://www.cge.cl/trabaja-con-nosotros -> https://cge.trabajando.cl/) verificada 2026-12-20: portal oficial/público; evidencia pública de vacantes O'Higgins/Rancagua (disponibilidad variable). Decisión: apta condicionada para monitoreo manual O'Higgins (roles técnicos/admin; TI/junior según oferta); no integrar a daily-search automático aún (tercero/estructura variable/TOS). Pendiente: B57+ y decisiones de integración por fuente (lote pequeño, con confirmación). |
| V6-11 | Nuevos hallazgos: trazabilidad promoci├│n -> Vacantes (sin borrar) | Hecho | 100% | Candidatos promovidos marcados con trazabilidad (sin borrar). Build/UI descuentan promovidos del contador (nuevos vs historial). Script `scripts/mark-promoted-candidates.mjs` + regla en `AGENTS.md` para automatizar al promover. |

| V6-8 | Automatizaci├│n del flujo de plan (lotes -> QA -> push con aceptaci├│n) | Hecho | 100% | V6-8a: `npm run gate` listo. V6-8b: plan actualizado con lotes reales. V6-8c: CI incluye consistencia (`check-consistency.mjs`) + validate/test/security-check. V6-8d: consistencia reforzada (detecta hu├®rfanos en `reports/url-patterns`) y referencia faltante `nestle.md` corregida en README. |
| V6-9 | Revisi├│n web de campos `No verificado` (priorizados) | Hecho | 100% | L1-L5 completados (2026-12-20). Bloqueados resueltos por verificaci├│n en navegador real (sin bypass): #165/#7/#129/#162 actualizados con evidencia; #18 cerrada por 'oferta ya no disponible' en Computrabajo (evidencia browser). L2-L4 verificados con evidencia; no publicados/bloqueados documentados. L5 sin promocionables nuevos. #28 Ley inclusi├│n corregida (menci├│n != cumplimiento). |
| V6-10 | Mejora de agentes/flujo (sin conflictos) | Hecho | 100% | P1-P3 completado: mejoras en `.opencode/agents/*` (handoffs, gate, lotes, descubrimiento aut├│nomo V6-7, QA/reglas) + regla de lotes/auto-selecci├│n en `AGENTS.md`. |
| V6-12 | Promoci├│n candidatos -> Vacantes (remotos + presenciales/h├¡bridos, por lotes con evidencia) | En curso | 22% | Selecci├│n autom├ítica por lotes: O'Higgins/cercano, TI/soporte/datos jr, luego h├¡brido/presencial Chile, luego remoto CL (worldwide solo si calce claro). Verificar URL/evidencia antes de promover; sin bypass. Marcar promovidos con trazabilidad (V6-11). Cola B (Promotables Queue) implementada: workflow `.github/workflows/promotables-queue.yml` cada 1 hora (`0 * * * *`) + manual; lote 50; usa `scripts/build-promotables.mjs` (`npm run promotables`); sube artifact `promotables-queue`; NO modifica `data/jobs.json`; NO auto-postula/contacta/bypass; LinkedIn se marca `manual_politica_fuente` sin fetch. Lote remoto 0 (2026-12-20): 2 verificados; promovida #194 Data Analyst I (Signant Health, remoto CL) y SRE Jr revisado sin calce. Lote presencial/h├¡brido 1 (2026-12-20, triage paralelo 2 agentes): 10 revisados, 0 promovidos. Lote remoto 2 (2026-12-20, triage paralelo 2 agentes): 6 revisados, 0 promovidos. Lote 3 (2026-12-20, triage paralelo 2 agentes, cola B): 10 revisados con evidencia (Agrosuper Rancagua PMO 3+ a├▒os, Azure/backup/SOC/CTI/Threat Hunting/QA/analytics/dev senior-mid), 0 promovidos; 1 revisado sin calce prioritario (O'Higgins) y 9 descartados no calce. Ajuste: contador "nuevos hallazgos" excluye tambi├®n revisados/descartados (no solo promovidos). |

Guardrails v1.6:
- No auto-postular, no contactar, no bypass.
- Sin loops de ÔÇ£mejora infinitaÔÇØ: m├íximo 3 corridas diarias programadas + mejoras solo por tarea confirmada.
- Fuentes solo p├║blicas/permitidas; hallazgos como candidatos/no verificados.

Notas v1.5:
- Tracker actual: 186 vacantes / 474 empresas / 18 contactos / 450 candidatos / 119 fuentes.
- Varias vacantes abiertas siguen sin sueldo num├®rico publicado (algunas solo en fuentes con login/captcha/anti-bot).
