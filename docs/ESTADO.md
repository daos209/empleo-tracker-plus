# Estado y avance para uso

> **Nota 2026-12-22:** este documento conserva el corte histórico v1.1/v1.4. En la UI actual, **Nuevos hallazgos** fue retirado, **Cada día** se llama **Fuentes** (id `diario`, panel propio) y **Contactos** tiene panel propio; `daily-scan` es solo manual y las vacantes verificadas entran por `data/verified-intake/`. Ver `PLAN-PRODUCTO-ABIERTO.md` y `PLAN-DE-AVANCE.md`.

**Última verificación:** 2026-12-18  
**Versión actual (base estable):** `v1.1.0` (cerrada)
**Versión en curso:** `v1.2` (plan 10/10 alcance permitido/manual; pendientes externos).
**Listo para uso (v1.1):** **100 %**
**Corte v1.1:** **6 / 6 P0** completados.
**Base anterior:** `v1.0.0`, 11 / 11 P0, 100 %.

```text
████████████████████ 100 %
```

También se muestra en la cabecera del sitio: **Listo para uso · 100 % · v1.1.0**.

## Qué significa este 100 %

El porcentaje mide el **alcance v1.1** definido en [`PLAN-V1.1.md`](PLAN-V1.1.md). No mide el mercado laboral completo ni un backlog futuro.

- **Listo para uso:** sí, para buscar, filtrar, revisar, exportar candidatos, revisar fuentes, respaldar y ejecutar la búsqueda diaria.
- **No incluye:** sincronización automática con Notion, edición de LinkedIn, CV definitivo, 3M Workday ni tarea local de Windows. Esos ítems están bloqueados o fuera del alcance y **no impiden usar el proyecto**.
- **Revisión browser (nuevo):** disponible revisión manual-asistida en lote con navegador conectado (sesión iniciada por el usuario). Sin credenciales por el agente, sin bypass/captcha/anti-bot y respetando TOS.
- **Ideas nuevas:** van a un backlog posterior; no reducen el 100 % de la v1.1.

## Avance v1.1

| P0 | Entregable | Estado | Evidencia |
|---|---|---|---|
| P0-01 | Filtros guardados | Hecho | `localStorage`; prueba de guardar, recargar y limpiar |
| P0-02 | Exportar candidatos | Hecho | CSV de candidatos filtrados; sin datos personales |
| P0-03 | Deduplicación visible | Hecho | Badge “Posible duplicado”; no borra ni fusiona |
| P0-04 | Métricas de fuentes | Hecho | `data/source-report.json` y panel **Cada día** |
| P0-05 | Accesibilidad y móvil | Hecho | Teclado, foco, `aria-current` y tabla en tarjetas a 390 px |
| P0-06 | Release v1.1.0 | Hecho | Tests, Pages, daily scan, docs y tag `v1.1.0` |
| **Total** | | **6 / 6 = 100 %** | |

## Evidencia verificada

- `npm test`: **19/19**.
- Pruebas de navegador: filtros guardados, exportación, duplicados, reporte de fuentes, teclado, foco y móvil.
- GitHub Pages: **success**.
- Daily scan: **success**.
- Tag de cierre: **`v1.1.0`**.
- Issues abiertos: **0**.
- Pull requests abiertos: **0**.
- Datos: **165 vacantes**, **461 empresas**, **16 contactos**, **450 candidatos**, **112 fuentes**. Inclusión (2026-12-18): **78 Sí / 86 No / 0 No verificado** (ID 32: override manual confirmado; cerrada, sin texto revisable).
- README breve; detalles en `docs/`.

## Criterios de “listo para uso” v1.1

- [x] Los filtros de Vacantes se guardan y restauran.
- [x] Se pueden exportar candidatos filtrados a CSV.
- [x] Los posibles duplicados se marcan sin borrar.
- [x] **Cada día** muestra métricas por fuente.
- [x] La navegación por teclado y el foco son visibles.
- [x] La tabla se puede usar en móvil como tarjetas.
- [x] `npm test` pasa.
- [x] Pages y daily scan están en verde.
- [x] No hay datos personales ni secretos.
- [x] No hay auto-postulación, auto-contacto ni scraping de LinkedIn.
- [x] La documentación está actualizada.
- [x] El cierre v1.1 está etiquetado.

## Lo que no bloquea el uso

| Ítem | Estado | Efecto en el porcentaje |
|---|---|---|
| Notion automático GitHub→Notion | Bloqueado | No cuenta para v1.1. Actualización asistida por chat/MCP posible con confirmación |
| Perfil LinkedIn | Bloqueado | No cuenta para v1.1 |
| CV definitivo | Bloqueado | No cuenta para v1.1 |
| 3M Workday | Bloqueado | No cuenta para v1.1 |
| Tarea local Windows | Pendiente | No cuenta para v1.1 |
| `SkeletonAPP` CVE | Fuera de este repo | No cuenta para v1.1 |

## Versión anterior

La `v1.0.0` quedó cerrada con **11 / 11 P0 = 100 %**. Se conserva como base estable; la v1.1 agrega mejoras de uso diario sin cambiar las reglas de datos ni la privacidad.

## Cómo se actualiza

1. Se revisa el tablero P0 de [`PLAN-V1.1.md`](PLAN-V1.1.md).
2. Si un P0 falla, se baja su estado y el total.
3. Si aparece una función nueva, se envía a un backlog posterior; no se descuenta de la v1.1.
4. Se actualiza la fecha de verificación y la evidencia.
5. Cuando todos los P0 están en `Hecho`, el porcentaje es **100 %** y la versión queda en mantenimiento.

## Enlaces

- Sitio: https://daos209.github.io/empleo-tracker-plus/
- Plan v1.1: [`PLAN-V1.1.md`](PLAN-V1.1.md)
- Plan v1.0: [`PLAN-DE-AVANCE.md`](PLAN-DE-AVANCE.md)
- Último Pages: https://github.com/daos209/empleo-tracker-plus/actions
- Último daily scan: https://github.com/daos209/empleo-tracker-plus/actions/workflows/daily-scan.yml
- Tag: https://github.com/daos209/empleo-tracker-plus/tree/v1.1.0
