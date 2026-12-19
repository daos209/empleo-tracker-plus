# URL patterns (fuentes públicas)

Registro rápido para evitar 404 por rutas inventadas. Verificado por webfetch/navegador (Chrome conectado) cuando se indica.

## ChileTrabajos
- OK (categoría informática): `https://www.chiletrabajos.cl/trabajos/informatica`
- OK (búsqueda remoto + informática): `https://www.chiletrabajos.cl/encuentra-un-empleo?2=remoto&categoria=2007`
- NO USAR (404): `https://www.chiletrabajos.cl/trabajos/informatica/remoto`
- Patrón ficha: `https://www.chiletrabajos.cl/trabajo/<slug>-<id>`

## GetOnBrd
- OK (programación): `https://www.getonbrd.com/empleos/programacion`
- OK (programación remoto): `https://www.getonbrd.com/empleos-programacion-remoto` (confirmado en navegador; patrón distinto al esperado)
- OK (soporte técnico): `https://www.getonbrd.com/empleos/technical-support` (confirmado en navegador; `soporte-tecnico` da 404)
- OK (sysadmin/devops/qa): `https://www.getonbrd.com/empleos/sysadmin-devops-qa`
- OK (ciberseguridad): `https://www.getonbrd.com/empleos/cybersecurity`
- OK (data science/analytics): `https://www.getonbrd.com/empleos/data-science-analytics`
- NO USAR (404): `https://www.getonbrd.com/empleos/programacion/remoto/chile`
- NO USAR (404): `https://www.getonbrd.com/empleos/programacion/remote`
- NO USAR (404): `https://www.getonbrd.com/webpros/remote-jobs`
- NO USAR (404): `https://www.getonbrd.com/empleos/soporte-tecnico`
- NO USAR (404): `https://www.getonbrd.com/empleos/soporte`
- NO USAR (404): `https://www.getonbrd.com/empleos/it-support`
- Patrón ficha: `https://www.getonbrd.com/jobs/programming/<slug>` (o `/empleos/programacion/<slug>`)
- Nota: para remoto en categoría, el patrón válido observado es `https://www.getonbrd.com/empleos-<categoria>-remoto` (ej. programación). No asumir `/empleos/<categoria>/remote`.

## Regla
- Si webfetch da 404, probar la URL raíz de categoría/búsqueda conocida antes de concluir que no existe.
- No inventar rutas; registrar aquí las que fallen/funcionen.
