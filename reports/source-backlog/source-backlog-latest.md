# Source Backlog Check (V6-7b)

- Fecha: 2026-12-22T02:51:58.446Z
- Modo: verificación pública automática (sin bypass/login/captcha).
- Salida: borrador para revisión humana. No integra daily-search ni modifica jobs.json.

## B58 - Empleos Públicos (Servicio Civil)

- URL: https://www.empleospublicos.cl/
- Tipo: official_public
- Prioridad: alta
- Resultado: NO_OK (status=403)
- URL final: https://www.empleospublicos.cl/
- Título: 403 Forbidden
- Evidencia: HTTP 403; final=https://www.empleospublicos.cl/; content-type=text/html; jobsHint=false; blocked=true
- Decisión sugerida: **requiere_verificacion_asistida**
- Motivo: Fetch simple recibió 403/WAF; la fuente puede ser pública en navegador. Verificar con webfetch/browser asistido (sin bypass).
- Nota semilla: Portal oficial Servicio Civil (Chile). Verificar acceso público, filtros por región O'Higgins y calce TI/junior/No TI.
- Siguiente paso humano: revisar evidencia/calce y confirmar si se registra en `docs/PLAN-DE-AVANCE.md`.

## B59 - Municipalidad de San Fernando

- URL: https://www.munisanfernando.cl/
- Tipo: official_municipal
- Prioridad: alta
- Resultado: OK (status=200)
- URL final: https://municipalidadsanfernando.cl/
- Título: Municipalidad de San Fernando - Municipalidad de San Fernando
- Evidencia: HTTP 200; final=https://municipalidadsanfernando.cl/; content-type=text/html; charset=UTF-8; jobsHint=true; blocked=false
- Decisión sugerida: **apta_condicionada_borrador**
- Motivo: Portal público accesible con señales de empleo/concursos; falta revisión humana de evidencia/calce antes de registrar Bn.
- Nota semilla: Municipio O'Higgins. Verificar sección empleos/concursos/OMIL y acceso público.
- Siguiente paso humano: revisar evidencia/calce y confirmar si se registra en `docs/PLAN-DE-AVANCE.md`.

## B60 - Servicio de Salud O'Higgins

- URL: https://www.saludohiggins.cl/
- Tipo: official_public
- Prioridad: alta
- Resultado: NO_OK (status=403)
- URL final: https://www.saludohiggins.cl/
- Título: Just a moment...
- Evidencia: HTTP 403; final=https://www.saludohiggins.cl/; content-type=text/html; charset=UTF-8; jobsHint=false; blocked=true
- Decisión sugerida: **requiere_verificacion_asistida**
- Motivo: Fetch simple recibió 403/WAF; la fuente puede ser pública en navegador. Verificar con webfetch/browser asistido (sin bypass).
- Nota semilla: Salud pública O'Higgins. Verificar sección Trabaje con Nosotros/concursos y acceso público.
- Siguiente paso humano: revisar evidencia/calce y confirmar si se registra en `docs/PLAN-DE-AVANCE.md`.
