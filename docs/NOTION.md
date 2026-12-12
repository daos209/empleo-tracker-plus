# Notion + respaldo

## Conectar

Una integración externa necesita su propio token en secretos, nunca en repo. No pedir ni revelar tokens. Este proyecto funciona sin Notion.

Origen posible:
- `Empleo Tracker`;
- `Empresas` / `Empresas objetivo`;
- `Perfil base` (no incluir datos personales en este proyecto);
- No copiar datos personales.

## Campos recomendados

**Empleo Tracker**
`Cargo`, `Empresa`, `Estado`, `Modalidad`, `Ubicación`, `Turnos`, `Horas`, `Rotación`, `Seniority`, `Tipo`, `Salario`, `Fecha publicación`, `Fecha expira`, `Última revisión`, `Fuente`, `Link original`, `ID oferta`, `Postulantes`, `Requisitos`, `Keywords`, `CV versión`, `Próximo paso`, `Notas`, `Ajustes razonables`, `Ley inclusión`, `Licencia requerida`, `Movilidad propia`, `Match con perfil`, `Ranking`, `Familia de cargo`, `Porcentaje ingreso`, `Nº fila`, `Nº empresa`, `Fuente URL`, `Renta`, `Salud`, `Seguridad`, `Traslado`, `Alojamiento`, `Viajes`, `Empleador legal`, `Marca`, `Cerrada`, `Cerrada el`, `Motivo cierre`.

**Empresas**
`Empresa`, `Nº empresa`, `Empleador legal`, `Marca`, `Sector`, `Región`, `Comuna/ciudad`, `Tamaño`, `Correo`, `Contacto RRHH`, `WhatsApp`, `Fuente URL`, `Página empresa`, `Página empleo`, `Licencia/movilidad`, `Match con perfil`, `Modalidad`, `Ley inclusión`, `Publica vacantes`, `Postulación espontánea`, `Próximo paso`, `Notas`, `Última revisión`.

## Vistas de búsqueda amplia

- `Todas las ofertas`: sin filtro; incluye ofertas etiquetadas y no etiquetadas como inclusivas.
- `Inclusión no verificada`: filtra `Ley inclusión = No verificado`; no significa que la empresa no contrate personas con discapacidad.
- La vista principal puede conservar un filtro de match; usar `Todas las ofertas` para revisar el universo completo.
- La ausencia de etiqueta de inclusión no excluye ni cambia el resto de campos.

## Candidatos automáticos (pestaña Nuevos)

- `data/candidates.json` guarda candidatos diarios detectados por GitHub Actions.
- Son **sin verificar**: `Estado=Candidato sin verificar`, `Ley inclusión=No verificado`, `Match=No evaluado`, `Ranking=No verificado`, `Porcentaje ingreso=null`.
- Pueden incluir `Categoría` y `Tags` para búsqueda por carrera/oficio; si faltan, se muestran como `No verificado`.
- No se agregan automáticamente a `Empleo Tracker` ni a `data/jobs.json`; no reciben match/ranking/porcentaje; no se contacta ni postula.
- Pestaña pública: `https://daos209.github.io/empleo-tracker-plus/` → **Nuevos**. La búsqueda automática corre a diario; la manual se hace con los botones de esa pestaña.
- Pestaña **Mi búsqueda**: perfil local por carrera, oficio o cargo. Se guarda solo en `localStorage`; no se envía a Notion ni al repositorio. No incluye datos personales.
- Notion no se sincroniza automáticamente sin una integración/token; no inventar sincronización. Para pasar un candidato al tracker, verificar original y actualizar de forma revisada.

## Exportar

- `npm run backup`.
- Desde la interfaz exportar CSV vacantes + contactos.
- `data/jobs.json`, `data/companies.json`, `data/contacts.json`, `data/candidates.json`.
- Página diaria `Actualización diaria verificada - YYYY-MM-DD`, privada.
- `Final_Table.md`, `Final_Table_Short.md`, `Final_Table_output.txt` si existe.
- `Final_Table` no reemplaza verificación original.

## Reglas

No borrar originales; no borrar cerrada/expirada; `Cerrada`, `Expirada`, `Ranking=E`, `Porcentaje=0`; no repetir `Link original`; no renumerar; conservar `Nº fila`, `Nº empresa`; no test; no inventar; no auto re-ranking; no contacto; no auto-postular; no LinkedIn; no campos sin respaldo. Buscar todas las ofertas y empresas, incluso sin etiqueta de inclusión; la ausencia de etiqueta no excluye.
