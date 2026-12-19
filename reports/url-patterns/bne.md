# BNE (Bolsa Nacional de Empleo, Chile)

- Tipo: portal público gobierno (bne.cl / bne.gob.cl)
- Uso: revisión manual-asistida / consultas públicas limitadas. Sin login/bypass/captcha/anti-bot. No scraping masivo.

## URLs útiles
- Home: https://www.bne.cl/
- Búsqueda: https://www.bne.cl/buscar-empleo?profesion=<termino>
  - Ejemplo: https://www.bne.cl/buscar-empleo?profesion=soporte%20ti
- Oferta: https://www.bne.cl/ofertas/{id}
  - Ejemplo: https://www.bne.cl/ofertas/1609968
- Feria laboral (Portal Agro): https://www.bne.cl/feria-laboral/portalagro/ofertas
- Oferta feria: https://www.bne.cl/feria-laboral/portalagro/ofertas/{id}

## Notas
- Búsqueda tiene filtros (región/comuna/jornada/tipo contrato) en UI; preferir usar la UI del navegador.
- Algunas rutas antiguas `/ofertas` en bne.cl pueden dar 404; usar `/buscar-empleo`.
- Verificar vigencia/empresa en la ficha antes de registrar.
