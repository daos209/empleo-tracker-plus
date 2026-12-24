# Plan de avance y cierre al 100 %

**Última revisión:** 2026-12-20
**Alcance que se mide:** versión 1.0 del proyecto estático + búsqueda diaria.
**Regla central:** el avance se mide por criterios cumplidos, no por tiempo ni por cantidad de commits. Un ciclo termina cuando su criterio de aceptación está cumplido o cuando se declara bloqueado/diferido.

---


## Avance (% actualizable)

| Área | % | Nota |
|---|---:|---|
| v1.0 | 100% | Cerrada |
| v1.1 | 100% | Cerrada |
| v1.2 (alcance planificado/manual) | 100% | 10/10 |
| Inclusión (decisión documentada) | 100% | 165/165; incluye overrides manuales documentados |
| Revisión browser fuentes activas (lote) | 100% | Fuentes activas del tracker revisadas (Duoc, CT, CL, Lab, Trabajando, GetOnBrd, HiringCafe, BNE/Accenture/Google/Remotive/etc.). Cierres evidenciados: Nº72, Nº141. Alertas/correos nuevos = flujo continuo |
| TOS/automatización segura | 100% | Revisión operativa completa (2026-12-18): todas las fuentes con decisión registrada (manual/conservador/condiciones). No asesoría legal; revalidar si cambian TOS. |
| Notion sync | N/A | Descartado (no requerido; proyecto/seguimiento quedan en el repo) |

_Actualizar estos % en cada sesión cuando cambie el estado._

## 1. Qué significa “100 %”

El 100 % **no** significa cubrir todas las vacantes del mercado: el mercado cambia todos los días. Significa que la **versión 1.0** cumple todo su alcance definido y queda en modo mantenimiento.

La versión 1.0 alcanza el 100 % cuando:

- todos los ítems **P0** de la tabla están en `Hecho`;
- `npm test` pasa;
- el último despliegue de GitHub Pages terminó bien;
- la última ejecución del workflow diario terminó bien;
- no hay datos personales, secretos ni auto-contacto;
- la documentación y este plan están actualizados;
- no queda ningún bloqueo P0 abierto.

Cuando eso ocurra:

1. marcar la tabla como `100 %`;
2. crear el tag `v1.0.0` como punto de cierre;
3. pasar a **mantenimiento**: solo se abren incidentes o mejoras de una versión posterior.

Las ideas nuevas **no reabren** la v1.0. Se anotan en el backlog v1.1.

---

## 2. Dos bucles separados

### A. Bucle de construcción (finito)

Sirve para construir y cerrar la v1.0. Tiene fases, criterios y un final claro.

- Entrada: un ítem P0 con criterio de aceptación.
- Trabajo: implementar, probar y dejar evidencia.
- Salida: `Hecho`, `Bloqueado`, `Diferido` o `Descartado`.
- Final: todos los P0 en `Hecho` → 100 % de la v1.0.

### B. Bucle operativo diario (continuo, automático)

Sirve para que aparezcan candidatos nuevos cada día. **No es un loop de desarrollo eterno** y no impide cerrar la v1.0.

- Se ejecuta solo con GitHub Actions.
- Éxito = scan + tests + commit + deploy completados.
- Una ejecución fallida es un incidente de mantenimiento, no una razón para reabrir todo el proyecto.
- Si fallan 3 ejecuciones seguidas, se abre un incidente, se pausa el trabajo de mejoras y se corrige el workflow.
- Los candidatos siguen siendo `Candidato sin verificar`; el escaneo no verifica, no contacta y no postula.

---

## 3. Fases y puertas

| Fase | Objetivo | Criterio de salida | Estado |
|---|---|---|---|
| 0. Inventario | Entender datos, fuentes, reglas y restricciones | Reglas de datos y alcance documentados | Hecho |
| 1. Datos | Tracker verificado, empresas, contactos y respaldos | 107 vacantes, 222 empresas, 7 canales, tests de datos | Hecho |
| 2. Interfaz | Buscar, filtrar, revisar y exportar | Página estática funcional; `Nuevos` y `Mi búsqueda` | Hecho |
| 3. Automatización | Scan diario + candidatos separados + Pages | Workflow diario, commit del bot y deploy | Hecho |
| 4. Cierre 1.0 | Actions actualizadas, tests, plan y publicación | Tabla P0 completa + Pages + workflow verificados | Hecho |
| 5. Mantenimiento | Operar, corregir incidentes y evaluar v1.1 | Revisión semanal; sin nuevos P0 | Continuo |

**Regla de puerta:** no se avanza a la fase siguiente si queda un P0 de la fase actual abierto, salvo que se declare explícitamente `Bloqueado` y se saque del alcance 1.0.

---

## 4. Tablero P0 de la v1.0

El porcentaje de avance se calcula así:

```text
avance = P0 en Hecho / P0 totales × 100
```

No se usa el tiempo transcurrido ni la cantidad de archivos modificados.

| ID | Entregable | Criterio de aceptación | Estado |
|---|---|---|---|
| P0-01 | Datos verificados | 107 vacantes, 222 empresas y 7 canales con tests | Hecho |
| P0-02 | Interfaz y filtros | Búsqueda, filtros, fichas, CSV y respaldos funcionando | Hecho |
| P0-03 | Mi búsqueda | Cada persona puede filtrar por su carrera, oficio o cargo; perfil solo en `localStorage` | Hecho |
| P0-04 | Scan diario | Workflow diario + manual, candidatos separados y sin verificar | Hecho |
| P0-05 | Privacidad | Sin nombre, CV, teléfono, correo personal, dirección, foto ni secretos | Hecho |
| P0-06 | Sin auto-contacto | No auto-postular, no enviar correo, no scraping de LinkedIn, no bulk | Hecho |
| P0-07 | Actions actualizadas | `checkout@v7`, `setup-node@v7`, Node 24 y actions de Pages vigentes | Hecho |
| P0-08 | Tests completos | `npm test` pasa con los datos actuales | Hecho |
| P0-09 | Plan y documentación | Este documento enlazado desde README y reglas de cierre visibles | Hecho |
| P0-10 | Publicación | Cambios publicados en `main` y Pages desplegado | Hecho |
| P0-11 | Workflow verificado | Última ejecución del scan actualizado termina bien | Hecho |

**Avance actual:** 11 / 11 P0 = **100 %** del alcance v1.0.

**Cierre v1.0:** 2026-12-12. Tag de cierre: `v1.0.0`. El proyecto queda en modo mantenimiento; la búsqueda diaria continúa como operación automática.

---

## 5. Loop de trabajo con salida

Cada ítem se trabaja así:

1. **Entrada:** elegir un solo ítem P0/P1 con criterio de aceptación y evidencia esperada.
2. **Timebox:** una sesión de 45–90 minutos o un día como máximo.
3. **Ejecución:** cambio pequeño + prueba + evidencia (test, captura, link o log).
4. **Salida:** marcar `Hecho`, `Bloqueado`, `Diferido` o `Descartado`.
5. **Registro:** actualizar la tabla, el README o el backlog y hacer commit.

### Reglas para no quedar en bucle

- **Un objetivo principal por sesión.** No abrir tres frentes a la vez.
- **Máximo 2 intentos idénticos.** Al tercero, cambiar de método o declarar bloqueo.
- **Si no hay evidencia nueva, se cierra la sesión.** No repetir por inercia.
- **Si depende de una credencial, permiso o API externa, se marca `Bloqueado`.** No se reintenta en cada vuelta.
- **Si aparece una idea nueva, va al backlog.** No se implementa en medio del cierre.
- **Si un test falla, se corrige antes de agregar otra función.**
- **No se empuja un cambio sin `npm test`.**
- **No se toca el tracker verificado para “hacer que pase” un test.**
- **No se inventan datos para completar una tabla.**

### Criterios de parada de una tarea

| Situación | Acción |
|---|---|
| Criterio de aceptación cumplido | Cerrar y no seguir puliendo |
| Dos intentos sin avance | Cambiar método o declarar bloqueo |
| Dependencia externa no disponible | `Bloqueado` + responsable + próxima revisión |
| Idea fuera del alcance 1.0 | Mover al backlog v1.1 |
| Riesgo de dato personal o contacto automático | Detener y revisar antes de continuar |

---

## 6. Definición de terminado (Definition of Done)

Un ítem está `Hecho` solo si cumple todo lo que corresponda:

- [ ] El cambio está implementado.
- [ ] `npm test` pasa.
- [ ] No se agregaron datos personales ni secretos.
- [ ] No se agregó auto-postulación, auto-contacto ni scraping prohibido.
- [ ] Los datos nuevos siguen siendo `No verificado` cuando corresponde.
- [ ] La documentación afectada está actualizada.
- [ ] Hay evidencia verificable: test, link, log o captura.
- [ ] El cambio está commiteado y, si corresponde, publicado.

### Cierre de la v1.0

- [x] P0-01 a P0-11 en `Hecho`.
- [x] `npm test` verde (14/14).
- [x] Pages responde con la versión nueva.
- [x] Último `daily-scan` verde.
- [x] Sin P0 bloqueados.
- [x] Tabla de avance en 100 %.
- [x] Tag `v1.0.0` creado como punto de cierre.

---

## 7. Backlog fuera de la v1.0

Estos ítems no impiden llegar al 100 % de la v1.0. Se trabajan después o quedan bloqueados.

### Plan v1.1

El plan detallado está en [`PLAN-V1.1.md`](PLAN-V1.1.md). La v1.1 quedó cerrada al **100 %** con **6/6 P0**:

1. Filtros guardados.
2. Exportar candidatos filtrados.
3. Deduplicación visible.
4. Métricas de fuentes.
5. Accesibilidad y móvil.
6. Release v1.1.0.

El resto (más fuentes LATAM, historial por vacante, sinónimos y más ejemplos) es P1 y queda como backlog posterior; no reabre la v1.1.

### Backlog siguiente (candidato v1.2)

| Ítem | Objetivo | Criterio de salida |
|---|---|---|
| Notion sin discrepancias (asistido por chat/MCP) | Mantener local y Notion alineados sin sync automático GitHub→Notion | Dry-run diff por `Nº fila`/`Link original`; aplicar solo cambios confirmados en lotes; registro de fecha/resultado; sin duplicados |
| Más fuentes LATAM | Aumentar cobertura | 2–3 fuentes nuevas con pruebas y sin romper scan |
| Historial por vacante | Ver cambios | Registro de cambios verificables por vacante |
| Filtro remoto Chile/LATAM vs global | Evitar resultados no deseados | Toggle filtro ubicación; por defecto se muestran todas las vacantes (incluye worldwide); Chile/LATAM disponible para excluir worldwide |
| Calidad de candidatos | Menos ruido | Dedupe URL distinta, ocultar visto, descartar local |
| Vista postulaciones | Seguimiento manual | Lista postuladas + fecha/próximo paso, sin auto-envío |
| Alertas locales de perfil | Detectar calces | Aviso en navegador para nuevos candidatos que calzan; sin correo |
| Exportación manual de cambios | Respaldo/Notion | CSV/paquete diario para copiar a Notion sin sync automático |
| Cola de verificación de candidatos | Evitar que queden sin verificar | Lista priorizada (nuevo/antiguo, calce perfil, fuente), checklist de verificación (link activo, duplicado, condiciones, evidencia), marcar verificado/descartado/bloqueado con fecha; sin auto-postular |

## v1.2 (cerrado, legacy)

**Progreso v1.2:** cerrado/legacy (v1.0 y v1.1 cerradas al 100%). Snapshot histórico: 164 vacantes, 461 empresas, 16 contactos, 450 candidatos (revisados por metadatos; 0 pendientes manuales), 112 fuentes.

| ID | Prioridad | Tarea | Criterio de listo | Estado | % |
|---|---|---|---|---|---|
| V2-1 | P0 | Cola de ofertas por verificar (leads, no personas) | Priorizar vacantes activas TI/soporte/dev/remoto Chile; checklist (link activo, duplicado, condiciones, evidencia), marcar verificado/descartado/bloqueado con fecha; solo agregar a jobs.json si calza. El pool es intake, no objetivo. | Hecho para pool actual (450 candidatos clasificados; 0 pendientes manuales; evidencia en `reports/verification-log.md`). Regla continua: todo candidato nuevo entra como sin verificar. | 100% |
| V2-2 | P0 | Filtro remoto Chile/LATAM vs global | Toggle filtro ubicación; por defecto se muestran todas (incluye worldwide); permite excluir worldwide con Chile/LATAM | Hecho (UI + filtro local; default actualizado a todas para mostrarlas en la tabla) | 100% |
| V2-3 | P0 | Calidad de candidatos | Dedupe URL distinta, ocultar visto, descartar local, priorización por calce | Hecho (dedupe URL, ocultar vistos/descartados, estado local persistente, limpieza local; priorización por calce por perfil) | 100% |
| V2-4 | P0 | Notion (solo lectura en repo + sync asistido) | BD Notion como referencia/registro manual: `Empleo Tracker +` (https://www.notion.so/2ed260887a6b80d8a5a0f096f23e94a4); repo sigue siendo fuente para GitHub Pages. Export manual/paquete listo (seguimiento CSV, reportes JSON/MD, sync por chat MCP con confirmación). Sync automático queda fuera por falta de credencial/token en repo (dependencia externa, no evadir). | Hecho (modo manual/asistido; auto-sync bloqueado por credencial externa) | 100% |
| V2-5 | P1 | Más fuentes Chile (extracción real) | Agregar extraction para fuentes públicas permitidas; registrar SIEMPRE en empresas/fuentes aunque no haya candidato. Fuentes con JS/login/TOS/anti-bot quedan en modo manual/intake (sin evasión). | Hecho (alcance permitido): extractores públicos activos (GetOnBoard/ChileTrabajos/PortalTrabajo/indeed-cl/Remotive/Jobicy/RemoteOK/Arbeitnow). Duoc/LinkedIn/manual-only por TOS/bloqueo; otras pendientes solo como manual/intake. | 100% |
| V2-6 | P1 | Vista postulaciones/seguimiento manual | Lista postuladas + fecha/próximo paso/recordatorio local; sin auto-envío | Hecho (tab Seguimiento local, próximo paso/recordatorio, export CSV) | 100% |
| V2-7 | P1 | Historial y exportación manual | Historial por vacante (cambios verificables) + exportación CSV/paquete diario para Notion manual | Hecho: historial local por vacante (modal), seguimiento CSV, reportes JSON/MD diarios para paquete manual. | 100% |
| V2-8 | P1 | Scraping/APIs por fuente permitida | Implementar método por fuente: API/RSS/HTML según permita su ToS/tecnología; health check y fallback a manual | Hecho (alcance permitido): método por fuente (api/rss/html/manual), health en source-report (`lastOk/lastError/lastCount/status/accessMode`), fallback manual ante bloqueo/JS/TOS. Sin evasión. | 100% |
| V2-9 | P2 | CVs y flujo borradores | UI CV verificado; seleccionar CV base; generar borradores/carta/postulación personalizada; registro manual | Hecho: plantillas CV/borrador, versión CV local, adjunto local opcional, checklist manual CV+postulación, registro en Seguimiento. Sin auto-envío. | 100% |
| V2-10 | P1 | Verificar postulantes en vacantes verificadas | Registrar número de postulantes cuando la fuente lo publica; si no, “No publicado por fuente” con evidencia | Hecho (116/116 revisadas: 53 con número publicado, 63 sin número publicado por fuente; evidencia 2026-12-13) | 100% |

- Regla de automatización (2026-12-17): automatizar lo máximo posible (scan/report/validación/build), pero **toda incorporación de vacante debe ser revisada** con evidencia antes de pasar a `data/jobs.json`. Fuentes bloqueadas/JS/login se marcan manuales (sin evasión).

- Regla manual/automatización por versión (2026-12-17): lo manual no se elimina: avanza en versiones nuevas junto con automatización permitida. Cada página/fuente tiene TOS distintos; si no se puede automatizar legalmente, se mantiene flujo manual/intake.

### Regla de seguimiento
- No marcar tarea como completa sin evidencia (commit/test/registro).
- Cada tarea cerrada actualiza este porcentaje y `docs/ESTADO.md`.
- Los candidatos permanecen "sin verificar" hasta pasar checklist manual.

### Bloqueados o fuera de alcance

| Ítem | Estado | Motivo |
|---|---|---|
| Sincronización automática GitHub→Notion | Bloqueado | Requiere integración/token separado; no se guardan secretos en el repo. Actualización asistida por chat/MCP sí es posible con confirmación, sin conectar GitHub a Notion |
| Actualización de perfil LinkedIn | Bloqueado | Sin API/connector; no se hace scraping ni edición automática |
| CV definitivo | Bloqueado | Faltan datos verificables y renderizador; conservar DOCX corregido |
| 3M Workday | Bloqueado | Errores de API/renderizado; un bloqueo no es cierre |
| Tarea programada local de Windows | Pendiente | No registrada/verificada; GitHub Actions sí está activo |
| `SkeletonAPP` CVE | Fuera de este repo | Rama/PR separada; no merge sin autorización |
| Auto-postulación / contacto masivo | Prohibido | Regla del proyecto |

---

## 8. Operación diaria saludable

No se revisa a mano cada día para “ver si funciona”. Se revisa el estado del workflow:

```powershell
gh run list --workflow=daily-scan.yml --limit 5
gh run list --workflow=pages.yml --limit 5
```

- **Verde:** no hacer nada; seguir con el plan.
- **Rojo 1 vez:** revisar el paso fallido; puede ser transitorio.
- **Rojo 3 veces seguidas:** abrir incidente, pausar mejoras y corregir.
- **Candidatos nuevos:** se revisan manualmente antes de cualquier contacto.
- **Nunca:** auto-postular, enviar correos automáticos o hacer scraping de LinkedIn.

---

## 9. Registro de avance

| Fecha | Cambio | Evidencia | Estado |
|---|---|---|---|
| 2026-12-09 | Base estática, datos, filtros, respaldos y Pages | Tests y sitio publicado | Hecho |
| 2026-12-10 | Búsqueda por carrera/oficio, sanitización y candidatos ampliados | Tests y prueba de UI | Hecho |
| 2026-12-12 | Acciones actualizadas, plan de cierre y publicación | `npm test` 14/14; Pages 200; daily-scan 49014728536 success; tag `v1.0.0` | Hecho |
| 2026-12-12 | README breve y detalles movidos a `docs/` | README 4,5 KB; 4 guías nuevas; `npm test` | Hecho |
| 2026-12-12 | Panel de avance para uso | `docs/ESTADO.md`; banner en el sitio; 11/11 P0; tests 16/16 | Hecho |
| 2026-12-12 | Plan v1.1 creado | `docs/PLAN-V1.1.md`; 0/6 P0; alcance y fases | Planificado |
| 2026-12-12 | v1.1.0 cerrada | Filtros guardados, export CSV candidatos, duplicados, métricas de fuentes, accesibilidad/móvil; `npm test` 19/19; Pages/daily scan verdes; tag `v1.1.0` | Hecho |
| 2026-12-18 | Alineación v1.2 + inclusión (lotes) | `data/status.json/js` alineado (v1.2 10/10 alcance manual); inclusión revisada por evidencia/espejos; registro 78 Sí / 82 No / 4 pendientes (lote) | Hecho |
| 2026-12-18 | Revisión browser Duoc + cierre Nº32 | Duoc (sesión iniciada): 108/109/116 cerradas por "oferta no fue encontrada"; 112/113/114/115/130 re-verificadas activas sin mención inclusión. Nº32 cerrada excepcional (sin publicación verificable). Estado final inclusión: 78 Sí / 85 No / 1 No verificado (ID 32 cerrado). `npm test` OK; commits `c1b45c8`,`897cbee` | Hecho |

---

## 10. Revisión y cierre

- **Cada sesión:** actualizar la tabla P0 y el registro.
- **Cada semana:** revisar backlog, workflows y bloqueos.
- **Al llegar a 100 %:** declarar v1.0 cerrada, crear el tag `v1.0.0` y pasar a mantenimiento.
- **Después del cierre:** solo incidentes P0 y mejoras v1.1; no reabrir la v1.0 por ideas nuevas.

## Registro de decisiones (operación)
- 2026-12-13: Protección anti-bot/scraping para el sitio público: **no prioritaria por ahora**.
- 2026-12-18: Revisión manual-asistida por browser: **disponible** (lote, más automatizada que revisión manual). Requiere sesión iniciada por el usuario en el navegador conectado; sin ingreso de credenciales por el agente, sin bypass/login/captcha/anti-bot, y respetando TOS. Evidencia visible antes de marcar/cerrar.
- 2026-12-18: Caso excepcional (puede repetirse): si una vacante confidencial no tiene publicación verificable (URL redirige/listado sin detalle o no se encuentra tras revisión manual), se puede **cerrar** con nota/evidencia de búsqueda y decisión del usuario; se conserva el registro (no se elimina) y no se inventa mención de inclusión (queda No verificado si no hubo texto).
- 2026-12-18: Errores/fallos externos (variados, pueden repetirse): 404/410, 403/bloqueo, 5xx, timeout, redirección a listado, JS vacío, login wall, DOM cambiado, aviso removido, duplicado/republicación, etc. Tratar caso a caso: registrar evidencia/fecha, no asumir cierre ni mención de inclusión sin texto visible; si luego aparece la misma vacante se actualiza; si difiere, se verifica como registro distinto.

## Control de cambios TOS (cómo saber si cambió)
- Revisión cuando haya señal o necesidad (no fija): antes de automatizar, al ver 403/429/bloqueo/captcha/login/cambio API-HTML, o si se detecta cambio legal.
- Abrir URL de términos/API en browser y comparar cambios.
- Registrar evidencia/fecha en `reports/tos-review.md` y decisión en `data/sources.json`.
- Si hay duda o restricción nueva: pasar a manual/intake (sin bypass).
- 2026-12-13: Referencias oficiales inclusión laboral (para verificación, no prueba por vacante): trabajoydiscapacidad.gob.cl (normativa/gestores/datos), BNE sección inclusiva (https://www.bne.cl, https://ms.bne.cl/ley-de-inclusion-laboral), Senadis (Ley 21.015/guías), Dirección del Trabajo (registro contratos), Incluyeme/Incluye Laboral/fundaciones como canales de intermediación. Regla tracker: no marcar Ley inclusión=Sí sin evidencia de vacante/empleador + tamaño/obligación + credencial válida.
- 2026-12-15: Fuentes de inclusión laboral/empleo agregadas y visibles en GitHub (`data/sources.json` + `data/source-report.*`, `scan:false` cuando corresponde) y documentadas en `docs/FUENTES-INCLUSION-LABORAL.md`. Incluye BNE (filtro discapacidad), SENCE Discapacidad, Emplea X Chile, Fundación Emplea/Linktree, TACAL, AVANZA Inclusión, OMIL Rancagua/Muni Rancagua, Indeed/Opcionempleo/Torre, etc. No guardar datos personales.
- 2026-12-18: Revisión inclusión (mención/norma) en lote con navegador (público, sin bypass). ChileTrabajos + HiringCafe + Computrabajo (detalle) + Duoc (sesión iniciada por usuario, revisión manual). Resultado: 78 Sí / 85 No / 1 No verificado (Nº32 Computrabajo redirige a listado; confidencial, sin espejo confirmado). Reporte: `reports/inclusion-pending-manual-2026-12-18.md`.


---

## 6. v1.2 (cerrado, legacy) - planificación operativa

**Objetivo:** mejorar búsqueda/verificación sin romper reglas (sin auto-postulación, sin PII, sin bypass anti-bot).

### Prioridades
| Prioridad | Tarea | Criterio de salida | Estado |
|---|---|---|---|
| P0 | Verificar candidatos pendientes (soporte TI/junior remoto Chile, corredor Chimbarongo–Rancagua–Curicó) | Solo agregar vacantes con URL pública y evidencia; excluir prácticas | En curso |
| P0 | Mantener tracker actualizado (cerradas/expiradas/postuladas) | Estado/fechas/notas verificadas; sin borrar historial | En curso |
| P1 | Mejorar filtros UI (contrato, remoto, vencimiento) | Filtro usable + tests/build OK | Hecho (parcial) |
| P1 | Normalizar sueldo/contrato para priorizar | Orden/filtro consistente; preferir contrato sobre honorarios | Pendiente |
| P1 | Dedupe y calidad de datos | Sin duplicados por URL/ID; campos obligatorios completos | Pendiente |
| P2 | Adaptadores de fuentes (BNE/OMIL/Computrabajo) | Extracción más robusta sin bypass anti-bot | Pendiente |
| Descartado | Sync automático Notion | No requerido; proyecto/seguimiento en repo | Descartado |

### Decisiones vigentes
- Priorizar empleos **con contrato** (indefinido/plazo fijo/dependiente) y sueldo sobre mínimo; honorarios solo si el usuario lo decide.
- Priorizar **O'Higgins admin/inventario** y **remoto Chile soporte TI/junior** (sin prácticas).
- Agregar solo ofertas con **URL pública verificada**. Jooble/alertas no son evidencia de vacante.
- Notion: solo por chat MCP, con confirmación y dry-run antes de aplicar.
- Anti-bot: no bypass; usar fuentes públicas/manual intake.

### Rutina recomendada (manual)
1. Revisar candidatos nuevos (remoto/O'Higgins/soporte TI).
2. Verificar URL pública y evidencia.
3. Agregar/actualizar tracker (build + tests + push).
4. Marcar cerradas/expiradas/postuladas con fecha.
5. Actualizar plan/README solo si cambian números o reglas.

## Análisis de mercado (no es búsqueda de vacantes)
- **RADAR Laboral** (https://www.subtrab.gob.cl/radarlaboral/): análisis de demanda laboral en Chile/regiones (O'Higgins), ocupaciones y habilidades.
- **ENADI** (https://www.subtrab.gob.cl/enadi/): proyección de demanda por proyectos de inversión/oficios.
- **Frecuencia sugerida:** RADAR semanal (O'Higgins + nacional) y revisión mensual completa; ENADI mensual o cuando haya nuevos proyectos/región. Portales de inclusión: verificación mensual de links.

## Búsqueda de vacantes (separada)
- Portales/BNE/GetOnBrd/ChileTrabajos/otros: búsqueda diaria de vacantes reales (ya definida en scan diario).

## Cómo conectar ambos (manual, verificable)
1. Revisar RADAR/ENADI y anotar señales (ocupación, región, período, fuente URL).
2. Convertir señal en criterio de búsqueda (data/search-profile.json: roles/keywords/región).
3. Buscar vacantes reales en portales y verificar URL/fecha antes de agregar.
4. Registrar evidencia en reports/verification-log.md; solo agregar a data/jobs.json si está verificada.
- **Límite:** RADAR/ENADI orientan qué buscar; no reemplazan una vacante real verificada.

## Alcance / planificación de datos
- [ ] Ampliar cobertura geográfica de búsqueda: incluir corredor Chimbarongo–Rancagua–Curicó/Teno (O'Higgins/Maule norte) además de O'Higgins y remoto Chile, priorizando soporte TI/junior y también No TI verificables.
- [ ] Revisar/normalizar alcance geográfico de empresas (no asumir una sola sede). Prioridad: grandes empleadores con múltiples plantas/sucursales (Carozzi corregido con portal oficial; revisar similares con evidencia).
- [ ] Cuando una empresa tenga varias ubicaciones, registrar "Ubicación/alcance" con evidencia (portal oficial/fuente) y no una sola comuna por defecto.

## Pendiente técnico (cache/web)
- [ ] Automatizar versión cache-busting (`?v=`) en `index.html` al ejecutar `scripts/build-data.mjs` (o hash por archivo) para evitar que GitHub Pages/navegador sirvan JS/CSS/data viejos.
- [ ] Antes de push UI: `node --check app.js` + `node --test` (regla obligatoria).


## Ideas externas (por evaluar, no aprobadas)
> Fuente de detalle: `docs/REFERENCIAS-EXTERNAS-IDEAS.md` (registro de referencia).  
> Estas ideas **no cambian** el alcance ni las reglas hasta que se aprueben.

| Idea | Uso en este proyecto | Estado | Decisión |
|---|---|---|---|
| ADRs livianos en `docs/adr/` | Registrar decisiones estructurales (cache-busting, modelo candidatos, AI local-first) con contexto/alternativas. | Implementado | Aprobado (2026-12-17) |
| Checklist release/rollback | Checklist corto para GitHub Pages: build/test, cache-bust, push, verificación en web, rollback por commit. | Implementado | Aprobado (2026-12-17) |
| Convención de “migración JSON” | Cuando cambie esquema de `data/*.json`, documentar compatibilidad + script + test. | Implementado | Aprobado (2026-12-17) |
| Mantener “comandos canónicos” en docs | Evitar ambigüedad operativa (ya existe en parte: `npm test`, `npm run build`). | Parcial | Mantener |

<!-- PLAN_PROGRESS_START -->
**Resumen automático v1.2:** 100% (10 ítems)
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

## Regla operativa: cómo detectar cierre/expiración de vacante
- No asumir cierre por una sola señal débil.
- Evidencia válida: aviso original indica cerrada/expirada/proceso finalizado/no disponible; desaparece del listado oficial con verificación; fecha de expiración vencida (evidencia); confirmación del empleador/fuente oficial.
- **No es evidencia de cierre:** 403, captcha, timeout, error de red, login requerido, cambio temporal de portal.
- 404: registrar incidente/evidencia; solo marcar cerrada si también hay confirmación de baja/expiración (si no, dejar nota "link caído/no confirmado").
- Al cerrar: mantener registro (no borrar), `Estado`=Cerrada/Expirada/Descartada, `Ranking`=E, `Porcentaje ingreso`=0, `Cerrada el`/nota con evidencia.

## Plan v1.3 (propuesta, mejora continua)

Objetivo: mejorar calidad operativa y UX sin romper reglas (sin auto-postulación, sin bypass, sin PII).

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---|---:|---|
| V3-1 | Indicador "stale" (días desde última revisión) + filtro "requiere revisión" | Hecho | 100% | Columna Estado muestra "Revisada hace X días/sin fecha" y filtro `Revisión` (requiere revisión / reciente). |
| V3-2 | Validación de esquema JSON en tests/CI (campos, enums, Nº fila contiguo) | Hecho | 100% | Test `V3-2` valida esquema/enums de jobs/candidates/contacts/sources; además normalizó faltantes de esquema en jobs 148-165. |
| V3-3 | Vista rápida de acciones (Postular/Revisar/Seguimiento/Cerradas) + filtro mención inclusión sí / Ley no verificada | Hecho | 100% | Barra de acciones rápidas + presets (postular/revisar/seguimiento/cerradas/mención sí + ley no verificada). |
| V3-4 | Reporte salud de fuentes (OK/bloqueado/manual/cambió) | Hecho | 100% | `scripts/source-health-report.mjs` genera `reports/source-health.{md,json}` desde `data/source-report.json` (local, con fecha). |
| V3-5 | Normalización suave ubicación/modalidad/contrato (sin inventar) | Hecho | 100% | `scripts/normalize-data.mjs` (idempotente). Aplicado: 8 normalizaciones seguras (Híbrida→Híbrido, Full time→Full-time). |

Notas:
- Notion sync descartado (no requerido; proyecto/seguimiento quedan en el repo).
- Alertas/correos nuevos: flujo continuo (investigar -> evidencia -> agregar/cerrar).

## Plan de automatización amplia (masiva pero revisada)

Objetivo: capturar más vacantes automáticamente desde fuentes permitidas, dejando revisión humana obligatoria antes de `data/jobs.json`.

| ID | Acción | Salida esperada | Estado |
|---|---|---|---|
| A1 | Importador masivo de intake | Script para pegar URLs/texto y generar `data/intake-links.json` (dedupe, normalización). | Hecho (`scripts/import-intake-links.mjs`) |
| A2 | Registro de adaptadores por fuente | Definir por fuente: `api/rss/html/manual`, URL base, campos, rate limit, enabled/scan. | Parcial |
| A3 | Parsers seguros por fuente pública | Extraer título/empresa/ubicación/link/fecha cuando el HTML/API sea público. | Parcial |
| A4 | Detección de cambio/rotura de página | Guardar `lastOk`, `lastError`, `lastCount`, hash de muestra/selector; alertar si 0 resultados inesperados, 403/captcha, o cambia estructura. | Pendiente |
| A5 | Reporte de salud de fuentes | `data/source-report.json/md` con estado: ok, manual, bloqueado, cambió estructura, requiere reprogramar. | Parcial |
| A6 | Ejecución programada | GitHub Actions corre scan+reporte; commit solo de candidatos/reportes; nunca auto-postula. | Parcial (ya existe) |
| A7 | Cola de revisión humana | Revisar candidatos nuevos, marcar verificado/descartado y recién ahí pasar a `data/jobs.json`. | En curso |
| A8 | Dedupe entre fuentes | Detectar duplicados por URL normalizada + empresa+cargo+ubicación; marcar “duplicado en otra fuente” pero conservarlo como evidencia. No eliminar ni bajar prioridad del registro principal; vincular fuente secundaria. | Parcial |

Reglas: sin evasión anti-bot/login/captcha; sin PII del usuario; sin datos privados/sensibles de terceros; toda vacante verificada requiere evidencia.
- Regla TOS por fuente (2026-12-17): antes de automatizar una fuente, revisar sus **Términos y Condiciones/política de uso** (prioridad legal) y también robots/controles técnicos. Si los TOS prohíben scraping/extracción automatizada o requieren login, usar modo manual/intake de URLs y registrar la restricción. Aunque robots/anti-bot se puedan evadir técnicamente, **no se evaden** en este proyecto.
- Restricción Duoc (2026-12-17): Términos DuocLaboral prohíben herramientas automatizadas de extracción de datos (scraping). Duoc queda en modo manual/intake de URLs; no usar extracción automatizada.
- Regla de incompletos/no verificados (2026-12-17): mantener registros incompletos como `No verificado` (no inventar). Guardar URL/fuente/evidencia y listar campos faltantes para completar después; no descartarlos solo por faltar detalles.


## Faltante / Plan v1.4 (cerrado, 100%)

> Objetivo: cerrar pendientes operativos sin romper reglas (sin auto-postulación/contacto, sin bypass/login/captcha/TOS, sin PII). Confirmar antes de cambios de datos/código/commit.

| ID | Tarea faltante | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V4-1 | Decisión candidatos revisados: MQO Desarrollador/a y Soporte TI Junior (ChileTrabajos 3951527) y Coldwell Banker Analista Programador (3908256) | Hecho | 100% | Ambas agregadas con evidencia browser 2026-12-18 (#175 MQO, #176 Coldwell Banker). |
| V4-2 | Revisión vigencia vacantes “Por revisar”/antiguas (con evidencia; sin bypass) | Hecho (alcance verificable) | 100% | 2026-12-18: #34 expirada, #9 cerrada, #20/#35/#106 activas, #30/#38 cerradas por override (Computrabajo sin resultados), #77 expirada, 27 HiringCafe confirmadas activas en browser, #76 enriquecida, #10 cerrada por regla operativa confirmada por usuario. |
| V4-3 | Triage “Nuevos hallazgos” (candidatos sin verificar) | Hecho | 100% | 2026-12-18: 450 revisados; 8 duplicados ya en jobs; 2 O'Higgins No TI; 2 Truelogic 410 Gone. |
| V4-4 | Revalidar Empleos Públicos por señal | Hecho | 100% | 2026-12-18: curl 403; browser accesible. Búsqueda manual realizada; #177 DIPRECA registrada. |
| V4-5 | Mejora UI de revisión de candidatos (orden/contador pendientes; estado "Visto" local) | Hecho | 100% | Contador pendientes + orden pendientes/nuevos/recientes + subtabs Vacantes/Nuevos hallazgos. `npm test` OK. |
| V4-6 | Cerrar definición/seguimiento v1.4 en docs | Hecho | 100% | Plan actualizado con decisiones/fechas (2026-12-18). |

**Notas de contexto (2026-12-18):**
- `main` actualizado: 178 vacantes / 472 empresas / 18 contactos / 450 candidatos / 118 fuentes.
- Extra confirmado: #178 Usercode SpA (IA/hiperautomatización junior, remoto Chile) agregada con evidencia GetOnBrd.
- Regla operativa confirmada por usuario: si no se encuentra oferta en revisión directa/fuente y no hay ficha revisable, se puede cerrar por override documentado; si reaparece, reabrir.

## Notas operativas v1.5
- 2026-12-19: si webfetch devuelve landing/login/anti-bot y no expone ficha (ej. Duoc/Laborum/Jobsora), registrar intento y usar navegador manual-asistido (Chrome conectado). Si aparece login/captcha, el usuario puede resolverlo manualmente; el agente continúa solo después, sin bypass/automatización. Si no se puede revisar, dejar `No verificado` con evidencia.
- 2026-12-19: en Duoc/Laborum el link directo puede redirigir; confirmar en la página/listado propio de la fuente (cargo+empresa). Si la fuente muestra “oferta no encontrada”/no existe en su propio listado, registrarlo como evidencia de no encontrada en revisión.

## Plan v1.5 (cerrado, legacy)

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V5-1 | Revisión puntual O'Higgins/soporte TI (2 pasadas) | Hecho | 100% | #179-#182 agregadas con evidencia. #180 corregida URL real (3888442). #181 era duplicado de #131 (conservada como descartada). |
| V5-2 | Triage candidatos top (O'Higgins/TI-junior/remoto Chile) | Hecho | 100% | Sin nuevos accionables (1 falso positivo, 1 duplicado #173). |
| V5-3 | Revalidación por señal (sin bypass) | Hecho | 100% | Sin cierres pendientes; 2 falsos positivos por parseo fecha (#120/#121) corregidos. |
| V5-4 | UI aviso fecha cierre (factual) | Hecho | 100% | Muestra "Cierra..." / "Fecha cierre pasada (revisar)"; no autocierra. |
| V5-UI | Simplificación UI P1 | Hecho | 100% | Modo simple/avanzado, menos botones, barra acciones. |
| V5-D1 | Detalle/sueldo por lotes (evidencia) | Hecho | 100% | Lotes 1-12: enriquecidas/revisadas/bloqueadas 59+ IDs (incl. #112 enriquecida por navegador; #41/#138 enriquecidas; #130 #113 #114 #115 #169 #170 #172 no encontradas en Duoc por navegador, cerradas con evidencia; #106 anti-bot Jobsora; #146 login IncluyeLaboral). #35 con salario publicado (boleta $1.000.000 líq, 1 mes). Sin inventar sueldos. |
| V5-R1 | Regla anti-falso-cierre | Hecho | 100% | Antes de cerrar por "No encontrada en revisión", buscar cargo+empresa en otras fuentes. LinkedIn: usar navegador (sesión manual-asistida), no scraping/webfetch directo. |
| V5-UI P2 | Tabla/badges más compactos | Hecho | 100% | CSS compactado (tabla/acciones/badges más densos) sin tocar datos/lógica. |
| V5-5 | Nuevas fuentes seguras | Hecho | 100% | Agregada fuente oficial pública: BNE Listado OMIL (directorio). BNE/EmpleosPúblicos ya existían; sin scraping/bypass. |
| V5-E1 | Empresas: revisión/enriquecimiento | Hecho | 100% | 474/474 con revisión registrada (2026-12-19). Lote profundo con evidencia: 15+ empresas (BC Tecnología, SupportYourApp, Canonical, Mactec, Kibernum, Carozzi, Softys, Euromonitor, SGS, Cencosud, Global66, Principal, USS, ACHS, NTT DATA Chile, etc.). Resto: baseline con URL/estado/nota sin inventar (pendiente enriquecimiento profundo futuro). |
| V5-E2 | Páginas/fuentes de trabajo: revisión | Hecho | 100% | 119 fuentes revisadas (2026-12-19): categoría/acceso/TOS/última revisión registradas. URLs rotas corregidas con navegador (Radar Laboral, Empleo 360, mintrab ley inclusión). Se mantuvieron fuentes bloqueadas/anti-bot marcadas como restringidas/manual. |
| V5-E3 | Páginas/fuentes de inclusión laboral: revisión | Hecho | 100% | Fuentes de inclusión clasificadas y revisadas (2026-12-19). Corregidas referencias MinTrabajo/Subtrab por navegador; dominios caídos (empleosinclusivos.cl, subdominios antiguos) marcados con evidencia. Sin confundir mención con cumplimiento Ley 21.015. |

## Plan v1.6 (automatización segura, acotada)

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V6-1 | GitHub Actions búsqueda diaria (sin PC) | Hecho | 100% | Workflow programado 3 veces al día + manual ejecuta búsqueda segura y publica artifact en `reports/daily/`. Sin commit/push automático, sin postulación/contacto. No omite empleos (incluye todos los hallazgos, marcando score/URL). |
| V6-2 | Mejoras pequeñas (opcional) | Pendiente | 0% | Solo con confirmación explícita; 1 mejora por vez; sin auto-edición repo ni loops de agentes. |
| V6-3 | UI móvil + ayuda arriba | Hecho | 100% | V6-3a ayuda arriba. V6-3b pulido móvil + fix ancho tabla en celular. Validación visual móvil confirmada por usuario (2026-12-19). |
| V6-4 | Búsqueda unificada Vacantes + Nuevos hallazgos | Hecho | 100% | Barra/categoría común filtra ambos subtabs; tabla Nuevos hallazgos alineada; contadores; sincronización Vacantes/global/Nuevos hallazgos; perfil aplica a ambos; resumen de resultados y limpiar deja vista inicial. |

| V6-5 | Match/Ranking/Salario/Ley en Nuevos hallazgos (evidencia + preliminar) | Hecho | 100% | V6-5a/c/d hechos. V6-5b validado contra APIs públicas (Remotive/Jobicy/RemoteOK/Arbeitnow) y adaptadores principales corregidos (GetOnBrd/ChileTrabajos/Duoc/normalizeModality). Monitoreo de nuevos adaptadores pasa a V6-7. |

| V6-6 | Flujo "Candidato (sin verificar)" -> revisión -> vacante verificada | Hecho | 100% | V6-6a cola local/UI. V6-6b lotes A1-A40 completados (evidencia inicial). V6-6c promociones solo con confirmación: #187 MQO (soporte/dev TI junior) y #188 Maquintel (junior software/robótica). V6-6d QA OK. Promociones futuras quedan bajo demanda con evidencia + confirmación. |

| V6-7 | Automatización + expansión de fuentes (agentes sin conflictos) | Hecho | 100% | Fase cerrada (B1-B35 registradas/verificadas, proceso autónomo sin bypass documentado; SURA/Copec descartados por no confirmación). Sin integración automática en daily-search. |
| V6-7b | Expansi├│n continua de fuentes + decisi├│n de integraci├│n por fuente | En curso | 95% | Backlog en curso. B36 ENAP, B37 Metro, B38 Banco de Chile (trabajaenelchile.cl, oficial; nota Imperva) registradas. B39 Codelco (https://www.codelco.com/trabaja-en-codelco / https://empleos.codelco.cl/search/?locale=es_ES, SuccessFactors, p├║blica) verificada 2026-12-20: 17 vacantes visibles, incluye 6ta Reg. O'Higgins; sin calce TI junior observado hoy. Decisi├│n: apta condicionada; no integrar a daily-search autom├ítico a├║n (JS/estructura variable). B40 Entel (https://trabajaenentel.com/chile ÔåÆ https://jobs.airavirtual.com/entel, AIRA) verificada 2026-12-20: landing oficial p├║blica; listado AIRA din├ímico/JS no verificable por fetch simple. Decisi├│n: apta condicionada para monitoreo manual; no integrar a daily-search autom├ítico a├║n; no mezclar con ÔÇ£Entel ConnectÔÇØ (ChileTrabajos/terceros) sin validaci├│n. B41 SONDA (https://carrera.sonda.com/, SuccessFactors, p├║blica) verificada 2026-12-20: portal TI oficial con vacantes Chile visibles (incluye ÔÇ£Desarrollador JuniorÔÇØ RM). Decisi├│n: apta condicionada/prioritaria para monitoreo manual; no integrar a daily-search autom├ítico a├║n (SuccessFactors/JS/cookies). B42 Municipalidad de Rancagua (https://munirancagua.gob.cl/ofertas-laborales; canales relacionados OMIL/CORMUN https://cormun.cl/servicios/trabajaconnosotros.php) verificada 2026-12-20: fuente oficial local O'Higgins; p├ígina ofertas no entreg├│ listado ├║til por fetch simple (posible JS/vac├¡o). Decisi├│n: apta condicionada para monitoreo manual local prioritario; no integrar a daily-search autom├ítico a├║n. B43 Bolsa Nacional de Empleo BNE (https://www.bne.cl/buscar-empleo, oficial Min. Trabajo/ChileAtiende) verificada 2026-12-20: portal p├║blico nacional con filtros por regi├│n (incluye O'Higgins), inclusi├│n y ocupaci├│n. Decisi├│n: apta condicionada para monitoreo manual/semi-autom├ítico; no integrar a daily-search autom├ítico a├║n sin revisar TOS/endpoint y adapter estable. B44 Agrosuper (https://trabajos.agrosuper.cl/, portal oficial enlazado desde agrosuper.cl/personas) verificada 2026-12-20: vacantes p├║blicas visibles, presencia O'Higgins (Rancagua/Lo Miranda/Do├▒ihue etc.). Decisi├│n: apta condicionada para monitoreo manual O'Higgins; no integrar a daily-search autom├ítico a├║n (portal din├ímico). B45 Kibernum (https://kibernum-chile.pandape.computrabajo.com/, portal empleos TI; ecosistema kibernum.com/workibchile.com) verificada 2026-12-20: 95 ofertas visibles, fuerte se├▒al TI. Decisi├│n: apta condicionada para monitoreo manual TI/junior; no integrar a daily-search autom├ítico a├║n (tercero/estructura variable/TOS). B46 BancoEstado (https://bancoestado.trabajando.cl/ / https://bancoestado.hiringroom.com/jobs) verificada 2026-12-20: portales p├║blicos con vacantes activas (incluye TI). Decisi├│n: apta condicionada para monitoreo manual; no integrar a daily-search autom├ítico a├║n (terceros/estructura variable/TOS). B47 Correos de Chile (https://www.correos.cl/ -> https://correos.trabajando.cl/; tambi├®n perfil Laborum oficial enlazado) verificada 2026-12-20: portal p├║blico accesible, vacantes operativas/admin regionales variables. Decisi├│n: apta condicionada para monitoreo manual (cobertura nacional/regional; calce TI/junior no evidente); no integrar a daily-search autom├ítico a├║n (tercero/estructura variable/TOS). B48 Grupo Falabella (https://jobs.falabella.com/ / https://muevete.falabella.com/, enlazado desde sitios oficiales) verificada 2026-12-20: portal p├║blico multi-negocio con ├íreas TI/Data y cobertura nacional. Decisi├│n: apta condicionada para monitoreo manual (O'Higgins+TI/junior/soporte/datos); no integrar a daily-search autom├ítico a├║n (portal din├ímico/estructura variable/TOS). B49 SMU (https://www.smu.cl/contacto, 'Trabaja con nosotros'; portales https://smu.trabajando.cl/ / https://unimarc.trabajando.cl/) verificada 2026-12-20: oficial corporativo, presencia en 16 regiones (incluye O'Higgins). Decisi├│n: apta condicionada para monitoreo manual O'Higgins/No TI y ocasional TI/soporte; no integrar a daily-search autom├ítico a├║n (Rubrika/terceros/estructura variable/TOS). B50 Nestl├® Chile (https://www.nestle.cl/trabajos / buscar-trabajos; SuccessFactors nestleHRprdBX; https://nestle.pandape.computrabajo.com/) verificada 2026-12-20: oficial p├║blica, incluye ├írea IT y vacantes nacionales. Decisi├│n: apta condicionada para monitoreo manual (IT/junior/ubicaciones cercanas; O'Higgins no verificado en muestra); no integrar a daily-search autom├ítico a├║n (SuccessFactors/Pandap├®/estructura variable/TOS). B51 Cencosud (https://www.cencosud.com/ -> https://empleos.cencosud.com/; https://cencosud.csod.com/ux/ats/careersite/5/home?c=cencosud; https://cencosud.trabajando.cl/) verificada 2026-12-20: oficial p├║blica, cobertura nacional retail/corporativo/digital. Decisi├│n: apta condicionada para monitoreo manual (O'Higgins+TI/junior/soporte/datos); no integrar a daily-search autom├ítico a├║n (CSOD/terceros/estructura variable/TOS). B52 CCU (https://www.trabajaenccu.cl/ / https://ccu.trabajando.cl/, referenciado por canales oficiales CCU) verificada 2026-12-20: portal p├║blico con vacantes/pr├ícticas multi-regi├│n. Decisi├│n: apta condicionada para monitoreo manual (O'Higgins/cercanas, TI/soporte/admin o No TI seg├║n oferta); no integrar a daily-search autom├ítico a├║n (portal tercero/estructura variable/TOS). B53 Walmart Chile (https://postulawalmartchile.cl/, oficial; enlazado desde walmartchile.cl) verificada 2026-12-20: portal p├║blico nacional (retail/DC/plantas), evidencia p├║blica incluye operaci├│n en Rancagua/O'Higgins. Decisi├│n: apta condicionada para monitoreo manual O'Higgins/No TI y ocasional TI/corporativo; no integrar a daily-search autom├ítico a├║n (portal din├ímico/estructura variable/TOS). B54 Copec (https://ww2.copec.cl/nuestra-empresa/trabaja-con-nosotros -> LinkedIn jobs oficial https://www.linkedin.com/company/copec-s.a./jobs) verificada 2026-12-20: fuente oficial p├║blica; canal de vacantes en LinkedIn. Decisi├│n: apta condicionada para monitoreo manual-asistido (sin scraping/webfetch detalle LinkedIn; cobertura nacional/O'Higgins posible). No integrar a daily-search autom├ítico. B55 Municipalidad de Rengo (https://municipalidadrengo.cl/; OMIL https://municipalidadrengo.cl/tramites-y-servicios/tramites-municipales/omil; concursos en noticias) verificada 2026-12-20: sitio oficial p├║blico, llamados/convenio SENCE OMIL; sin portal ATS estable. Decisi├│n: apta condicionada para monitoreo manual local O'Higgins (No TI/roles p├║blicos; TI/junior ocasional). No integrar a daily-search autom├ítico. B56 CGE (https://www.cge.cl/trabaja-con-nosotros -> https://cge.trabajando.cl/) verificada 2026-12-20: portal oficial/p├║blico; evidencia p├║blica de vacantes O'Higgins/Rancagua (disponibilidad variable). Decisi├│n: apta condicionada para monitoreo manual O'Higgins (roles t├®cnicos/admin; TI/junior seg├║n oferta); no integrar a daily-search autom├ítico a├║n (tercero/estructura variable/TOS). B57 ARAUCO (https://jobs.arauco.com/Chile / https://jobs.arauco.com/search, enlazado desde arauco.com/chile) verificada 2026-12-20: portal oficial p├║blico (SuccessFactors/jobs2web) con vacantes por regi├│n/categor├¡a. Decisi├│n: apta condicionada para monitoreo manual (O'Higgins no verificado en muestra; TI/soporte/admin posible seg├║n vacante); no integrar a daily-search autom├ítico a├║n. B58 Empleos P├║blicos / Servicio Civil (https://www.empleospublicos.cl/, oficial) verificada 2026-12-20: portal p├║blico accesible (filtros regi├│n/cargo/renta); convocatorias cargan din├ímicamente. Nota: fetch simple puede dar 403/WAF pero acceso web p├║blico verificado (manual-asistido). Decisi├│n: apta condicionada para monitoreo manual-asistido/semi-autom├ítico; no integrar a daily-search autom├ítico a├║n (din├ímico/endpoint/TOS). B59 Municipalidad de San Fernando (https://municipalidadsanfernando.cl/trabaja-con-nosotros/ + https://municipalidadsanfernando.cl/omil/, oficial) verificada 2026-12-20: sitio p├║blico accesible; secci├│n Trabaja con Nosotros (sin vacantes al momento) y OMIL. Decisi├│n: apta condicionada para monitoreo autom├ítico-asistido local O'Higgins (No TI/concursos; TI/junior ocasional); no integrar a daily-search autom├ítico a├║n (sin estructura estable). B60 Servicio de Salud O'Higgins (https://www.saludohiggins.cl/trabaja-con-nosotros/, oficial) verificada 2026-12-20: portal p├║blico con Concursos P├║blicos/Procesos de Selecci├│n/ADP. Decisi├│n: apta condicionada para monitoreo autom├ítico-asistido O'Higgins (salud/admin; TI/soporte ocasional); no integrar a daily-search autom├ítico a├║n (estructura variable). B61 Municipalidad de Machal├¡ (https://machali.cl/index.php/concurso-publico/, oficial) verificada 2026-12-20: portal p├║blico con concursos/bases descargables. Decisi├│n: apta condicionada para monitoreo autom├ítico-asistido local O'Higgins (empleo p├║blico/concursos; TI/junior ocasional); no integrar a daily-search autom├ítico a├║n (estructura variable/Drive). B62 Municipalidad de Santa Cruz (https://munisantacruz.cl/concursos, Portal de Trabajo/Concursos oficial) verificada 2026-12-20: portal p├║blico con vacantes/concursos y bases. Decisi├│n: apta condicionada para monitoreo autom├ítico-asistido local O'Higgins (Colchagua; empleo p├║blico/concursos, TI/junior ocasional); no integrar a daily-search autom├ítico a├║n (estructura web/Drive variable). Pendiente: B63+ y decisiones de integraci├│n por fuente (lote peque├▒o, con confirmaci├│n). B63 Municipalidad de Mostazal (https://www.mostazal.cl/ofertas-laborales/concursos-publicos/, portal oficial concursos públicos con bases) verificada 2026-12-20: fuente oficial O'Higgins (corredor Mostazal/San Francisco). Decisión: apta para monitoreo manual-asistido; sin bypass. B64 Municipalidad de Las Cabras (https://munilascabras.cl/concursos/, portal oficial concursos públicos con cargo/dirección/cierre/estado/paginación) verificada 2026-12-20: fuente oficial O'Higgins (Las Cabras, corredor Rapel/Peumo). Decisión: apta para monitoreo manual-asistido/automático-asistido (estructura estable, sin bypass). B65 Municipalidad de Chimbarongo OMIL (https://municipalidadchimbarongo.cl/dideco-municipalidad-chimbarongo/oficina-municipal-de-informacion-laboral-chimbarongo/, página oficial) verificada 2026-12-20: canal oficial local O'Higgins (Chimbarongo). Evidencia: página pública de intermediación OMIL; sin listado/portal de vacantes estable (concurso público sin enlace estable visible). Decisión: apta como canal manual-asistido/referencia local; no integrar a daily-search; sin PII. B66 rengo.cl concursos (https://rengo.cl/concursos/, página oficial concursos públicos) verificada 2026-12-20: fuente oficial O'Higgins (Rengo). Evidencia: página HTTP 200 con estructura de concursos públicos; contenido automáticamente extraíble limitado (requiere revisión manual en browser para extraer cargos/fechas/inscripciones). Decisión: apta para monitoreo manual-autorizado; sin bypass. Pendiente: B67+ y decisiones de integración por fuente (lote pequeño, con confirmación). Pendiente: B67+ y decisiones de integración por fuente (lote pequeño, con confirmación). |
| V6-11 | Nuevos hallazgos: trazabilidad promoción -> Vacantes (sin borrar) | Hecho | 100% | Candidatos promovidos marcados con trazabilidad (sin borrar). Build/UI descuentan promovidos del contador (nuevos vs historial). Script `scripts/mark-promoted-candidates.mjs` + regla en `AGENTS.md` para automatizar al promover. |

| V6-8 | Automatización del flujo de plan (lotes -> QA -> push con aceptación) | Hecho | 100% | V6-8a: `npm run gate` listo. V6-8b: plan actualizado con lotes reales. V6-8c: CI incluye consistencia (`check-consistency.mjs`) + validate/test/security-check. V6-8d: consistencia reforzada (detecta huérfanos en `reports/url-patterns`) y referencia faltante `nestle.md` corregida en README. |
| V6-9 | Revisión web de campos `No verificado` (priorizados) | Hecho | 100% | L1-L5 completados (2026-12-20). Bloqueados resueltos por verificación en navegador real (sin bypass): #165/#7/#129/#162 actualizados con evidencia; #18 cerrada por 'oferta ya no disponible' en Computrabajo (evidencia browser). L2-L4 verificados con evidencia; no publicados/bloqueados documentados. L5 sin promocionables nuevos. #28 Ley inclusión corregida (mención != cumplimiento). |
| V6-10 | Mejora de agentes/flujo (sin conflictos) | Hecho | 100% | P1-P3 completado: mejoras en `.opencode/agents/*` (handoffs, gate, lotes, descubrimiento autónomo V6-7, QA/reglas) + regla de lotes/auto-selección en `AGENTS.md`. |
| V6-12 | Promoción candidatos -> Vacantes (remotos + presenciales/híbridos, por lotes con evidencia) | En curso | 60% | Lotes evidencia web aplicados (2026-12-20): #200-#204 (`530ffe4`), #205-#209 (`d3600ce`), #210-#218 (`815e415`), #219-#228 (`1ed6b97`), #229-#238 (`0ac72c4`), #239-#244 (`a01b3d5`). Total 244 vacantes; 452 candidatos historial (248 marcados promovidos por `PromovidoAVacanteId`/URL+slug; 204 no promovidos; build-data reporta 8 nuevos según su definición). Sin auto-promoción silenciosa: evidencia verificada + 1 confirmación por lote. Pool promotable por señal actual ~0 (revisar al refrescar scan/promotables). |
- Idea registrada (2026-12-20, spike pendiente): evaluar herramientas para p?ginas p?blicas sin API (ej. Crawl4AI/Firecrawl/Maxun/web2api) solo en fuentes permitidas; sin bypass/login/captcha/anti-bot/TOS. Entregable esperado: matriz fit/riesgo + decisi?n s?/no/en espera.
- Referencia investigada (2026-12-20): `HKUDS/CLI-Anything` (CLI agent-native/JSON/SKILL). Uso aqu?: **solo patr?n/referencia** (no integrar framework). Mejora aplicable: fix dedupe/marcado por URL can?nica+slug y CLI unificada m?nima del pipeline.

Guardrails v1.6:
- No auto-postular, no contactar, no bypass.
- Sin loops de “mejora infinita”: máximo 3 corridas diarias programadas + mejoras solo por tarea confirmada.
- Fuentes solo públicas/permitidas; hallazgos como candidatos/no verificados.

Notas v1.5:
- Tracker actual: 186 vacantes / 474 empresas / 18 contactos / 450 candidatos / 119 fuentes.
- Varias vacantes abiertas siguen sin sueldo numérico publicado (algunas solo en fuentes con login/captcha/anti-bot).

## Plan v1.7 (producto abierto: no solo una persona) - planificado

Objetivo: que Empleo Tracker+ sirva a cualquier persona que busque trabajo en Chile o remoto/LATAM, con cualquier carrera, oficio, región o necesidad de inclusión. El repo guarda datos públicos de vacantes; el perfil de cada persona queda solo en su navegador. Detalle y criterios de aceptación: `docs/PLAN-PRODUCTO-ABIERTO.md`.

| ID | Tarea | Estado | % | Criterio de listo |
|---|---|---:|---:|---|
| V7-1 | Neutralizar textos/ejemplos de una sola persona | Hecho | 100% | 2026-12-22: borrador de correo en `app.js` con placeholders `[Tu perfil breve...]` y `[Tu disponibilidad...]`, sin carrera/región fija; ejemplos de 13 ocupaciones en `CAREER_EXAMPLES`; test de neutralidad en `tests/project.test.mjs`. |
| V7-2 | Calce local para cualquier perfil | Planificado | 0% | UI explica que Match/Ranking base son orientativos; cálculo local de afinidad para la búsqueda de cada persona, sin enviar datos. |
| V7-3 | Búsqueda/filtros multiocupación | Planificado | 0% | Buscar/filtrar por carrera, oficio, cargo, región y modalidad sin depender de TI; contadores consistentes. |
| V7-4 | Scan y fuentes multiocupación/multirregión | Planificado | 0% | Hallazgos de distintas áreas/regiones; fuentes permitidas revisadas sin bypass; reportes de cobertura. |
| V7-5 | Ingesta verificada neutral | Planificado | 0% | Lotes y tracker sin perfil único; descartes históricos de candidates no son filtro global; reglas actualizadas. |
| V7-6 | Onboarding y compartición sin PII | Planificado | 0% | Perfil local exportable/importable sin datos personales; filtros compartibles sin texto libre sensible; guía multiperfil. |
| V7-7 | QA y documentación multiperfil | En curso | 30% | Test de neutralidad V7-1, docs de Actions y ajuste UI 2026-12-22 (Hallazgos retirado; Contactos/Fuentes con panel propio; tests de estructura y 31/31). Faltan tests con perfiles de varias ocupaciones/regiones, guía multiperfil y cobertura del resto del plan. |

Orden sugerido: V7-1 + V7-7 -> V7-2 -> V7-3 -> V7-4 + V7-5 -> V7-6. Cada paso requiere confirmación explícita antes de tocar código/datos y no hace commit/push por sí solo.

Ajuste Actions y UI 2026-12-22 (previo a V7-2): workflows personales `auto-triage.yml`, `candidate-pipeline.yml`, `promotables-queue.yml`, `daily-search.yml` y el scan legado `daily-scan.yml` quedaron solo con `workflow_dispatch` (sin cron); se retiró **Nuevos hallazgos** de la UI (historial en `data/candidates.json`), se separaron los paneles **Contactos** y **Fuentes** (id `diario`) y se corrigió el id duplicado `profile-modality`; `ci.yml` ejecuta dry-run de `scripts/merge-verified-batch.mjs` sin `--apply`. Detalle en `docs/PLAN-PRODUCTO-ABIERTO.md` y `docs/AUTOMATIZACION.md`.

<!-- AUTO-SOURCE-BACKLOG:START -->
## Borradores V6-7b (auto, pendientes confirmación humana)

Generado: 2026-12-24T19:22:07.112Z

> Borrador automático. No integra daily-search ni modifica jobs.json. Requiere revisión humana y confirmación antes de registrar como Bn definitivo.

- **B58 (borrador)** Empleos Públicos (Servicio Civil) — https://www.empleospublicos.cl/ — evidencia: HTTP 403; final=https://www.empleospublicos.cl/; content-type=text/html; jobsHint=false; blocked=true — decisión sugerida: requiere_verificacion_asistida (Fetch simple recibió 403/WAF; la fuente puede ser pública en navegador. Verificar con webfetch/browser asistido (sin bypass).)
- **B59 (borrador)** Municipalidad de San Fernando — https://www.munisanfernando.cl/ — evidencia: HTTP 200; final=https://municipalidadsanfernando.cl/; content-type=text/html; charset=UTF-8; jobsHint=true; blocked=false — decisión sugerida: apta_condicionada_borrador (Portal público accesible con señales de empleo/concursos; falta revisión humana de evidencia/calce antes de registrar Bn.)
- **B60 (borrador)** Servicio de Salud O'Higgins — https://www.saludohiggins.cl/ — evidencia: HTTP 403; final=https://www.saludohiggins.cl/; content-type=text/html; charset=UTF-8; jobsHint=false; blocked=true — decisión sugerida: requiere_verificacion_asistida (Fetch simple recibió 403/WAF; la fuente puede ser pública en navegador. Verificar con webfetch/browser asistido (sin bypass).)
<!-- AUTO-SOURCE-BACKLOG:END -->
