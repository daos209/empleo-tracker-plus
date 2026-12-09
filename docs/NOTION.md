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

## Exportar

- `npm run backup`.
- Desde la interfaz exportar CSV vacantes + contactos.
- `data/jobs.json`, `data/companies.json`, `data/contacts.json`.
- Página diaria `Actualización diaria verificada - YYYY-MM-DD`, privada.
- `Final_Table.md`, `Final_Table_Short.md`, `Final_Table_output.txt` si existe.
- `Final_Table` no reemplaza verificación original.

## Reglas

No borrar originales; no borrar cerrada/expirada; `Cerrada`, `Expirada`, `Ranking=E`, `Porcentaje=0`; no repetir `Link original`; no renumerar; conservar `Nº fila`, `Nº empresa`; no test; no inventar; no auto re-ranking; no contacto; no auto-postular; no LinkedIn; no campos sin respaldo.
