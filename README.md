# Empleo Tracker +

**Demo pública:** https://daos209.github.io/empleo-tracker-plus/

Tracker estático (GitHub Pages) para buscar y dar seguimiento a vacantes verificadas en **Chile + remoto/LATAM** para **cualquier carrera, oficio o cargo** (TI, adyacente y no TI). Incluye ofertas generales **aunque no declaren inclusión**. Sin backend, sin datos personales, sin auto-postulación y sin contacto automático.

## Estado

**Listo para uso: 100 %** (v1.1.0 cerrada; v1.2 completada en alcance permitido/manual).

<!-- README_PROGRESS_START -->
**Progreso v1.2 (auto):** 100% (10 ítems V2). Detalle en [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md).
<!-- README_PROGRESS_END -->

- **Vacantes verificadas:** 172
- **Empresas:** 467
- **Contactos:** 18
- **Candidatos (sin verificar):** 450
- **Fuentes:** 118
- **Tests:** 20/20
- **Inclusión (mención):** 80 Sí / 92 No / 0 No verificado (decisiones documentadas)

## Qué incluye

- **Vacantes:** filtros por match/ranking/familia/área/estado/modalidad/contrato/ubicación/inclusión/condición, filtros guardados en navegador, exportación CSV.
- **Nuevos:** candidatos diarios **sin verificar** (no se agregan automáticamente a vacantes).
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

## Documentación

- [`docs/ESTADO.md`](docs/ESTADO.md)
- [`docs/PLAN-V1.1.md`](docs/PLAN-V1.1.md)
- [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md)
- [`docs/INSTALACION.md`](docs/INSTALACION.md)
- [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md)
- [`docs/REGLAS-DE-DATOS.md`](docs/REGLAS-DE-DATOS.md)
- [`docs/DATOS-Y-RESPALDO.md`](docs/DATOS-Y-RESPALDO.md)

## Licencia

MIT. Ver [`LICENSE`](LICENSE).
