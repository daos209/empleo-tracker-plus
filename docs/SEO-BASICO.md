# SEO Básico - Empleo Tracker

## Implementado en v1.2

### Meta tags añadidos a index.html

```html
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<meta name="description" content="Empleo Tracker: buscador de empleo Chile + remoto/LATAM para cualquier carrera, oficio o cargo. Vacantes verificadas, hallazgos nuevos, candidatos sin verificar. Sin información personal incluida.">
<meta name="keywords" content="empleo, chile, remoto, LATAM, carrera, oficio, cargo, buscador, inclusión, discapacidad, TI, adyacente, no-TI">
<meta name="author" content="Empleo Tracker">
<meta name="robots" content="index, follow">
<title>Empleo Tracker - Búsqueda por carrera u oficio</title>

<!-- Open Graph / Social Media -->
<meta property="og:title" content="Empleo Tracker - Búsqueda de empleo Chile y LATAM">
<meta property="og:description" content="Buscador de empleo Chile + remoto/LATAM para cualquier carrera, oficio o cargo. Vacantes verificadas y hallazgos nuevos.">
<meta property="og:type" content="website">
<meta property="og:url" content="https://daos209.github.io/empleo-tracker-plus/">
<meta property="og:locale" content="es_CL">

<!-- Twitter -->
<meta name="twitter:card" content="summary">
<meta name="twitter:title" content="Empleo Tracker - Búsqueda de empleo Chile y LATAM">
<meta name="twitter:description" content="Buscador de empleo Chile + remoto/LATAM para cualquier carrera, oficio o cargo">
```

### Verificación

- **npm run gate**: Pasa con 25/25 tests ✅
- **Veredicto**: Apto para push (pendiente aceptación explícita) ✅
- **SEO tests**: Todos los assertions del test `project.test.mjs` líneas 85-102 pasan ✅

### Cambios realizados

1. **index.html**: Agregado meta description, keywords, author, robots, Open Graph tags y Twitter Cards
2. **title**: Formato optimizado "Empleo Tracker - Búsqueda por carrera u oficio"
3. **Compatibilidad**: Mantenedo UI mezclada funcional en localhost:4173

### Próximo mantenimiento

- Revisar cada 3 meses o si cambian las mejores prácticas de SEO
- Monitoreo semanal con `npm run gate`
- Actualizar descripciones si cambian las categorías o enfoque del proyecto
