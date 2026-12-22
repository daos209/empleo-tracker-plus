# Mantenimiento Periódico - Empleo Tracker

## Frecuencia
- **Semanal**: 10-15 minutos (cada semana)
- **Objetivo**: Mantener el estado "Apto para push" (100%) y asegurar la consistencia de los datos

## Checklist Semanal

### 1. Ejecutar gate (1 minuto)
```bash
npm run gate
```
- Verificar veredicto: "Apto para push"
- Confirmar que todos los tests pasan (25/25)
- Revisar que no haya AssertionErrors

### 2. Verificar consistencia de datos (3 minutos)
- [ ] Jobs: 244 vacantes verificadas
- [ ] Companies: 474 empresas (Nº empresa contiguo 1-474)
- [ ] Candidates: 452 candidatos sin verificar
- [ ] Fuentes: 119 fuentes activas

### 3. Revisar warnings de validación (3 minutos)
Actualmente 28 warnings sobre normas de inclusión no estándar (Ley 21.015). Revisar si:
- Son esperados por diseño (etiquetas de portales externos)
- Requieren actualización en la convención de migración JSON
- Deben convertirse en errores (bloquear gate)

### 4. Verificar IDs de HTML (2 minutos)
- [ ] Confirmar que todos los IDs usados por app.js existen en index.html
- [ ] Ejecutar test específico: `Todos los IDs usados por app.js existen en index.html`

### 5. Revisar estado "Listo para uso" (2 minutos)
- [ ] Cabecera muestra: "Listo para uso: 100 % (v1.1.0)"
- [ ] docs/ESTADO.md refleja el estado actual
- [ ] README.md muestra el progreso correcto

### 6. Confirmar constraints (1 minuto)
- [ ] Sin auto-postulación
- [ ] Sin contacto automático
- [ ] Sin bypass login/captcha/anti-bot
- [ ] Datos sin información personal

## Registro de Mantenimiento

### Última ejecución: `FECHA`

### Veredicto: `Apto para push` / `Bloqueado` / `Revisar warnings`

### Cambios realizados:
- (Describir qué se tocó o ajustó)

### Próxima ejecución: `FECHA + 7 días`

## Notas Importantes

### No hacer durante el mantenimiento:
- ❌ Hacer commit ni push automático
- ❌ Modificar datos sin evidencia
- ❌ Bypassear TOS o captchas
- ❌ Contactar automáticamente a empresas
- ❌ Auto-postularse a vacantes

### Si el gate falla:
1. Revisar la salida detallada de `npm run gate`
2. Identificar qué test o validación falló
3. Aplicar el fix correspondiente
4. Volver a ejecutar `npm run gate`
5. Si persiste, documentar en el issue correspondiente

### Si hay warnings de validación:
- Revisar `docs/REGLAS-DE-DATOS.md` para entender el estándar
- Decidir si actualizar la convención o si son aceptables como warnings
- Actualizar `docs/PLAN-DE-AVANCE.md` si el porcentaje cambia

## Histórico de Maintenimientos

| Fecha | Veredicto | Comentarios |
|-------|-----------|-------------|
| 2026-12-21 | Apto para push | Gate passing, SEO básico implementado |
| ... | ... | ... |
