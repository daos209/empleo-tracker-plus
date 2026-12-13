# Borradores de envío (V2-9)

Guía práctica para la pestaña **Envío / GitHub / correo**. Objetivo: preparar borradores locales, sin automatizar envíos y sin exponer datos personales en el repo.

## Principios
- **Sin PII en el repo:** no guardar correos reales, teléfonos, direcciones, nombres completos, enlaces privados ni mensajes personalizados con datos sensibles.
- **Sin envío automático:** la herramienta puede ayudar a generar borradores; el envío se hace manualmente fuera del repo.
- **Límite recomendado:** máximo **3 envíos por día** para mantener calidad y seguimiento.
- **Trazabilidad:** registrar estado y fecha en el tracker (sin copiar contenido sensible innecesario).

## Workflow (pestaña Envío/GitHub/correo)
1. **Seleccionar vacante**
   - Elige una vacante activa del tracker (ID, empresa, cargo, enlace de la oferta).
   - Confirma que el rol encaje y que tienes evidencia real para postular.
2. **Elegir plantilla de CV**
   - Abre `docs/PLANTILLAS-CV.md` y selecciona la plantilla más cercana.
   - Define qué 2-3 evidencias reales vas a destacar.
3. **Adaptar localmente (fuera del repo)**
   - Crea una copia local del CV y del mensaje.
   - Reemplaza placeholders con tus datos reales **solo en local**.
   - Ajusta el texto a la oferta (requisitos, palabras clave, tono).
4. **Generar borrador local (.eml o texto)**
   - Guarda el borrador como `.eml` o `.txt` en una carpeta local (fuera de git).
   - Adjunta o referencia el CV local; no subas el CV personalizado al repo.
   - Revisa asunto, destinatario y enlaces antes de enviar.
5. **Enviar manualmente (cuando corresponda)**
   - Envía desde tu cliente de correo/GitHub/plataforma, de forma manual.
   - Respeta el máximo de **3 envíos/día**.
6. **Registrar estado en el tracker**
   - Actualiza estado (ej.: `Borrador`, `Enviado`, `Seguimiento`, `Respondido`).
   - Anota fecha, canal y próxima acción (recordatorio) sin PII innecesaria.

## Checklist rápido antes de generar/enviar
- [ ] Vacante correcta seleccionada.
- [ ] Plantilla de CV elegida y adaptada localmente.
- [ ] Evidencia mencionada es real y verificable.
- [ ] Borrador guardado localmente (`.eml` o `.txt`).
- [ ] Sin datos personales sensibles dentro del repo.
- [ ] Envío manual (no automático).
- [ ] Conteo del día: <= 3 envíos.
- [ ] Estado registrado en el tracker.

## Plantilla de borrador de correo (placeholders)

**Asunto:** Postulación para [CARGO] - [NOMBRE]

**Cuerpo:**
Hola [NOMBRE_CONTACTO_O_EQUIPO],

Mi nombre es [NOMBRE] y me interesa postular al cargo de [CARGO] en [EMPRESA] ([CIUDAD]).

Cuento con experiencia/evidencia en [RESUMEN_EVIDENCIA_REAL], y considero que puedo aportar en [APORTE_AL_PUESTO].

Adjunto/comparto mi CV y portafolio para su revisión:
- CV (local): [LINK_CV_LOCAL]
- Portafolio: [LINK_PORTAFOLIO]

Quedo atento/a a cualquier información adicional. Gracias por su tiempo.

Saludos,
[NOMBRE]
[FIRMA_LOCAL_OPCIONAL]

## Notas de uso
- Reemplaza todos los placeholders antes de enviar.
- Si no hay nombre de contacto, usa un saludo general (ej.: "Equipo de selección").
- `[LINK_CV_LOCAL]` debe apuntar a un archivo/ruta local o enlace que controles; evita subir versiones personalizadas al repo.
- Guarda variantes del borrador localmente; en el repo solo se mantiene esta plantilla base.
