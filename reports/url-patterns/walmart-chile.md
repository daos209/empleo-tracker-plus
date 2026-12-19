# Walmart Chile

- Tipo: portal de carreras empresa (postulawalmartchile.cl)
- Uso: revisión manual-asistida. Sin bypass/login/captcha/anti-bot. No scraping masivo.

## URLs útiles
- Landing: https://postulawalmartchile.cl/
- Búsqueda: https://postulawalmartchile.cl/vacantes?query=<termino>
  - Ejemplo: https://postulawalmartchile.cl/vacantes?query=soporte
- Oferta: https://postulawalmartchile.cl/vacantes/<id>

## Notas
- Popup/modal inicial "Postula a Walmart Chile / ¿Qué oportunidades buscas?" puede aparecer; cerrar con botón `#entryClose` (`aria-label="Cerrar"`, texto `close`) antes de revisar resultados. Fallback: Escape.
- Si Chrome/extension bloquea navegación (`Chrome detached browse... blocked the page`): reintentar en nueva pestaña/URL; si persiste, registrar bloqueo y no forzar bypass.
- Otros dominios relacionados redirigen/campañas: walmartchile.cl, somoswalmartchile.cl, odin.trabajaenwalmart.cl.
- Verificar vigencia/comuna.
