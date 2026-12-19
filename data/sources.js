window.EMPLEO_SOURCES = [
  {
    "name": "DuocLaboral Ofertas laborales",
    "url": "https://duoclaboral.cl/trabajo/trabajos-en-chile?Search[jobOfferType]=0",
    "scan": false,
    "query": "3M",
    "note": "TOS DuocLaboral (2026-12-18): prohíbe extracción automatizada/scraping. Manual/intake únicamente."
  },
  {
    "name": "DuocLaboral PrÃ¡cticas",
    "url": "https://duoclaboral.cl/trabajo/trabajos-en-chile?Search[jobOfferType]=1",
    "scan": false,
    "note": "TOS DuocLaboral (2026-12-18): prohíbe extracción automatizada/scraping. Manual/intake únicamente."
  },
  {
    "name": "DuocLaboral Otros empleos",
    "url": "https://duoclaboral.cl/trabajo/trabajos-en-chile?Search[jobOfferType]=2",
    "scan": false,
    "note": "TOS DuocLaboral (2026-12-18): prohíbe extracción automatizada/scraping. Manual/intake únicamente."
  },
  {
    "name": "3M Chile",
    "url": "https://www.3mchile.cl/",
    "scan": "manual",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "3M Workday",
    "url": "https://3m.wd1.myworkdayjobs.com/Search",
    "scan": "manual",
    "query": "Chile",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "FundaciÃ³n DescÃºbreme",
    "url": "https://www.descubreme.cl/quiero-trabajar/",
    "scan": "http"
  },
  {
    "name": "ChileTrabajos",
    "url": "https://www.chiletrabajos.cl/",
    "scan": "chiletrabajos",
    "note": "HTML público (sin login) parseado conservador. TOS/terminos visibles (2026-12-18) sin cláusula scraping obvia en búsqueda rápida; mantener bajo volumen y revisar antes de ampliar."
  },
  {
    "name": "Laborum",
    "url": "https://www.laborum.cl/",
    "scan": "http",
    "note": "Listado JS-rendered; sin extracción automática confiable. TOS visible (2026-12-18), revisión detallada pendiente. Usar intake manual/redirección de alerta (LNK-4/LNK-1)."
  },
  {
    "name": "Computrabajo",
    "url": "https://cl.computrabajo.com/",
    "scan": "manual",
    "note": "Listado JS-rendered/403 fetch; sin extracción automática confiable. TOS/aviso legal: prohíbe copiar mediante Robot/Crawler (revisado 2026-12-18). Usar link manual/intake (LNK-1)."
  },
  {
    "name": "GetOnBoard",
    "url": "https://www.getonbrd.com/",
    "scan": "getonboard",
    "apiUrl": "https://www.getonbrd.com/api/v0/categories/{category}/jobs?per_page=50&page=1&country_code=CL",
    "note": "API pública GetOnBoard CL (sin login). TOS visible (2026-12-18), sin cláusula scraping obvia en búsqueda rápida; uso conservador, bajo volumen. Categorías: programming,data-science-analytics,sysadmin-devops-qa,design-ux,mobile,innovation-agile."
  },
  {
    "name": "Empleos Inclusivos",
    "url": "https://chile.empleosinclusivos.com/",
    "scan": "manual",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "Empleos Nexo",
    "url": "https://www.empleosnexo.cl/",
    "scan": "http"
  },
  {
    "name": "SENADIS",
    "url": "https://www.senadis.gob.cl/",
    "scan": "http"
  },
  {
    "name": "ReIN Chile",
    "url": "https://www.reinchile.cl/",
    "scan": "http"
  },
  {
    "name": "Fundalurp",
    "url": "https://www.fundalurp.cl/",
    "scan": "http"
  },
  {
    "name": "Incluyeme",
    "url": "https://incluyeme.com/",
    "scan": "http"
  },
  {
    "name": "Jobsora",
    "url": "https://www.jobsora.cl/",
    "scan": "manual",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "ACHS",
    "url": "https://www.achs.cl/",
    "scan": "http"
  },
  {
    "name": "PwC Chile",
    "url": "https://pwc.hiringroom.com/",
    "scan": "http"
  },
  {
    "name": "BNE",
    "url": "https://www.bne.cl/",
    "scan": "manual",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "Empleos PÃºblicos",
    "url": "https://www.empleospublicos.cl/",
    "scan": "http"
  },
  {
    "name": "Trabaja en el Estado",
    "url": "https://www.trabajaenelgobierno.cl/",
    "scan": "manual",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "Corfo",
    "url": "https://www.corfo.cl/",
    "scan": "http"
  },
  {
    "name": "SENCE",
    "url": "https://www.sence.cl/",
    "scan": "http"
  },
  {
    "name": "Remotive API",
    "url": "https://remotive.com/api/remote-jobs?limit=100",
    "scan": "remotive"
  },
  {
    "name": "Jobicy LATAM API",
    "url": "https://jobicy.com/api/v2/remote-jobs?count=100&geo=latam",
    "scan": "jobicy"
  },
  {
    "name": "WeWorkRemotely",
    "url": "https://weworkremotely.com/",
    "scan": "manual",
    "note": "Manual: bloqueo/JS/login o inestable; revisar por link."
  },
  {
    "name": "HireLATAM",
    "url": "https://hirelatam.com/",
    "scan": "http"
  },
  {
    "name": "RemoteOK API",
    "url": "https://remoteok.com/api",
    "scan": "remoteok",
    "apiUrl": "https://remoteok.com/api",
    "note": "Remote jobs global; filtrado por ubicaciÃ³n/remoto"
  },
  {
    "name": "Arbeitnow API",
    "url": "https://www.arbeitnow.com/api/job-board-api",
    "scan": "arbeitnow",
    "apiUrl": "https://www.arbeitnow.com/api/job-board-api",
    "note": "API pública JSON. Términos visibles (2026-12-18) sin cláusula explícita de API/scraping en revisión rápida; uso conservador/bajo volumen."
  },
  {
    "name": "Trabajo y Discapacidad (MinTrabajo)",
    "url": "https://www.trabajoydiscapacidad.gob.cl/",
    "scan": false,
    "query": "Referencia oficial Ley 21.015/inclusion laboral (no scraping)"
  },
  {
    "name": "Radar Laboral O'Higgins",
    "url": "https://radarlaboralohiggins.netlify.app/",
    "scan": false,
    "query": "Demanda laboral O'Higgins (referencia)"
  },
  {
    "name": "Radar Laboral (SubsecretarÃ­a del Trabajo)",
    "url": "https://www.subtrab.gob.cl/radarlaboral/",
    "scan": false,
    "query": "Portales regionales demanda laboral (referencia)"
  },
  {
    "name": "Empleo 360 (SubsecretarÃ­a del Trabajo)",
    "url": "https://www.subtrab.gob.cl/empleo360/#como-funciona",
    "scan": false,
    "query": "Ecosistema empleo/subtrab (referencia)"
  },
  {
    "name": "BNE Ley de InclusiÃ³n Laboral",
    "url": "https://ms.bne.cl/ley-de-inclusion-laboral",
    "scan": false,
    "query": "Referencia inclusiÃ³n laboral BNE (no scraping)"
  },
  {
    "name": "DirecciÃ³n del Trabajo (registro Ley 21.015)",
    "url": "https://www.dt.gob.cl/portal/1628/w3-propertyvalue-191868.html",
    "scan": false,
    "query": "Registro contratos Ley 21.015 (referencia)"
  },
  {
    "name": "Incluye Laboral",
    "url": "https://incluyelaboral.cl/",
    "scan": false,
    "query": "IntermediaciÃ³n laboral inclusiva (referencia)"
  },
  {
    "name": "FundaciÃ³n ConTrabajo",
    "url": "https://fundacioncontrabajo.cl/",
    "scan": false,
    "query": "IntermediaciÃ³n/asesorÃ­a inclusiÃ³n laboral (referencia)"
  },
  {
    "name": "Incluyeme Chile",
    "url": "https://www.incluyemechile.cl/",
    "scan": false,
    "query": "Bolsa empleo inclusiva (referencia)"
  },
  {
    "name": "ChileValora Registro PÃºblico (perfiles/certificaciÃ³n)",
    "url": "https://certificacion.chilevalora.gob.cl/ChileValora-publica/perfilesEdit.html?id=66&paramRequest=1890",
    "scan": false,
    "query": "Perfil/certificaciÃ³n Gestor de InclusiÃ³n Laboral (referencia)"
  },
  {
    "name": "ChileValora noticia Ley 21.275 (gestores)",
    "url": "https://chilevalora.gob.cl/archivo/noticias/ley-21-275-chilevalora-reitera-llamado-a-certificar-competencias-de-gestores-as-de-inclusion-laboral",
    "scan": false,
    "query": "Contexto certificaciÃ³n gestores inclusiÃ³n (referencia)"
  },
  {
    "name": "SENADIS descarga listado (gestiÃ³n inclusiÃ³n laboral)",
    "url": "https://senadis.gob.cl/descarga/i/6973/documento",
    "scan": false,
    "query": "Descarga/listado pÃºblico SENADIS (referencia)"
  },
  {
    "name": "BCN Ley FÃ¡cil inclusiÃ³n laboral discapacidad",
    "url": "https://www.bcn.cl/api-leyfacil/servicio/ObtenerGuiaPublicadaHTML?uri=inclusion-de-personas-en-situacion-de-discapacidad-al-mundo-laboral",
    "scan": false,
    "query": "GuÃ­a legal accesible Ley 21.015 (referencia)"
  },
  {
    "name": "Trabajo y Discapacidad - ComunicaciÃ³n ElectrÃ³nica Ley 21.015",
    "url": "https://www.trabajoydiscapacidad.gob.cl/comunicacion-electronica/",
    "scan": false,
    "query": "GuÃ­a/obligaciÃ³n comunicaciÃ³n electrÃ³nica Ley 21.015 (referencia)"
  },
  {
    "name": "SUAC DirecciÃ³n del Trabajo",
    "url": "https://suac.dt.gob.cl/",
    "scan": false,
    "query": "Canal atenciÃ³n DT (referencia)"
  },
  {
    "name": "ChileAtiende - ComunicaciÃ³n electrÃ³nica Ley 21.015",
    "url": "https://portal.chileatiende.gob.cl/fichas/75317/",
    "scan": false,
    "query": "TrÃ¡mite/guÃ­a comunicaciÃ³n electrÃ³nica Ley 21.015 (referencia)"
  },
  {
    "name": "BNE (gob) Ley de InclusiÃ³n Laboral",
    "url": "https://www.bne.gob.cl/ley-de-inclusion-laboral",
    "scan": false,
    "query": "Portal BNE inclusiÃ³n laboral (referencia)"
  },
  {
    "name": "DT guÃ­a Ley 21.015 (PDF)",
    "url": "https://dt.gob.cl/portal/1629/articles-129245_archivo_01.pdf",
    "scan": false,
    "query": "GuÃ­a DT inclusiÃ³n laboral (referencia)"
  },
  {
    "name": "ChileValora - CatÃ¡logo pÃºblico de perfiles laborales",
    "url": "https://certificacion.chilevalora.gob.cl/ChileValora-publica/perfilesList.html?limpiarFiltros",
    "scan": false,
    "query": "CatÃ¡logo perfiles laborales/certificaciÃ³n (referencia)"
  },
  {
    "name": "ChileValora - Centros de evaluaciÃ³n acreditados (pÃºblico)",
    "url": "https://certificacion.chilevalora.gob.cl/ChileValora-publica/centrosList.html?limpiarFiltros",
    "scan": false,
    "query": "Centros acreditados (referencia)"
  },
  {
    "name": "ChileValora - Evaluadores habilitados (pÃºblico)",
    "url": "https://certificacion.chilevalora.gob.cl/ChileValora-publica/evaluadoresList.html?limpiarFiltros",
    "scan": false,
    "query": "Evaluadores habilitados (referencia)"
  },
  {
    "name": "Trabajando.cl",
    "url": "https://www.trabajando.cl/",
    "scan": false,
    "query": "Portal empleo Chile (referencia/manual)",
    "note": "TOS (2026-12-18) prohíbe robots/arañas/agentes inteligentes para navegar/buscar fuera de su motor. Manual/intake, conservador."
  },
  {
    "name": "TrabajoPublico.cl (Servicio Civil)",
    "url": "https://trabajopublico.cl/",
    "scan": false,
    "query": "Empleos pÃºblicos (referencia/manual)"
  },
  {
    "name": "BNE bÃºsqueda remoto + discapacidad",
    "url": "https://www.bne.cl/buscar-empleo?profesion=remoto&aceptarDiscapacidad=true",
    "scan": false,
    "query": "Filtro BNE remoto con aceptaciÃ³n discapacidad (manual)"
  },
  {
    "name": "Indeed Chile",
    "url": "https://cl.indeed.com/",
    "scan": false,
    "query": "Portal empleo Chile (referencia/manual, listado JS/anti-bot)",
    "note": "Portal empleo (referencia/manual). TOS/legal visible (2026-12-18); revisar cláusula de acceso automatizado antes de automatizar. Conservador."
  },
  {
    "name": "Opcionempleo Chile",
    "url": "https://www.opcionempleo.cl/",
    "scan": false,
    "query": "Portal empleo Chile (referencia/manual)"
  },
  {
    "name": "Torre.ai Jobs",
    "url": "https://torre.ai/search/jobs",
    "scan": false,
    "query": "Portal empleo global/remoto (referencia/manual)"
  },
  {
    "name": "OMIL Rancagua (Infolicencia)",
    "url": "https://omilempleos.infolicencia.cl/rancagua",
    "scan": false,
    "query": "Bolsa empleo municipal O'Higgins (referencia/manual)"
  },
  {
    "name": "Municipalidad de Rancagua Ofertas Laborales",
    "url": "https://munirancagua.gob.cl/ofertas-laborales",
    "scan": false,
    "query": "Ofertas laborales municipales O'Higgins (referencia/manual)"
  },
  {
    "name": "SENCE Discapacidad - FÃ³rmate para el Trabajo",
    "url": "https://sence.gob.cl/personas/discapacidad",
    "scan": false,
    "query": "CapacitaciÃ³n/inclusiÃ³n laboral PcD (referencia)"
  },
  {
    "name": "Emplea X Chile (INACAP)",
    "url": "https://empleaxchile.cl/",
    "scan": false,
    "query": "Portal empleo/prÃ¡cticas Chile (referencia/manual)"
  },
  {
    "name": "FundaciÃ³n TACAL",
    "url": "https://fundaciontacal.cl/",
    "scan": false,
    "query": "IntermediaciÃ³n laboral PcD (referencia, verificar acceso)"
  },
  {
    "name": "AVANZA InclusiÃ³n",
    "url": "https://avanzainclusion.cl/",
    "scan": false,
    "query": "Programa inclusiÃ³n laboral PcD (referencia, verificar acceso)"
  },
  {
    "name": "FundaciÃ³n Emplea",
    "url": "https://fundacionemplea.cl/",
    "scan": false,
    "query": "IntermediaciÃ³n/capacitaciÃ³n inclusiÃ³n laboral (referencia)"
  },
  {
    "name": "FundaciÃ³n Emplea (Linktree programas)",
    "url": "https://linktr.ee/empleafundacion",
    "scan": false,
    "query": "Programas/capacitaciÃ³n/inclusiÃ³n laboral (referencia)"
  },
  {
    "name": "Remotos LATAM",
    "url": "https://remotoslatam.com/",
    "scan": false,
    "query": "Bolsa empleo remoto LATAM (referencia/manual)"
  },
  {
    "name": "RemoteJobs.lat",
    "url": "https://remotejobs.lat/es",
    "scan": false,
    "query": "Bolsa empleo remoto LATAM (referencia/manual)"
  },
  {
    "name": "Adecco Chile (busco trabajo)",
    "url": "https://www.adecco.com/es-cl/busco-trabajo",
    "scan": false,
    "query": "Agencia/portal empleo Chile (referencia/manual)"
  },
  {
    "name": "Muevete Falabella (trabaja con nosotros)",
    "url": "https://muevete.falabella.com/",
    "scan": false,
    "query": "Portal empleos Grupo Falabella (referencia/manual)"
  },
  {
    "name": "Jooble Chile",
    "url": "https://cl.jooble.org/",
    "scan": false,
    "query": "Meta-buscador de empleo Chile (referencia/manual)"
  },
  {
    "name": "ENADI (Subsecretaría del Trabajo)",
    "url": "https://www.subtrab.gob.cl/enadi/",
    "scan": false,
    "query": "Anticipacion demanda laboral/inversiones (referencia)"
  },
  {
    "name": "Wellfound",
    "url": "https://wellfound.com/jobs",
    "scan": false,
    "query": "Startups tech/remote (referencia/manual)"
  },
  {
    "name": "WeRemoto",
    "url": "https://www.weremoto.com/",
    "scan": false,
    "query": "Remoto LATAM/Chile (referencia/manual)"
  },
  {
    "name": "TrabajoRemotoChile",
    "url": "https://trabajoremotochile.com/",
    "scan": false,
    "query": "Remoto Chile (referencia/manual)"
  },
  {
    "name": "Glassdoor Chile",
    "url": "https://www.glassdoor.cl/Empleo/index.htm",
    "scan": false,
    "query": "Empleos + salarios/reseñas (referencia/manual)"
  },
  {
    "name": "Workana",
    "url": "https://www.workana.com/jobs",
    "scan": false,
    "query": "Freelance/proyectos (referencia/manual)"
  },
  {
    "name": "Upwork",
    "url": "https://www.upwork.com/",
    "scan": false,
    "query": "Freelance global (referencia/manual)"
  },
  {
    "name": "Manfred",
    "url": "https://www.getmanfred.com/ofertas-empleo",
    "scan": false,
    "query": "Tech ES (transparencia salarial, junior/remoto) referencia/manual"
  },
  {
    "name": "Arc.dev",
    "url": "https://arc.dev/remote-jobs",
    "scan": false,
    "query": "Remote dev jobs global/LATAM (referencia/manual)"
  },
  {
    "name": "FirstJob",
    "url": "https://www.firstjob.me/",
    "scan": false,
    "query": "Primer empleo 0-2 años Chile/LATAM (filtrar Trabajo, no práctica)"
  },
  {
    "name": "OMIL Rancagua",
    "url": "https://munirancagua.gob.cl/",
    "scan": false,
    "query": "Bolsa trabajo municipal Rancagua/OHiggins (manual)"
  },
  {
    "name": "OMIL Rancagua Instagram",
    "url": "https://www.instagram.com/omilrancagua/",
    "scan": false,
    "query": "Ofertas OMIL Rancagua (manual/red social)"
  },
  {
    "name": "Fundación Wazú - Bolsa laboral inclusiva (Buk)",
    "url": "https://wazu.buk.cl/trabaja-con-nosotros",
    "type": "portal",
    "category": "inclusion",
    "notes": "Bolsa laboral inclusiva (personas con discapacidad). Publica ofertas y redirige a postulaciones Buk."
  },
  {
    "name": "EmpleoInclusivo.cl",
    "url": "https://empleoinclusivo.cl/PublicacionEmpleo",
    "type": "portal",
    "category": "inclusion",
    "notes": "Portal de empleo inclusivo (+50 y discapacidad, Ley 21.015). Revisado 2026-12-16; 7 ofertas vigentes, ninguna TI/soporte al momento."
  },
  {
    "name": "Reqlut Inclusivo",
    "url": "https://trabajosinclusivos.reqlut.com/trabajo/trabajos-en-chile",
    "type": "portal",
    "category": "inclusion",
    "notes": "Bolsa inclusiva Reqlut. Revisada 2026-12-16; 0 trabajos disponibles al momento."
  },
  {
    "name": "Talento Inclusivo (Kosmo Inclusión)",
    "url": "https://talento-inclusivo.kosmoinclusion.cl/",
    "type": "portal",
    "category": "inclusion",
    "notes": "Portal de talento inclusivo. Revisado 2026-12-16; bloqueado por verificación anti-bot (no se pudo listar)."
  },
  {
    "name": "Google Careers (Chile)",
    "url": "https://www.google.com/about/careers/applications/jobs/results/?location=Chile",
    "type": "company",
    "category": "ti",
    "notes": "Portal oficial Google Careers. Revisado 2026-12-16; roles en Chile suelen ser senior, pero hay vacantes técnicas puntuales."
  },
  {
    "name": "Bolsa Nacional de Empleo (BNE)",
    "url": "https://www.bne.cl/",
    "scan": false,
    "query": "Canal estatal empleo; revisar manualmente (Ley 21.015/falta postulantes)."
  },
  {
    "name": "Dirección del Trabajo - Inclusión Laboral",
    "url": "https://www.dt.gob.cl/portal/1629/w3-propertyvalue-22799.html",
    "scan": false,
    "query": "Referencia normativa/fiscalización; no es bolsa."
  },
  {
    "name": "IncluyeLaboral",
    "url": "https://incluyelaboral.cl/",
    "scan": false,
    "query": "Portal inclusivo Ley 21.015; revisar manualmente."
  },
  {
    "name": "ExpoInclusión",
    "url": "https://expoinclusion.cl/",
    "scan": false,
    "query": "Feria virtual inclusiva; revisar manualmente."
  },
  {
    "name": "Trabajando.com",
    "url": "https://www.trabajando.cl/",
    "scan": false,
    "query": "Portal masivo; revisar manualmente ofertas Ley 21.015/inclusión.",
    "note": "Alias/portal. TOS Trabajando (2026-12-18) restringe robots/arañas/agentes inteligentes. Manual/intake."
  },
  {
    "name": "Fundación ConTrabajo",
    "url": "https://fundacioncontrabajo.cl/",
    "scan": false,
    "query": "Intermediación inclusiva; revisar manualmente (postulaciones pueden estar suspendidas)."
  },
  {
    "name": "Fundación Ronda",
    "url": "https://rondachile.cl/",
    "scan": false,
    "query": "Formación/intermediación inclusiva; revisar manualmente."
  },
  {
    "name": "Fundación Emplea",
    "url": "https://fundacionemplea.cl/",
    "scan": false,
    "query": "Capacitación/intermediación inclusiva; revisar manualmente."
  },
  {
    "name": "Fundación Luz",
    "url": "https://fundacionluz.cl/",
    "scan": false,
    "query": "Intermediación discapacidad visual; revisar manualmente."
  },
  {
    "name": "Fundación Descúbreme",
    "url": "https://descubreme.cl/",
    "scan": false,
    "query": "Inclusión cognitiva; revisar manualmente."
  },
  {
    "name": "Fundación Coanil",
    "url": "https://coanil.cl/",
    "scan": false,
    "query": "Empleo con apoyo; revisar manualmente."
  },
  {
    "name": "Portal de Empleos Públicos",
    "url": "https://www.empleospublicos.cl",
    "scan": false,
    "query": "Portal estatal empleos públicos; revisar manualmente (ajustes por discapacidad)."
  },
  {
    "name": "Talent.com Chile",
    "url": "https://cl.talent.com",
    "scan": false,
    "query": "Agregador; revisar manualmente ofertas Ley 21.015."
  },
  {
    "name": "Trabajo.org Chile",
    "url": "https://cl.trabajo.org",
    "scan": false,
    "query": "Agregador; revisar manualmente ofertas inclusivas/discapacidad."
  },
  {
    "name": "Buscojobs Chile",
    "url": "https://www.buscojobs.cl",
    "scan": false,
    "query": "Portal empleo; revisar manualmente ofertas Ley 21.015."
  },
  {
    "name": "Inclusiva Consultores",
    "url": "https://www.inclusivaconsultores.com",
    "scan": false,
    "query": "Consultora DEI; canal postulación manual."
  },
  {
    "name": "Edutalent",
    "url": "https://www.edutalent.cl",
    "scan": false,
    "query": "Portal educativo; revisar vacantes inclusivas manualmente."
  },
  {
    "name": "LatoJobs",
    "url": "https://www.latojobs.com",
    "scan": false,
    "query": "Portal remoto LATAM; revisar vacantes inclusivas manualmente."
  },
  {
    "name": "Teck Resources Chile - Empleos",
    "url": "https://jobs.teck.com/",
    "scan": false,
    "query": "Portal empleo Teck; revisar manualmente vacantes Chile."
  },
  {
    "name": "BHP Chile - Empleos",
    "url": "https://careers.bhp.com/",
    "scan": false,
    "query": "Portal empleo BHP; revisar manualmente vacantes Chile."
  },
  {
    "name": "Codelco - Trabaja con nosotros",
    "url": "https://www.codelco.com/trabaja-con-nosotros",
    "scan": false,
    "query": "Portal empleo Codelco; revisar manualmente."
  },
  {
    "name": "Antofagasta Minerals - Careers",
    "url": "https://www.aminerals.cl/trabaja-con-nosotros/",
    "scan": false,
    "query": "Portal empleo Antofagasta Minerals; revisar manualmente."
  },
  {
    "name": "WOM Chile - Trabaja con nosotros",
    "url": "https://www.wom.cl/trabaja-en-wom/",
    "scan": false,
    "query": "Portal empleo WOM; revisar manualmente."
  },
  {
    "name": "GTD - Trabaja con nosotros",
    "url": "https://www.gtd.cl/trabaja-con-nosotros",
    "scan": false,
    "query": "Portal empleo GTD; revisar manualmente (TI)."
  },
  {
    "name": "Betterfly - Careers",
    "url": "https://betterfly.com/cl-es/careers",
    "scan": false,
    "query": "Portal empleo Betterfly; revisar manualmente."
  },
  {
    "name": "Mertopru (inclusión laboral)",
    "url": "https://www.mertopru.com/",
    "scan": false,
    "query": "",
    "note": "Revisión browser 2026-12-18: página con verificación anti-bot (\"Espere mientras se verifica...\"). No bypass. Manual/intake únicamente."
  },
  {
    "name": "Randstad Chile - Inclusión Laboral",
    "url": "https://www.randstad.cl/sobre-nosotros/inclusion-laboral/",
    "scan": false,
    "query": "",
    "note": "Revisión browser 2026-12-18: página de servicio de reclutamiento inclusivo (Ley 21.015). No es bolsa pública de vacantes; contacto/formulario. Manual."
  },
  {
    "name": "COALIVI - Donaciones/Ley 21.015 (inclusión discapacidad visual)",
    "url": "https://coalivi.cl/inclusion.php",
    "scan": false,
    "query": "",
    "note": "Revisión browser 2026-12-18: fundación Biobío (discapacidad visual). Contacto público: contacto@coalivi.cl. Canal donación/cumplimiento Ley 21.015; no bolsa de vacantes. Manual."
  },
  {
    "name": "Teletón Trabajando.cl (portal empleos)",
    "url": "https://teleton.trabajando.cl/",
    "scan": false,
    "query": "",
    "note": "Revisión browser 2026-12-18: portal activo con vacantes reales (8 publicadas). Dominio Trabajando: usar modo manual/intake; respetar TOS."
  },
  {
    "name": "Inclusion Activa - Empleo Inclusivo",
    "url": "https://inclusionactiva.cl/empleo_inclusivo",
    "scan": false,
    "query": "",
    "note": "Portal empleo inclusivo (revisión 2026-12-18, URL pública accesible). Manual/intake; revisar TOS antes de automatizar."
  },
  {
    "name": "IRV - Portal de Empleos",
    "url": "https://www.ongirv.com/portal-de-empleos-irv",
    "scan": false,
    "query": "",
    "note": "Revisión browser 2026-12-18: portal con vacantes inclusivas (ej. HR Assistant, Asesor de Compras). Manual/intake."
  },
  {
    "name": "BNE Listado OMIL (oficial)",
    "url": "https://www.bne.cl/listado-omil",
    "scan": false,
    "query": "Directorio oficial OMIL por comuna/región (incluye O'Higgins)",
    "note": "Fuente oficial pública BNE/SENCE. Útil para contacto OMIL y vacantes locales; revisión manual. 2026-12-19."
  }
];
