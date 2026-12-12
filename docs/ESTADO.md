# Estado y avance para uso

**Última verificación:** 2026-12-12
**Versión:** `v1.0.0`
**Listo para uso:** **100 %**
**Corte:** 11 / 11 P0 completados.

```text
████████████████████ 100 %
```

También se muestra en la cabecera del sitio: **Listo para uso · 100 %**.

## Próxima versión: v1.1

**Estado:** planificada · **0 / 6 P0 = 0 %**.
**Plan:** [`PLAN-V1.1.md`](PLAN-V1.1.md).

Enfoque: filtros guardados, exportación de candidatos, deduplicación visible, métricas de fuentes y accesibilidad/móvil. No incluye Notion automático, LinkedIn, 3M, CV definitivo ni tarea local.

La v1.1 **no reduce** el 100 % de la v1.0 y no se considera lista hasta cerrar sus 6 P0.

## Qué significa este 100 %

El porcentaje mide el **alcance v1.0** definido en [`PLAN-DE-AVANCE.md`](PLAN-DE-AVANCE.md). No mide el mercado laboral completo ni el backlog futuro.

- **Listo para uso:** sí, para buscar, filtrar, revisar, respaldar y ejecutar la búsqueda diaria.
- **No incluye:** sincronización automática con Notion, edición de LinkedIn, CV definitivo, 3M Workday ni tarea local de Windows. Esos ítems están bloqueados o fuera del alcance y **no impiden usar el proyecto**.
- **Ideas nuevas:** pasan al backlog v1.1. No reducen el 100 % de la v1.0.

## Avance por área

| Área | Peso | Avance | Puntos | Evidencia |
|---|---:|---:|---:|---|
| Datos y tracker | 20 % | 100 % | 20 | 107 vacantes, 222 empresas, 7 canales, tests |
| Interfaz y búsqueda | 20 % | 100 % | 20 | Vacantes, Nuevos, Mi búsqueda, Empresas, Contactos, CV |
| Automatización diaria | 20 % | 100 % | 20 | `daily-scan.yml` + `workflow_dispatch` + Pages |
| Privacidad y reglas | 15 % | 100 % | 15 | Sin datos personales, sin auto-contacto, `No verificado` |
| Documentación | 10 % | 100 % | 10 | README breve + guías en `docs/` |
| Publicación y verificación | 15 % | 100 % | 15 | Tests, Pages y scan en verde; tag `v1.0.0` |
| **Total** | **100 %** | **100 %** | **100** | |

## Evidencia verificada

- `npm test`: **16/16**.
- GitHub Pages: **success**.
- Daily scan: **success**.
- Tag de cierre: **`v1.0.0`**.
- Issues abiertos: **0**.
- Pull requests abiertos: **0**.
- Candidatos diarios: **299**, todos sin verificar.
- README: ~4,5 KB; detalles en `docs/`.

## Criterios de “listo para uso”

- [x] El sitio carga y publica datos.
- [x] Se pueden buscar y filtrar vacantes.
- [x] **Nuevos** muestra candidatos sin verificar.
- [x] **Mi búsqueda** filtra por carrera, oficio o cargo.
- [x] Se pueden revisar empresas y contactos.
- [x] Se pueden crear borradores sin envío automático.
- [x] La búsqueda diaria corre en GitHub Actions.
- [x] `npm test` pasa.
- [x] No hay datos personales ni secretos.
- [x] No hay auto-postulación, auto-contacto ni scraping de LinkedIn.
- [x] La documentación está separada y enlazada.
- [x] El cierre v1.0 está etiquetado.

## Lo que no bloquea el uso

| Ítem | Estado | Efecto en el porcentaje |
|---|---|---|
| Notion automático | Bloqueado | No cuenta para v1.0 |
| Perfil LinkedIn | Bloqueado | No cuenta para v1.0 |
| CV definitivo | Bloqueado | No cuenta para v1.0 |
| 3M Workday | Bloqueado | No cuenta para v1.0 |
| Tarea local Windows | Pendiente | No cuenta para v1.0 |
| `SkeletonAPP` CVE | Fuera de este repo | No cuenta para v1.0 |

## Cómo se actualiza

1. Se revisa el tablero P0 de [`PLAN-DE-AVANCE.md`](PLAN-DE-AVANCE.md).
2. Si un P0 falla, se baja el área correspondiente y el total.
3. Si aparece una función nueva, se envía al backlog v1.1; no se descuenta de la v1.0.
4. Se actualiza la fecha de verificación y la evidencia.
5. Cuando todos los P0 están en `Hecho`, el porcentaje es **100 %** y el proyecto queda en mantenimiento.

## Enlaces

- Sitio: https://daos209.github.io/empleo-tracker-plus/
- Plan v1.0: [`PLAN-DE-AVANCE.md`](PLAN-DE-AVANCE.md)
- Plan v1.1: [`PLAN-V1.1.md`](PLAN-V1.1.md)
- Último Pages: https://github.com/daos209/empleo-tracker-plus/actions/runs/49016283336
- Último daily scan: https://github.com/daos209/empleo-tracker-plus/actions/runs/49014728536
- Tag: https://github.com/daos209/empleo-tracker-plus/tree/v1.0.0
