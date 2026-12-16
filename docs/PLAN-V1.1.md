# Plan v1.1.0 - Búsqueda más útil y confiable (histórico)

**Estado:** completado y en mantenimiento.
**Base:** v1.0.0 cerrada al 100 %.
**Avance v1.1:** **6 / 6 P0 = 100 %**.
**Cierre:** 2026-12-12, tag `v1.1.0`.
**Objetivo:** mejorar el uso diario de la página sin backend, sin datos personales y sin auto-contacto.

```text
████████████████████ 100 %
```

## 1. Regla de cierre

La v1.1.0 llega al **100 %** cuando:

- los **6 P0** están en `Hecho`;
- `npm test` pasa;
- Pages está desplegado;
- el daily scan sigue en verde;
- no hay datos personales, secretos ni auto-contacto;
- la documentación y el panel de estado están actualizados;
- se crea el tag `v1.1.0`.

El porcentaje se calcula así:

```text
avance v1.1 = P0 en Hecho / 6 × 100
```

No se mide por tiempo ni por cantidad de commits. Las ideas P1/P2 no impiden cerrar la v1.1.

**Estimación:** 6 a 8 sesiones de trabajo, sin fecha calendario rígida. Si una tarea se bloquea, se declara `Bloqueado` y se saca del alcance para no dejar el loop abierto.

## 2. Tablero P0

| ID | Entregable | Criterio de aceptación | Estado |
|---|---|---|---|
| P0-01 | Filtros guardados | Guardar/restaurar filtros de **Vacantes** en `localStorage`; “Limpiar” borra los guardados; sin datos personales | Hecho |
| P0-02 | Exportar candidatos | Exportar a CSV los candidatos filtrados; incluir fuente, cargo, empresa, ubicación, modalidad, fechas y link | Hecho |
| P0-03 | Deduplicación visible | Detectar posibles duplicados por empresa + cargo normalizados; el mismo link se deduplica al combinar; mostrar badge; no borrar ni fusionar | Hecho |
| P0-04 | Métricas de fuentes | Reporte por fuente: candidatos, errores, bloqueos y última ejecución; visible en **Cada día** | Hecho |
| P0-05 | Accesibilidad y móvil | Navegación por teclado, foco visible, etiquetas, contraste, tabla usable en móvil y enlace de salto | Hecho |
| P0-06 | Release v1.1.0 | Tests, Pages, daily scan, docs, panel de estado y tag `v1.1.0` | Hecho |

## 3. Fases y puertas

| Fase | Trabajo | Criterio de salida | Estado |
|---|---|---|---|
| F0. Base | Backup, tests, revisar datos y confirmar alcance | `npm test` verde y alcance congelado | Completada |
| F1. Persistencia y exportación | P0-01, P0-02 | Filtros persisten y CSV sale correcto | Completada |
| F2. Calidad de candidatos | P0-03, P0-04 | Duplicados marcados y reporte de fuentes visible | Completada |
| F3. Accesibilidad y móvil | P0-05 | Prueba de teclado, foco y viewport móvil | Completada |
| F4. Cierre | P0-06 | 6/6 P0, Pages, scan y tag `v1.1.0` | Completada |

No se avanza de fase si queda un P0 abierto, salvo que se declare `Bloqueado` y se saque del alcance v1.1.

## 4. Detalle de los P0

### P0-01 — Filtros guardados

- Guardar solo selecciones de filtros, no texto libre que pueda contener datos personales.
- Clave local: `empleo-tracker-filters-v1`.
- Restaurar al cargar **Vacantes**.
- Botón **Limpiar** que borra también los filtros guardados.
- Si el navegador no permite `localStorage`, la página sigue funcionando sin guardar.
- Test: guardar, recargar, restaurar y limpiar.

### P0-02 — Exportar candidatos

- Exportar los candidatos programados que cumplen el filtro actual de **Nuevos**.
- Columnas mínimas: `Cargo`, `Empresa`, `Fuente`, `Ubicación`, `Modalidad`, `Categoría`, `Tags`, `Primera detección`, `Última detección`, `Link original`.
- No incluir correos, teléfonos ni datos personales.
- No exportar resultados en vivo como si fueran verificados.
- Test: CSV con encabezados, cantidad correcta y sin PII.

### P0-03 — Deduplicación visible

- Normalizar empresa y cargo; el mismo link exacto se deduplica al combinar listas.
- Marcar `Posible duplicado` cuando coincidan empresa + cargo normalizados.
- No borrar, no fusionar y no cambiar el estado del candidato.
- Mostrar el badge en la tarjeta y permitir revisar el original.
- Test: dos candidatos equivalentes se marcan; dos distintos no.

### P0-04 — Métricas de fuentes

- Reporte por fuente: cantidad de candidatos, errores, bloqueos y última ejecución.
- Guardar en `data/source-report.json` y mostrar un resumen en **Cada día**.
- Un bloqueo no es cierre ni expiración.
- Test: el reporte existe, tiene las fuentes y no inventa resultados.

### P0-05 — Accesibilidad y móvil

- Navegación completa por teclado.
- Foco visible en botones, tabs, inputs y enlaces.
- Etiquetas asociadas a campos.
- Contraste legible en modo claro y oscuro.
- Tabla o tarjetas usables en 390 px de ancho.
- El enlace **Saltar al contenido** funciona.
- Prueba con Playwright o revisión manual documentada.

### P0-06 — Release v1.1.0

- `npm test` verde.
- Pages desplegado.
- Daily scan verde.
- `docs/ESTADO.md` actualizado a 6/6 P0 y 100 % de v1.1.
- README y panel del sitio actualizados.
- Tag `v1.1.0`.
- Sin P0 bloqueados.

## 5. P1: deseable, no bloquea v1.1

- Agregar 2–3 fuentes LATAM verificadas, sin romper el scan.
- Historial de cambios por vacante.
- Sugerencias de sinónimos de cargos.
- Más ejemplos de carreras y oficios.
- Exportación manual a Notion/CSV, sin sincronización automática.
- Mejoras de rendimiento si el número de candidatos crece mucho.

## 6. Fuera de alcance o bloqueado

| Ítem | Estado | Motivo |
|---|---|---|
| Notion automático | Bloqueado | Requiere integración/token separado |
| LinkedIn | Prohibido | Sin scraping ni edición automática |
| 3M Workday | Bloqueado | Errores de API/renderizado; bloqueo no es cierre |
| CV definitivo | Bloqueado | Faltan datos verificados y renderizador |
| Tarea local Windows | Pendiente | No es necesaria para la web |
| `SkeletonAPP` CVE | Fuera de este repo | Rama/PR separada |
| Auto-postulación / contacto masivo | Prohibido | Regla del proyecto |

## 7. Reglas para no quedar en bucle

- Un objetivo principal por sesión.
- Timebox: 45–90 minutos por sesión.
- Máximo 2 intentos idénticos; al tercero, cambiar de método o declarar bloqueo.
- Si no hay evidencia nueva, cerrar la sesión.
- Si una dependencia externa falla, marcar `Bloqueado`.
- Si aparece una idea nueva, va a P1/P2; no se implementa en medio del P0.
- Corregir un test rojo antes de agregar otra función.
- No empujar sin `npm test`.
- No tocar datos verificados para forzar un test.
- No inventar datos.

## 8. Métricas de avance

- P0 completados / 6.
- Tests verdes.
- Porcentaje de duplicados marcados.
- Fuentes con éxito / fuentes revisadas.
- Pages y daily scan en verde.
- Sin PII ni secretos.
- Revisión móvil completada.

## 9. Riesgos

| Riesgo | Mitigación |
|---|---|
| Duplicados falsos positivos | Solo marcar, nunca borrar ni fusionar |
| Filtros guardados con datos personales | Guardar solo selecciones, no texto libre |
| Fuentes externas bloqueadas | Reportar bloqueo; no marcar cierre |
| Crecimiento de candidatos | Paginación o límite visual en una versión posterior |
| Cambios de accesibilidad que rompen la tabla | Probar desktop y móvil antes de cerrar |
| Scope creep | P1/P2 no bloquean v1.1 |

## 10. Checklist de release v1.1.0

- [x] P0-01 a P0-06 en `Hecho`.
- [x] `npm test` verde, **19/19**.
- [x] CSV de candidatos sin PII.
- [x] Duplicados marcados sin borrar.
- [x] Reporte de fuentes visible.
- [x] Prueba de teclado y móvil en navegador.
- [x] Pages desplegado.
- [x] Daily scan verde.
- [x] `docs/ESTADO.md` en 6/6 y 100 % v1.1.
- [x] Tag `v1.1.0`.

## 11. Registro

| Fecha | Cambio | Estado |
|---|---|---|
| 2026-12-12 | Plan v1.1 creado; 0/6 P0 | Planificado |
