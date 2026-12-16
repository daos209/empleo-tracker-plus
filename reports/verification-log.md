# Verification Log

Registro manual de verificaciones para evitar repetir errores y dejar evidencia.

## Formato
- Fecha:
- Fuente:
- ID/Código:
- URL:
- Resultado: `agregada` | `duplicada` | `no_calza` | `expirada` | `sin_url_publica` | `bloqueada` | `pendiente`
- Motivo:
- Acción tomada:

## Entradas

- 2026-12-15 | ChileTrabajos | 3946195 | https://www.chiletrabajos.cl/trabajo/ejecutivo-a-de-soporte-y-operaciones-3946195 | expirada | Aviso desactivado por empleador al verificar. | No agregada al tracker.
- 2026-12-15 | BNE | remoto (listado) | https://www.bne.cl/buscar-empleo?size=50&profesion=remoto | pendiente | Listado con códigos; pocas ofertas calzables (Aramark Rancagua calidad no TI; Kibernum Python/GCP stack no calce; práctica TI excluida). | No se agregaron en lote; revisar URL pública por oferta antes de registrar.
- 2026-12-15 | BNE/ChileEmpleos | 2026-125583/2026-124211 | https://chileempleos.com/empleo/2546-tecnico-de-operaciones-duo-redes-y-conectividad-region-de-o-higgins | expirada | Rol calzaba (redes/conectividad, Rancagua) pero publicaci�n cerrada (09/12/2026). | No agregada al tracker.
- 2026-12-15 | BNE | 2026-125583 | https://www.bne.cl/ofertas/1593267 | agregada | Rancagua/O'Higgins, redes/conectividad, indefinido, vence 2026-12-18. Calce medio. | Agregada como N�140.
- 2026-12-16 | Greenhouse/Sezzle | 6110233003 | https://job-boards.greenhouse.io/sezzle/jobs/6110233003 | agregada | Remoto Chile, junior software engineer (0-3 años), USD 1500-2700/mes bruto, stack Go/TS/React. Calce dev (no soporte TI). Verificada URL publica. | Agregada al tracker como Nº141 (Sezzle).
- 2026-12-16 | Greenhouse/Sezzle | 6668067003 | https://job-boards.greenhouse.io/sezzle/jobs/6668067003 | pendiente | Variante Chile remoto con experiencia contable; misma empresa. Verificada URL publica; no agregada. | Registro en tmp/leads-sezzle.md.
- 2026-12-16 | Remoty | 166616 | https://remoty.work/jobs/166616 | agregada | Soporte TI Jr remoto Chile (Ferrostaal). $849k-850k, 42h, N1/tickets/Windows/redes/cloud. Contrato ambiguo (temporary/plazo fijo no verificado). Inclusion declarada en aviso. | Agregada al tracker como Nº142.
- 2026-12-16 | CreaEmpleo | 993023 | https://creaempleo.cl/trabajar-en-gocar-ltda-cl/trabajos/tecnico-microinformatico-libertador-bernardo-o-higgins/993023 | agregada | Tecnico Microinformatico Rancagua (GOCAR). Calce alto O'Higgins soporte TI; detalles contrato/renta no verificados. | Agregada al tracker como Nº143.
- 2026-12-16 | ChileTrabajos | 3938102 | https://www.chiletrabajos.cl/trabajo/agente-de-mesa-de-ayuda-tecnica-42hrs-nocturno-remoto-3938102 | agregada | Mesa de ayuda tecnica nocturna remota (Entel Connect). $594.000 liquidos, 42h, expira 2027-02-07. Ley inclusion declarada en aviso. | Agregada al tracker como Nº144.
- 2026-12-16 | Incluye Laboral | incluye-xtreme-tecnico-informatica-2026-11-18 | https://incluyelaboral.cl/postulante/ofertas | agregada | XTREME MINING Técnico en Informática (Lampa, híbrido, indefinido, sin experiencia). Detalle proporcionado por usuario desde sesión Incluye Laboral; URL específica no pública/capturada. | Agregada al tracker como Nº145 (calce medio soporte TI junior).
- 2026-12-16 | Incluye Laboral | 19bf07b3-0ccd-4727-acc8-52796134892d | https://incluyelaboral.cl/postulante/oferta/19bf07b3-0ccd-4727-acc8-52796134892d | agregada | Concha y Toro Ingeniero de Datos Junior (Las Condes, híbrido, 2+ años, GCP/SQL/Python). URL requiere sesión; detalle proporcionado por usuario. | Agregada al tracker como Nº146 (calce bajo para perfil soporte TI).
- 2026-12-16 | proceso | UI contactos | n/a | bug-corregido | Se rompió app.js por parche de template string (error de sintaxis) y dejó de renderizar trabajos en la web. | Regla: antes de push ejecutar `node --check app.js` y `node --test`; no editar strings con caracteres corruptos/encoding frágil; si falla render, revertir y reaplicar seguro.
- 2026-12-16 | verificacion | corredor O'Higgins-Maule norte | https://accenture.com/cl-es/careers/jobdetails?id=R00368184_es | agregado | Accenture Técnico Soporte Terreno Nivel 1 El Teniente (Rancagua/alrededores). Activa, calce soporte TI junior/terreno; confirmar experiencia/turno/faena.
- 2026-12-16 | verificacion | corredor O'Higgins-Maule norte | https://trabajando.cl/trabajo/6160719-tecnico-de-soporte-en-terreno-nivel-2 | ya-existia | VALIO SpA N2 Rancagua ya estaba como Nº120; no duplicar.
- 2026-12-16 | verificacion | corredor O'Higgins-Maule norte | https://chiletrabajos.cl/trabajo/soporte-ti-chimbarongo-3895593 | expirada | Ranco Cherries Soporte TI Chimbarongo/Rancagua; aviso expirado/desactivado en ChileTrabajos; no agregar como activa.
- 2026-12-16 | verificacion | GetOnBoard Chile | https://www.getonbrd.com/jobs/analista-monitoreo-transaccional-junior-prontopaga-santiago-33f1 | agregado | ProntoPaga Analista Monitoreo Transaccional Junior (Santiago presencial). Activa, junior sin experiencia; sueldo no publicado.
- 2026-12-16 | verificacion | GetOnBoard | https://www.getonbrd.com/jobs/level-2-help-desk-technician-pacific-cloud-cyber-remote | no-calce | Pacific Cloud Cyber L2 Help Desk 1500-2000 USD remote, pero requiere residencia en México; no aplica Chile.
- 2026-12-16 | verificacion | GetOnBoard | https://www.getonbrd.com/jobs/tecnico-a-de-soporte-en-control-de-acceso-y-redes-comunidadfeliz-remote | ya-existia | ComunidadFeliz Técnico Soporte Control Acceso y Redes (1100-1300 USD, híbrido Santiago) ya existía como Nº46.
- 2026-12-16 | verificacion | Trabajando.cl (Ley 21.015 mencionada) | https://trabajando.cl/trabajo/6158654-tecnico-a-de-soporte-ti-santiago-centro | agregado | Técnico(a) soporte TI Santiago Centro (empresa confidencial, institución educación superior). Activa, presencial turnos, menciona Ley 21.015 pero Ley inclusión queda No verificado.
- 2026-12-16 | verificacion | Fundación Wazú (Buk, bolsa inclusiva) | https://wazu.buk.cl/s/iG5H2TacUaFjiHZu | agregado | Agente Mesa de Ayuda Tecnológica (empresa confidencial vía Wazú). Activa, teletrabajo (inducción presencial), Macul. Empleador real/sueldo/contrato no verificados; publicada por bolsa inclusiva (no equivale a Ley 21.015 verificada).
- 2026-12-16 | revision | reports/company-scope-review.md | https://www.uss.cl/sedes/ ; https://achs.cl/nosotros/ubicacion ; https://www.uc.cl/universidad/nuestros-campus/ ; https://www.chilquinta.cl/ | actualizado | Revisión alcance geográfico de 14 empresas (IDs 4,8,11,25,35,42,65,75,83,160,188,208,219,240). Se ajustaron comuna/región/notas con evidencia oficial cuando disponible; municipios marcados como alcance local.
- 2026-12-16 | verificacion | ChileTrabajos | https://www.chiletrabajos.cl/trabajo/tecnico-de-soporte-onsite-horario-administrativo-faena-minera-los-bronces-3948984 | agregado | Netaxion Técnico Soporte Onsite (Faena Los Bronces, Santiago). Activa, presencial, 2 años exp, redes/OT; badge Ley inclusión en portal pero Ley inclusión queda No verificado.
- 2026-12-16 | verificacion | GetOnBoard | https://www.getonbrd.com/jobs/infrastructure-engineer-level-3-windows-vmware-interfell-remote | descartado | Interfell Infrastructure Engineer Level 3 (Windows/VMware). Activa pero no calza (senior 7-10+ años, inglés C1/C2, remoto LATAM).
- 2026-12-16 | verificacion | GetOnBoard | https://www.getonbrd.com/jobs/network-engineer-level-2-interfell-remote | descartado | Interfell Network Engineer Level 2. Activa pero no calza (3-5 años, inglés C1/C2, seniority semi-senior).
- 2026-12-16 | verificacion | Jobicy | https://jobicy.com/jobs/145745-it-associate | descartado | Softgic IT Associate. Activa remoto anywhere, pero no calza claro para perfil (midweight 2-5 años, foco employee experience/HR IT tools, no soporte TI junior Chile).
