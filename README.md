# Empleo Tracker

**Demo pública:** https://daos209.github.io/empleo-tracker-plus/

**Estado:** `v1.0.0` · 100 % del alcance v1.0 · **107 vacantes** · **222 empresas** · candidatos diarios sin verificar.

Proyecto estático, reutilizable y sin información personal. Busca, filtra, revisa y respalda vacantes verificadas **Chile + remoto/LATAM** para **cualquier carrera, oficio o cargo**. Familias **TI**, **Adyacente**, **No TI**. Incluye ofertas generales **aunque no declaren inclusión**. No auto-postular. No contacto automático. No inventar.

## Avance para uso

**Listo para uso: 100 %** · `v1.0.0`

```text
████████████████████ 100 %
```

- **11/11 P0** completados.
- Tests **16/16** · Pages **OK** · Daily scan **OK**.
- **107 vacantes** · **222 empresas** · **299 candidatos** sin verificar.

El 100 % corresponde al alcance v1.0. El backlog v1.1 y los extras bloqueados no impiden usar el proyecto.

Detalle y evidencias: [`docs/ESTADO.md`](docs/ESTADO.md).

## Próxima versión: v1.1

**Estado: planificada · 0/6 P0 · 0 %**

Enfoque: filtros guardados, exportación de candidatos, deduplicación visible, métricas de fuentes y accesibilidad/móvil. Sin backend, sin datos personales y sin auto-contacto.

No incluye Notion automático, LinkedIn, 3M, CV definitivo ni tarea local. Esos ítems no bloquean la v1.0 ni la v1.1.

Plan: [`docs/PLAN-V1.1.md`](docs/PLAN-V1.1.md).

## Inicio rápido

### GitHub Pages

1. Hacer **fork** o crear un repositorio propio.
2. Subir esta carpeta a la rama `main`.
3. **Settings → Pages → Source: GitHub Actions**.
4. El workflow `.github/workflows/pages.yml` ejecuta `npm test` y publica.
5. URL típica: `https://USUARIO.github.io/REPOSITORIO/`.

Detalle: [`docs/INSTALACION.md`](docs/INSTALACION.md).

### Local

```sh
npm test
npm start
# http://localhost:4173
```

### Netlify / Cloudflare Pages / Vercel

- **Publish directory:** `.`
- **Build command:** `npm test`
- **Node:** `18+`; recomendado `24`.

## Qué incluye

- **Vacantes:** búsqueda y filtros por cargo, empresa, `Match`, `Ranking`, `Familia`, estado, modalidad, ubicación, inclusión y condiciones.
- **Nuevos:** candidatos de la búsqueda diaria, actualización manual y búsqueda en vivo. Son **sin verificar**.
- **Mi búsqueda:** cada persona filtra por su carrera, oficio o cargo; el perfil queda solo en su navegador.
- **Empresas y contactos:** fichas, fuentes, correos verificados y 7 canales inclusivos.
- **CV y borradores:** plantilla vacía, `mailto`, `.eml` por empresa y CSV. Nada se envía automáticamente.
- **Cada día:** estado de la actualización automática.
- **Respaldo:** CSV y respaldo completo con `npm run backup`.

Detalle: [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md).

## Búsqueda diaria

- GitHub Actions corre `.github/workflows/daily-scan.yml` a diario (12:00 UTC; horario aproximado en Chile, puede variar) y también con `workflow_dispatch`.
- Guarda candidatos en `data/candidates.json` como `Candidato sin verificar`.
- No modifica `data/jobs.json`, no asigna match/ranking/porcentaje, no contacta y no postula.
- La CDN de Pages puede demorar hasta ~10 minutos; usa **Actualizar lista programada** si no ves el cambio.

Detalle: [`docs/AUTOMATIZACION.md`](docs/AUTOMATIZACION.md).

## Privacidad y reglas

- Sin nombre, CV, teléfono, correo personal, dirección, foto, documentos ni credenciales.
- El perfil de **Mi búsqueda** se guarda en `localStorage`; **no se envía** a GitHub ni se publica.
- `No verificado` no es `No`; la ausencia de etiqueta de inclusión no excluye una oferta.
- `Cerrada`, `Expirada` y `Descartada` no se borran: conservan `Ranking=E`, `Porcentaje=0` e historial.
- `Ley inclusión=Sí` solo con evidencia verificada; un canal inclusivo no prueba inclusión de un empleador.
- No auto-postular, no contacto automático, no scraping de LinkedIn, no `n8n`, no `Make`, no SMTP automático.

Detalle: [`docs/REGLAS-DE-DATOS.md`](docs/REGLAS-DE-DATOS.md).

## Documentación

| Documento | Contenido |
|---|---|
| [`docs/ESTADO.md`](docs/ESTADO.md) | Avance para uso, porcentaje por área, evidencias y qué no bloquea el cierre. |
| [`docs/PLAN-V1.1.md`](docs/PLAN-V1.1.md) | Plan de la próxima versión: 6 P0, fases, criterios y P1. |
| [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md) | Plan, fases, P0, criterio de 100 % y reglas para no quedar en bucle. |
| [`docs/INSTALACION.md`](docs/INSTALACION.md) | GitHub Pages, Netlify, Cloudflare, Vercel y uso local. |
| [`docs/GUIA-DE-USO.md`](docs/GUIA-DE-USO.md) | Pestañas, filtros, Mi búsqueda, contactos y borradores. |
| [`docs/AUTOMATIZACION.md`](docs/AUTOMATIZACION.md) | Scan diario, ejecución manual, Windows/OpenCode y bloqueos. |
| [`docs/REGLAS-DE-DATOS.md`](docs/REGLAS-DE-DATOS.md) | Campos, cierres, inclusión, integridad y prohibiciones. |
| [`docs/CONTACTOS.md`](docs/CONTACTOS.md) | Verificación de contactos, canales inclusivos, `.eml` y `mailto`. |
| [`docs/DATOS-Y-RESPALDO.md`](docs/DATOS-Y-RESPALDO.md) | Archivos, fuentes, incorporación de vacantes y respaldo. |
| [`docs/NOTION.md`](docs/NOTION.md) | Notion, campos y exportación. |

## Comandos

```sh
npm test        # build + tests
npm run build   # genera data/*.js
npm run scan    # búsqueda diaria local
npm run backup  # respaldo en backups/YYYY-MM-DD/
npm start       # servidor local
```

## Estado del proyecto

La versión **1.0.0** está cerrada al **100 % de su alcance**. La búsqueda diaria sigue como operación automática de mantenimiento. La **v1.1.0** está planificada con 6 P0 y todavía en 0 %.

Ver [`docs/PLAN-DE-AVANCE.md`](docs/PLAN-DE-AVANCE.md) y [`docs/PLAN-V1.1.md`](docs/PLAN-V1.1.md).

## Licencia

MIT. Ver [`LICENSE`](LICENSE).
