# Empleo Tracker +

**Demo pública:** https://daos209.github.io/empleo-tracker-plus/

Tracker estático (GitHub Pages) para buscar y dar seguimiento a vacantes verificadas en **Chile + remoto/LATAM** para **cualquier carrera, oficio o cargo** (TI, adyacente y no TI). Incluye ofertas generales **aunque no declaren inclusión**. Sin backend, sin datos personales, sin auto-postulación y sin contacto automático.

## Estado

**Listo para uso: 100 % (v1.4 cerrada).** v1.0/v1.1/v1.2/v1.3 cerradas; v1.4 cerrada (V4-1..V4-6).

<!-- README_PROGRESS_START -->
**Progreso v1.4:** 100% (6/6 tareas). Detalle en [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md).
<!-- README_PROGRESS_END -->

- **Vacantes verificadas:** 182
- **Empresas:** 474
- **Contactos:** 18
- **Candidatos (sin verificar):** 450
- **Fuentes:** 118
- **Tests:** 20/20
- **Último cierre v1.4:** 2026-12-18

## Qué incluye

- **Vacantes (pestaña única):** subtab **Verificadas** + subtab **Nuevos hallazgos** (candidatos sin verificar).
- **Filtros/UX (P1):** modo simple por defecto + filtros avanzados; botones rápidos reducidos; barra de acciones (Postular/Exportar/Guardar/Limpiar).
- **Candidatos:** revisión manual, contador de pendientes, estado "Visto" local, sin auto-postulación/contacto.
- **Mi búsqueda:** perfil local en navegador; no se envía a GitHub ni se publica.
- **Empresas/Contactos:** fichas y canales de referencia.
- **Borradores:** plantillas locales; nada se envía automáticamente.
- **Cada día:** reporte de fuentes/scan.

## Uso rápido

```sh
npm test
npm start
# http://localhost:4173
```

Publicación: GitHub Pages con `.github/workflows/pages.yml` (Settings → Pages → Source: GitHub Actions).

## Actualización diaria

- `.github/workflows/daily-scan.yml` corre 2 veces al día (`0 12,0 * * *` UTC) y por `workflow_dispatch`.
- Guarda candidatos en `data/candidates.json` como **Candidato sin verificar**.
- No modifica `data/jobs.json`, no postula y no contacta.

## Reglas clave

- No inventar datos: usar `No verificado` cuando falte evidencia.
- `Cerrada/Expirada/Descartada` no se borran (historial conservado).
- `Ley inclusión=Sí` solo con evidencia verificada.
- Sin datos personales, CV real, credenciales ni secretos en el repo.
- Revisión browser manual-asistida: sesión iniciada por usuario; sin bypass/captcha/login automatizado.
- Cierre “No encontrada en revisión” solo con evidencia/nota y registro conservado.

## Documentación

- [`docs/ESTADO.md`](docs/ESTADO.md)
- [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md)
- [`docs/PLAN-V1.1.md`](docs/PLAN-V1.1.md)
- [`docs/INSTALACION.md`](docs/INSTALACION.md)
- [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md)
- [`docs/REGLAS-DE-DATOS.md`](docs/REGLAS-DE-DATOS.md)
- [`docs/DATOS-Y-RESPALDO.md`](docs/DATOS-Y-RESPALDO.md)

## Licencia

MIT. Ver [`LICENSE`](LICENSE).
