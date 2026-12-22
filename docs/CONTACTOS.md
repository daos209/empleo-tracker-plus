# Contactos y borradores

## Verificación mínima

Antes de preparar un correo:

1. Vacante o canal verificado + fuente original.
2. Destinatario verificado + correo exacto + canal correcto.
3. `Contacto enviado` permanece `false` hasta que una persona realmente lo haya enviado.
4. CV actualizado + honesto + datos personales mínimos + adjunto correcto.
5. Asunto + mensaje + condiciones + vacante + empleador + match verificado.
6. Revisar permisos, leyes de protección de datos, canal oficial, no-spam, posibilidad de cancelar.
7. Confirmar que no hay duplicado, test, spam ni contacto no autorizado.
8. Decidir manualmente enviar. No auto-postular. No auto contacto. No masivo sin revisión.

## Canales inclusivos verificados

La pestaña **Contactos** (panel propio desde 2026-12-22) incluye **9 canales de empleo inclusivo** con correo y fuente oficial, además de las empresas. El filtro **“Solo canales inclusivos”** permite verlos por separado. No son vacantes confirmadas ni prueban `Ley inclusión=Sí` para un empleador.

| Canal | Correo | Fuente | Uso |
|---|---|---|---|
| Fundación Descúbreme | `contacto@descubreme.cl` | `https://www.descubreme.cl/quiero-trabajar/` | Contacto y envío manual de CV; botón original `ENVIAR CURRICULUM`. |
| Fundación Empleos Inclusivos | `contacto@empleosinclusivos.com` | `https://empleosinclusivos.com/` | Plataforma de empleo inclusivo; postulación en la plataforma. |
| Fundación Neo Inclusión / Empleos Nexo | `contacto@fundacionneoinclusion.cl` | `https://www.fundacionneoinclusion.cl/centro-de-apoyo-al-empleo` | Centro de apoyo e intermediación; postulación en `empleosnexo.cl`. |
| Fundación Wazú | `hola@fundacionwazu.cl` | `https://fundacionwazu.cl/` | Bolsa de trabajo inclusiva y contacto general. |
| Fundación Emplea | `activacionlaboral@fundacionemplea.cl` | `https://fundacionemplea.cl/?programasempresa=intermediacion-laboral` | Programas de activación laboral e intermediación. |
| ExpoInclusión / Incluye Laboral | `contacto@expoinclusion.cl` | `https://www.expoinclusion.cl/` | Feria y portal de empleo inclusivo; opción `SUBE TU CV`. |
| OMIL Ñuñoa · Inclusión Laboral | `omil@nunoa.cl` | `https://www.nunoa.cl/servicios-y-tramites/inclusion-para-personas-en-situacion-de-discapacidad-pesd` | Intermediación municipal y requisitos publicados. |

**Fundación Descúbreme:** condiciones publicadas: mayor de 18; autónomo/a; credencial de discapacidad (o tramitando) o pensión invalidez; curriculum actualizado. No verifica vacante concreta ni que una persona cumpla condiciones. Su **medida alternativa** Ley N°21.015 no implica `Ley inclusión=Sí` para terceros.

Cada canal conserva `ContactoEnviado=false` y `LeyInclusion=No verificado` hasta que exista evidencia. El correo es un canal, no una autorización para contacto masivo.

## `.eml`

Cada `.eml` se crea localmente con `X-Unsent: 1`. Puede incluir adjunto base64 elegido por la persona. No se adjunta CV automáticamente al destinatario; se incluye en el borrador `.eml` solo si la persona lo selecciona. No enviar por sí solo. No claves SMTP. No LinkedIn. No WhatsApp. No spam.

## `mailto`

`mailto` abre el cliente local con destinatario + asunto + cuerpo. No envía. No adjunta CV automáticamente. No exponer datos innecesarios. No contactar sin confirmación.
