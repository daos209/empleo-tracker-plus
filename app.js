const jobs = window.EMPLEO_JOBS || [];
const companies = window.EMPLEO_COMPANIES || [];
let contacts = window.EMPLEO_CONTACTS || [];
let candidateData = window.EMPLEO_CANDIDATES || { candidates: [] };
let scheduledCandidates = Array.isArray(candidateData) ? candidateData : (candidateData.candidates || []);
let liveCandidates = [];
const sourceReport = window.EMPLEO_SOURCE_REPORT || { sources: [] };
const SOURCE_STATUS_LABELS = { ok: 'OK', error: 'Error/bloqueo', rendering: 'Requiere navegador', not_checked: 'No revisada' };

const PROFILE_STORAGE_KEY = 'empleo-tracker-search-profile-v1';
const FILTER_STORAGE_KEY = 'empleo-tracker-filters-v1';
const FILTER_SELECT_IDS = ['match', 'ranking', 'familia', 'area', 'estado', 'modalidad', 'contrato', 'inclusion', 'mencion-inclusion', 'norma-ley', 'condition', 'review-state', 'sort', 'scope-ubicacion'];
const PROFILE_STOPWORDS = new Set(['de', 'del', 'la', 'el', 'los', 'las', 'en', 'y', 'o', 'u', 'para', 'con', 'por', 'a', 'al', 'un', 'una', 'unos', 'unas', 'the', 'and', 'of', 'for', 'with', 'to']);
const CHILE_RE = /chile|santiago|providencia|rancagua|valparaiso|valparaíso|viña del mar|vina del mar|concepcion|concepción|antofagasta|iquique|temuco|puerto montt|la serena|coquimbo|talca|chillan|chillán|osorno|punta arenas|arica|calama|los andes|san antonio|quillota|curico|curicó|talca|ovalle|castro|valdivia/i;
const CAREER_EXAMPLES = [
  { label: 'TI / Programación', career: 'Tecnología de la información', keywords: 'programador, desarrollador, developer, software, analista, analyst, soporte, support, help desk, redes, network, sistemas, systems, ciberseguridad, cybersecurity, datos, data, QA, DevOps' },
  { label: 'Administración / Contabilidad', career: 'Administración y contabilidad', keywords: 'administración, administration, administrativo, administrative, oficina, office, contabilidad, accounting, contador, accountant, finanzas, finance, facturación, billing, remuneraciones, payroll, secretaria, secretary, recepcionista, receptionist, data entry' },
  { label: 'Ventas / Atención al cliente', career: 'Ventas y atención al cliente', keywords: 'ventas, sales, vendedor, ejecutivo comercial, account executive, atención al cliente, customer service, call center, retail, cajero, cashier' },
  { label: 'Salud / Enfermería', career: 'Salud y enfermería', keywords: 'enfermería, nursing, nurse, enfermero, técnico en enfermería, nursing assistant, clinical assistant, kinesiología, kinesiologist, dental assistant, farmacia, pharmacy technician, paramédico, paramedic, patient care' },
  { label: 'Educación / Docencia', career: 'Educación y docencia', keywords: 'educación, education, profesor, teacher, docente, instructor, asistente de aula, teaching assistant, parvularia, early childhood, capacitación, training' },
  { label: 'Construcción / Obras', career: 'Construcción y obras', keywords: 'construcción, construction, construction site, site supervisor, obra, maestro, albañil, masonry, carpintero, carpenter, eléctrico, electrician, soldador, welder, mecánico, mechanic, prevención de riesgos, seguridad laboral, occupational safety' },
  { label: 'Logística / Bodega', career: 'Logística y bodega', keywords: 'logística, logistics, bodega, warehouse, bodeguero, inventory, inventario, despacho, dispatch, chofer, driver, conductor, reparto, delivery, supply chain' },
  { label: 'Gastronomía / Turismo', career: 'Gastronomía y turismo', keywords: 'gastronomía, gastronomy, cocina, kitchen, cocinero, cook, chef, garzón, waiter, mesero, barista, hotel, hospitality, turismo, tourism, housekeeping' },
  { label: 'RRHH / Reclutamiento', career: 'Recursos humanos y reclutamiento', keywords: 'recursos humanos, human resources, reclutamiento, recruiting, selección, talent acquisition, psicología, psychology, capacitación, training' },
  { label: 'Marketing / Diseño', career: 'Marketing y diseño', keywords: 'marketing, publicidad, advertising, redes sociales, social media, diseño gráfico, graphic design, contenido, content, community manager, SEO' },
  { label: 'Legal / Compliance', career: 'Legal y compliance', keywords: 'legal, abogado, lawyer, compliance, auditoría, audit, cumplimiento' },
  { label: 'Laboratorio / Calidad', career: 'Laboratorio y calidad', keywords: 'laboratorio, laboratory, química, chemistry, biología, biology, calidad, quality, inocuidad, food safety, medio ambiente, environment' },
  { label: 'Producción / Mantenimiento', career: 'Producción y mantenimiento', keywords: 'producción, production, operador, operator, mantenimiento, maintenance, planificación, planning, procesos, process' }
];
let profileState = { career: '', keywords: '', location: '', modality: '', apply: true };

const UNKNOWN = 'No verificado';
const MATCH_ORDER = { Alto: 4, Medio: 3, Bajo: 2, 'No evaluado': 1 };
const RANKING_ORDER = { A: 1, B: 2, C: 3, D: 4, E: 5 };
const CLOSED = ['Cerrada', 'Expirada', 'Descartada'];
const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (value) => String(value || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const plainText = (value) => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const safeSummary = (value) => plainText(value).replace(emailPattern, '[correo omitido]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[número omitido]').slice(0, 400);
const safe = (value, fallback = UNKNOWN) => (value === undefined || value === null || value === '' ? fallback : value);

function missingJobFields(job){
  const checks=[
    ['Empresa', job.Empresa],['Cargo', job.Cargo],['Ubicación', job['Ubicación']],['Modalidad', job.Modalidad],
    ['Tipo contrato', job.Tipo],['Fecha publicación', job['Fecha publicación']],['Fecha cierre', job['Fecha cierre'] || job['Fecha expira']],
    ['Salario', job.Salario],['Requisitos', job.Requisitos],['Link original', job['Link original']],['Fuente', job.Fuente]
  ];
  return checks.filter(([,v])=>!isKnown(v)).map(([k])=>k);
}
function missingCandidateFields(c){
  const checks=[['Cargo', c.Cargo||c.title],['Empresa', c.Empresa||c.company],['Ubicación', c['Ubicación']||c.location],['Modalidad', c.Modalidad||c.modality],['Link original', c['Link original']||c.url],['Fuente', c.Fuente||c.source],['Fecha publicación', c['Fecha publicación']||c.Published||c.publicado]];
  return checks.filter(([,v])=>!isKnown(v)).map(([k])=>k);
}
const isKnown = (value) => !['', UNKNOWN, 'No publicado', 'No incluido en fila', 'No verificado.', 'No aplica'].includes(String(value || '').trim());
const textOf = (job) => [job['Nº fila'], job['Nº empresa'], job.Cargo, job.Empresa, job['ID oferta'], job.Ubicación, job.Requisitos, job.Keywords, job.Notas, job['Próximo paso'], job.Salario, job.Renta, job['Licencia requerida'], job.Turnos, job.Rotación, job.Salud, job.Seguridad, job.Traslado, job.Alojamiento, job.Viajes, job['Fuente URL'], job['Link original']].join(' ');
const isClosed = (job) => job.Cerrada || CLOSED.includes(job.Estado);

function closeDateInfo(job) {
  const raw = String(job['Fecha cierre'] || job['Fecha expira'] || '').trim();
  const m = raw.match(/(20\d{2}-\d{2}-\d{2})/);
  if (!m) return null;
  const d = new Date(m[1] + 'T00:00:00');
  if (Number.isNaN(d.getTime())) return null;
  const today = new Date(); today.setHours(0,0,0,0);
  const days = Math.round((d - today) / 86400000);
  return { date: m[1], days, past: days < 0 };
}
const pct = (job) => (isClosed(job) ? 0 : Math.max(0, Math.min(100, Number(job['Porcentaje ingreso'] || 0))));
const matchOf = (job) => safe(job['Match con perfil'], 'No evaluado');
const rankingOf = (job) => (isClosed(job) ? 'E' : safe(job.Ranking, UNKNOWN));
const familiaOf = (job) => safe(job['Familia de cargo'], 'No evaluado');
const areaOf = (job) => {
  const hay = norm([job.Cargo, job.Keywords, job.Requisitos, job.Notas, familiaOf(job)].join(' '));
  if (/(disen|diseñ|ux|ui|figma|grafico|gráfico|branding)/.test(hay)) return 'Diseño';
  if (/(program|desarroll|developer|software|frontend|front end|backend|back end|full stack|fullstack|react|python|java|node|.net|php|laravel|angular|vue|qa automation|qa automat|automatizaci)/.test(hay)) return 'Programación';
  if (/(soporte|mesa de ayuda|helpdesk|service desk|infraestructura|redes|sistemas|devops|sre|ciberseguridad|seguridad de la informacion)/.test(hay)) return 'Soporte TI';
  if (/(datos|data|analista de datos|bi|power bi|ia|machine learning|ml|inteligencia artificial)/.test(hay)) return 'Datos';
  if (/(administra|inventario|logistica|logística|compras|contab|rrhh|recursos humanos|operacion|operación|bodega)/.test(hay)) return 'Administración';
  return 'Otro';
};
const validEmail = (email) => /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}$/i.test(String(email || '').trim());

function emailsFrom(value) {
  return String(value || '').match(emailPattern) || [];
}

function contactEmails(contact) {
  const found = [contact.Correo, contact.ContactoRRHH].flatMap((value) => {
    const text = String(value || '').trim();
    if (validEmail(text)) return [text];
    return emailsFrom(text);
  });
  return [...new Set(found.map((email) => email.toLowerCase()))];
}

function contactName(contact) {
  return safe(contact.Empresa, 'Empresa no verificada');
}

function sourceOf(contact) {
  return safe(contact.FuenteURL, 'No verificado');
}

function filteredContacts() {
  const query = norm($('contact-search')?.value);
  const filter = $('contact-filter')?.value || '';
  const result = contacts.filter((c) => {
    const haystack = norm([c.Empresa, c.Correo, c.ContactoRRHH, c.WhatsApp, c.FuenteURL, c.Sector, c.Región, c.TipoContacto, c.Ofrece, c.Requisitos, c.UsoCorreo, c['Roles TI probables'], c.Nota].join(' '));
    if (query && !haystack.includes(query)) return false;
    if (filter === 'email' && !contactEmails(c).length) return false;
    if (filter === 'no-email' && contactEmails(c).length) return false;
    if (filter === 'hr' && !isKnown(c.ContactoRRHH)) return false;
    if (filter === 'whatsapp' && !isKnown(c.WhatsApp)) return false;
    if (filter === 'source' && !isKnown(c.FuenteURL)) return false;
    if (filter === 'canal' && safe(c.TipoContacto, 'Empresa') !== 'Canal inclusivo') return false;
    if (filter === 'empresa' && safe(c.TipoContacto, 'Empresa') !== 'Empresa') return false;
    return true;
  });
  return result.sort((a, b) => (safe(a.TipoContacto, 'Empresa') === 'Canal inclusivo' ? 0 : 1) - (safe(b.TipoContacto, 'Empresa') === 'Canal inclusivo' ? 0 : 1));
}

function renderStats() {
  if (!$('stats')) return;
  const counts = (values, field) => values.reduce((acc, value) => ((acc[value] = (acc[value] || 0) + 1), acc), {});
  const match = counts(jobs.map(matchOf));
  const ranking = counts(jobs.map(rankingOf));
  const familia = counts(jobs.map(familiaOf));
  const inclusion = counts(jobs.map((j) => safe(j['Ley inclusión'], 'No verificado')));
  const nums = jobs.map((j) => Number(j['Nº fila'])).filter(Number.isFinite);
  const validPct = jobs.every((j) => typeof j['Porcentaje ingreso'] === 'number' || typeof j['Porcentaje ingreso'] === 'string') && jobs.every((j) => Number.isFinite(pct(j)) && pct(j) >= 0 && pct(j) <= 100);
  const stats = [
    ['Total', jobs.length], ['Match=Alto', match.Alto || 0], ['Medio', match.Medio || 0], ['Bajo', match.Bajo || 0], ['No evaluado', match['No evaluado'] || 0],
    ['A', ranking.A || 0], ['B', ranking.B || 0], ['C', ranking.C || 0], ['D', ranking.D || 0], ['E', ranking.E || 0],
    ['TI', familia.TI || 0], ['Adyacente', familia.Adyacente || 0], ['No TI', familia['No TI'] || 0], ['Ley inclusión=Sí', inclusion.Sí || 0], ['Cerrada', jobs.filter(isClosed).length], ['Pct válido', validPct ? 'sí' : 'no'], ['Nº fila', nums.length === jobs.filter((j) => !j.LocalPromotion).length ? `${Math.min(...nums)}–${Math.max(...nums)}` : 'revisar']
  ];
  $('stats').innerHTML = stats.map(([label, value]) => `<div class="stat"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join('');
}

function conditionMatch(job, condition) {
  if (!condition) return true;
  const text = norm(textOf(job));
  const any = (terms) => terms.some((term) => text.includes(norm(term)));
  if (condition === 'licencia-b') return any(['licencia b', 'licencia clase b', 'licencia de conducir', 'licencia conducir']);
  if (condition === 'vehiculo') return any(['vehiculo propio', 'vehículo propio', 'movilidad propia']);
  if (condition === 'traslado') return any(['traslado', 'movilidad', 'viatico', 'viático', 'kilometraje', 'combustible', 'vehiculo propio', 'vehículo propio']);
  if (condition === 'alojamiento') return any(['alojamiento', 'arriendo', 'vivienda', 'hospedaje', 'casino', 'hotel', 'pensión', 'pension']);
  if (condition === 'viajes') return any(['viaje', 'viajes', 'viajar', 'traslado', 'region', 'región']);
  if (condition === 'noche') return any(['noche', 'nocturno', '4x4 noche', '7x7 noche', '24/7']);
  if (condition === '7x7') return any(['7x7']);
  if (condition === '7x2') return any(['7x2']);
  if (condition === 'rotativo') return any(['rotativo', 'rotacion', 'rotación', 'turno', 'turnos', '4x4', '4x3', '5x2', '7x7', '7x2']);
  if (condition === 'faena') return any(['faena', 'terreno', 'mina', 'minera', 'industrial', 'onsite', 'on-site', 'presencial en terreno']);
  if (condition === 'salud') return any(['salud', 'fonasa', 'isapre', 'dental', 'vida', 'mutual', 'bienestar', 'medicina']);
  if (condition === 'seguridad') return any(['seguridad', 'epp', 'prevencion', 'prevención', 'riesgo', 'incendio', 'altura', 'mina', 'industrial']);
  return true;
}

function contratoMatch(job, value) {
  if (!value) return true;
  const t = norm(job.Tipo || '');
  if (value === 'indefinido') return t.includes('indefinido');
  if (value === 'plazo-fijo') return t.includes('plazo fijo');
  if (value === 'proyecto') return t.includes('proyecto') || t.includes('freelance') || t.includes('temporal');
  if (value === 'honorarios') return t.includes('honorario') || t.includes('boleta') || t.includes('fee');
  if (value === 'sin-honorarios') return !t.includes('honorario') && !t.includes('boleta') && !t.includes('fee') && t && t !== norm(UNKNOWN);
  if (value === 'no-verificado') return !t || t === norm(UNKNOWN);
  return true;
}

function getFilters() {
  return Object.fromEntries(['match', 'ranking', 'familia', 'area', 'estado', 'modalidad', 'contrato', 'ubicacion', 'inclusion', 'mencion-inclusion', 'norma-ley', 'condition', 'sort', 'scope-ubicacion'].map((id) => [id, $(id)?.value || '']));
}

function filterStateFromForm() {
  return Object.fromEntries(FILTER_SELECT_IDS.map((id) => [id, $(id)?.value || '']));
}

function updateFilterStatus(message = '') {
  if (!$('filters-status')) return;
  let saved = false;
  try { saved = Boolean(localStorage.getItem(FILTER_STORAGE_KEY)); } catch {}
  $('filters-status').textContent = [message, saved ? 'Filtros guardados solo en este navegador.' : 'Sin filtros guardados.'].filter(Boolean).join(' ');
}

function saveFilterState(message = '') {
  try { localStorage.setItem(FILTER_STORAGE_KEY, JSON.stringify(filterStateFromForm())); } catch {}
  updateFilterStatus(message || 'Filtros guardados.');
}

function applyFilterState(state) {
  if (!state || typeof state !== 'object') return;
  for (const id of FILTER_SELECT_IDS) {
    const el = $(id);
    if (el && typeof state[id] === 'string') el.value = state[id];
  }
}

function loadFilterState() {
  try {
    const raw = localStorage.getItem(FILTER_STORAGE_KEY);
    if (!raw) { updateFilterStatus(); return false; }
    const parsed = JSON.parse(raw);
    applyFilterState(parsed);
    updateFilterStatus('Filtros restaurados.');
    return true;
  } catch {
    updateFilterStatus();
    return false;
  }
}

function clearFilterState(message = '') {
  try { localStorage.removeItem(FILTER_STORAGE_KEY); } catch {}
  updateFilterStatus(message || 'Filtros guardados borrados.');
}

function daysSinceReview(job) {
  const raw = String(job?.['Última revisión'] || '').trim();
  const m = raw.match(/(20\d{2}-\d{2}-\d{2})/);
  if (!m) return null;
  const d = new Date(m[1] + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  return Math.floor((today - d) / 86400000);
}
function reviewStateOf(job, staleDays = 14) {
  const days = daysSinceReview(job);
  if (days == null || days > staleDays) return 'stale';
  return 'recent';
}
function reviewLabel(job) {
  const days = daysSinceReview(job);
  if (days == null) return 'Sin fecha revisión';
  if (days === 0) return 'Revisada hoy';
  if (days === 1) return 'Revisada hace 1 día';
  return `Revisada hace ${days} días`;
}

function isGlobalOnlyLocation(text) {
  const t = norm(text);
  if (!t) return false;
  const hasChileLatam = /\b(chile|latam|latinoamerica|latin america|santiago|rancagua|valparaiso|vina del mar|concepcion|antofagasta|temuco|iquique|coquimbo|la serena|talca|curico|ohiggins|o higgins|rm|metropolitana)\b/.test(t) || CHILE_RE.test(text);
  if (hasChileLatam) return false;
  return /\b(worldwide|global|anywhere|usa|united states|europe|emea|apac|canada|uk|united kingdom|australia|india|poland|germany|france|spain|portugal|argentina only|mexico only|colombia only|brazil only|peru only)\b/.test(t);
}

function filteredJobs() {
  const query = norm($('search')?.value);
  const f = getFilters();
  const location = norm(f.ubicacion);
  const scope = f['scope-ubicacion'] || 'global';
  let result = jobs.filter((job) => {
    if (query && !norm(textOf(job)).includes(query)) return false;
    if (f.match && matchOf(job) !== f.match) return false;
    if (f.ranking && rankingOf(job) !== f.ranking) return false;
    if (f.familia && familiaOf(job) !== f.familia) return false;
    if (f.area && areaOf(job) !== f.area) return false;
    const estado = job.Postulada ? 'Postulada' : job.Estado;
    if (f.estado && estado !== f.estado) return false;
    if (f.modalidad === 'Remoto+Hibrido') {
      const m = norm(job.Modalidad);
      if (!(m.includes('remoto') || m.includes('hibrido') || m.includes('híbrido'))) return false;
    } else if (f.modalidad && job.Modalidad !== f.modalidad) return false;
    if (!contratoMatch(job, f.contrato)) return false;
    if (location && !norm(job.Ubicación + ' ' + job.Notas).includes(location)) return false;
    if (scope === 'chile-latam' && isGlobalOnlyLocation(job['Ubicación'] + ' ' + job.Modalidad + ' ' + job.Notas)) return false;
    if (f.inclusion && safe(job['Ley inclusión'], 'No verificado') !== f.inclusion) return false;
    if (f['mencion-inclusion'] && safe(job['Mención inclusión en oferta'], 'No verificado') !== f['mencion-inclusion']) return false;
    if (f['norma-ley']) {
      const nl = safe(job['Norma/ley mencionada'], 'No verificado');
      const parts = nl.split(';').map(x=>x.trim());
      if (f['norma-ley'] === 'Otra') { if (!(nl.startsWith('Otra') || parts.includes('Otra'))) return false; }
      else if (!parts.includes(f['norma-ley']) && nl !== f['norma-ley']) return false;
    }
    if (!conditionMatch(job, f.condition)) return false;
    if (f['review-state'] && reviewStateOf(job) !== f['review-state']) return false;
  const estadoFilter = f.estado;
  const wantsClosedState = ['Cerrada','Expirada','Descartada'].includes(estadoFilter);
  // Todas las vacantes se muestran por defecto (incluye cerradas/expiradas/descartadas).
  // Solo se ocultan si el usuario filtra explícitamente por un estado abierto.
  if (estadoFilter && !wantsClosedState && isClosed(job)) return false;
    return true;
  });
  const salaryNum = (job) => {
    const raw = String(job.Salario || job.Renta || '');
    if (!raw || /no verificado/i.test(raw)) return -1;
    const usd = /usd/i.test(raw);
    const nums = (raw.replace(/\./g,'').match(/\d+/g) || []).map(Number).filter(n=>n>0);
    if (!nums.length) return -1;
    const n = Math.max(...nums); // range -> take upper bound
    return usd ? n * 950 : n;
  };
  const pubDate = (job) => {
    const m = String(job['Fecha publicación'] || '').match(/(20\d{2}-\d{2}-\d{2})/);
    return m ? m[1] : '';
  };
  const filaNum = (job) => { const n = Number(job['Nº fila']); return Number.isFinite(n) ? n : 99999; };
  const sort = f.sort || 'porcentaje-desc';
  result = [...result].sort((a, b) => {
    if (sort === 'porcentaje-desc') return pct(b) - pct(a) || filaNum(a) - filaNum(b);
    if (sort === 'porcentaje-asc') return pct(a) - pct(b) || filaNum(a) - filaNum(b);
    if (sort === 'ranking-asc') return (RANKING_ORDER[rankingOf(a)] || 9) - (RANKING_ORDER[rankingOf(b)] || 9) || pct(b) - pct(a);
    if (sort === 'salario-desc') return salaryNum(b) - salaryNum(a) || pct(b) - pct(a);
    if (sort === 'fecha-publicacion-desc') return pubDate(b).localeCompare(pubDate(a)) || String(b['Última revisión']||'').localeCompare(String(a['Última revisión']||''));
    if (sort === 'numero-asc') return filaNum(a) - filaNum(b);
    if (sort === 'empresa-asc') return String(a.Empresa).localeCompare(String(b.Empresa), 'es');
    if (sort === 'fecha-desc') return String(b['Última revisión'] || '').localeCompare(String(a['Última revisión'] || ''));
    return 0;
  });
  return result;
}

function renderJobs() {
  if (!$('jobs-body')) return;
  renderStats();
  const result = filteredJobs();
  const closedShown = result.filter(isClosed).length;
  const localShown = result.filter((j) => j.LocalPromotion).length;
  const localSuffix = localShown ? ` · ${localShown} promovida${localShown === 1 ? '' : 's'} local${localShown === 1 ? '' : 'es'} (Por revisar; no publicada${localShown === 1 ? '' : 's'})` : '';
  $('result-count').textContent = `${result.length} de ${jobs.length} vacantes (${closedShown} cerradas/expiradas/descartadas${localSuffix}). Sin inventar; no auto re-ranking.`;
  $('empty').hidden = result.length > 0;
  $('jobs-body').innerHTML = result.map((job) => `
    <tr class="${isClosed(job) ? 'closed' : ''}${job.LocalPromotion ? ' local-promoted' : ''}">
      <td class="num" data-label="Nº">${esc(job['Nº fila'])}</td>
      <td data-label="Cargo"><strong>${esc(job.Cargo)}</strong>${job.LocalPromotion ? '<small><span class="type-badge promoted-badge">Promovido local · Por revisar</span></small>' : ''}<small>${esc(safe(job['ID oferta']))}</small>${(() => { const cd=closeDateInfo(job); if(!cd || isClosed(job)) return ''; const label = cd.past ? `Fecha cierre pasada (${cd.date}, revisar)` : `Cierra: ${cd.date} (en ${cd.days} día${cd.days===1?'':'s'})`; const cls = cd.past ? 'badge review-stale' : 'badge badge-neutral'; return `<small><span class="${cls}">${esc(label)}</span></small>`; })()}${(() => { const m=missingJobFields(job); return m.length ? `<small class="muted">Faltan: ${esc(m.slice(0,4).join(', '))}${m.length>4?'…':''}</small>` : ''; })()}</td>
      <td data-label="Empresa">${esc(job.Empresa)}<small>${esc(safe(job['Nº empresa']))}</small></td>
      <td data-label="Match"><span class="badge match-${norm(matchOf(job)).replace(/\s+/g, '-')}">${esc(matchOf(job))}</span></td>
      <td data-label="Ranking"><strong>${esc(rankingOf(job))}</strong></td><td data-label="Familia">${esc(familiaOf(job))}</td><td data-label="Área">${esc(areaOf(job))}</td><td data-label="Estado">${esc(job.Postulada ? 'Postulada' : job.Estado)}${job.Postulada && job['Postulada el'] ? `<small>${esc(job['Postulada el'])}</small>` : ''}<small class="${reviewStateOf(job)==='stale' ? 'warn' : 'muted'}">${esc(reviewLabel(job))}</small></td><td data-label="Modalidad">${esc(job.Modalidad)}${isKnown(job.Tipo) ? `<small>${esc(job.Tipo)}</small>` : ''}</td><td data-label="Ubicación">${esc(job.Ubicación)}</td><td data-label="Salario">${esc(job.Salario)}</td><td data-label="Inclusión / ley"><strong>${esc(safe(job['Norma/ley mencionada'], 'No verificado'))}</strong><small>Mención: ${esc(safe(job['Mención inclusión en oferta'], 'No verificado'))} · Cumplimiento: ${esc(safe(job['Ley inclusión'] ?? job['Ley inclusi�n'], 'No verificado'))}</small></td>
      <td class="actions" data-label="Acciones"><button type="button" data-detail="${esc(job['Nº fila'])}">Ver</button>${isKnown(job['Link original']) && String(job['Link original']).startsWith('http') ? `<a class="button-link" href="${esc(job['Link original'])}" target="_blank" rel="noopener">Original</a>` : ''}${job.LocalPromotion ? `<button type="button" class="secondary mini" data-unpromote-job="${esc(job['Nº fila'])}" title="Quitar promoción local y devolver a Nuevos hallazgos">Quitar (local)</button>` : ''}</td>
    </tr>`).join('');
  updateSubtabCounts();
  renderLocalPromotionsNote();
}

// La vista "Nuevos hallazgos" usa renderCandidates() sobre #candidate-list (tabla de candidatos).
// La antigua tabla mixta experimental se retiró: rompía el subtab con ReferenceError.

function cvTemplateText() {
  return [
    '# CV verificado',
    '',
    '> Plantilla vacía. Completa solo información verdadera y revisa cada afirmación.',
    '',
    '## Datos de contacto',
    '- Nombre:',
    '- Correo:',
    '- Teléfono:',
    '- Ciudad / disponibilidad:',
    '- Portfolio o repositorio verificado:',
    '',
    '## Objetivo profesional',
    '- Cargo o familia de trabajo:',
    '- Condiciones relevantes verificadas:',
    '',
    '## Experiencia verificada',
    '### Empresa - Cargo - Fecha inicio - Fecha fin',
    '- Resultado o responsabilidad verificada:',
    '- Herramientas realmente usadas:',
    '',
    '## Formación verificada',
    '### Institución - Título / curso - Fecha',
    '- Detalle verificado:',
    '',
    '## Conocimientos verificados',
    '- Conocimiento:',
    '- Evidencia verificada:',
    '',
    '## Certificados verificados',
    '- Nombre - Emisor - Fecha - Vigencia si corresponde:',
    '',
    '## Idiomas verificados',
    '- Idioma - Nivel verificado:',
    '',
    '## Referencias (solo si ya fueron confirmadas)',
    '- Nombre / rol - contacto verificado:'
  ].join('\n');
}
function downloadCvTemplateTxt() {
  const blob = new Blob([cvTemplateText()], { type: 'text/plain;charset=utf-8' });
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = 'CV_TEMPLATE.txt';
  document.body.appendChild(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 1000);
}
async function copyCvTemplate() {
  const text = cvTemplateText();
  try { await navigator.clipboard.writeText(text); showToast('Plantilla copiada.'); }
  catch {
    const ta = document.createElement('textarea'); ta.value = text; document.body.appendChild(ta); ta.select(); document.execCommand('copy'); ta.remove(); showToast('Plantilla copiada.');
  }
}
const CV_VERSION_KEY = 'empleo-tracker-cv-version-v1';
let selectedDraftJob = null;

function loadCvVersion() {
  try { return localStorage.getItem(CV_VERSION_KEY) || ''; } catch { return ''; }
}
function saveCvVersion(value) {
  try { localStorage.setItem(CV_VERSION_KEY, String(value || '')); } catch {}
}
function renderCvVersion() {
  const value = loadCvVersion().trim();
  const input = $('cv-version');
  if (input && input.value !== value) input.value = value;
}
function renderCvTarget() { /* CV tab removed */ }

function prefillDraftForJob(job) {
  selectedDraftJob = job;
  renderCvTarget();
  const subject = $('subject');
  const message = $('message');
  const empresa = safe(job.Empresa, '').trim();
  const cargo = safe(job.Cargo, '').trim();
  const link = String(job['Link original'] || '').trim();
  if (subject) subject.value = `Postulación / consulta - ${cargo || 'Vacante'}${empresa ? ' - ' + empresa : ''}`;
  if (message) {
    message.value = [
      'Estimados/as:',
      '',
      `Junto con saludar, me interesa postular al cargo ${cargo || '[cargo]'}${empresa ? ' en ' + empresa : ''}.`,
      '',
      'Soy Técnico en Computación e Informática titulado, con experiencia en soporte TI, mantenimiento de equipos, redes y atención a usuarios. Tengo disponibilidad para trabajar en la VI Región o en modalidad remota/híbrida, según corresponda.',
      '',
      link ? `Link de la vacante: ${link}` : '',
      link ? '' : null,
      'Agradezco su tiempo y quedo atento/a a cualquier información adicional.',
      '',
      'Saludos cordiales,',
      '[Tu nombre]'
    ].filter((v) => v !== null).join('\n');
  }
  // Preselect matching contacts by company name where possible.
  const q = norm(empresa);
  const checks = [...document.querySelectorAll('[data-contact-select]')];
  let matched = false;
  if (q) {
    checks.forEach((cb) => {
      const row = cb.closest('.contact-card');
      const text = norm(row ? row.textContent : '');
      const ok = text.includes(q);
      cb.checked = ok;
      if (ok) matched = true;
    });
  }
  if (!matched) checks.forEach((cb) => { cb.checked = false; });
  const out = $('draft-output');
  if (out) out.innerHTML = `<article class="card"><p class="muted">Borrador preparado con la vacante ${esc(cargo || 'seleccionada')}${empresa ? ' de ' + esc(empresa) : ''}. Revisa el texto antes de enviar/copy. No se envía nada automáticamente.</p></article>`;
}

function contratoBadgeClass(tipo) {
  const t = norm(tipo);
  if (!t) return 'badge-neutral';
  if (t.includes('indefinido') || t.includes('full-time') || t.includes('full time') || t.includes('jornada completa') || t.includes('permanente')) return 'badge-good';
  if (t.includes('plazo fijo') || t.includes('temporal') || t.includes('part-time') || t.includes('part time') || t.includes('medio tiempo') || t.includes('honorarios') || t.includes('freelance') || t.includes('proyecto')) return 'badge-warn';
  return 'badge-neutral';
}
function daysUntil(dateStr) {
  const m = String(dateStr || '').match(/(20\d{2}-\d{2}-\d{2})/);
  if (!m) return null;
  const d = new Date(m[1] + 'T00:00:00Z');
  if (Number.isNaN(d.getTime())) return null;
  const now = new Date();
  const today = new Date(Date.UTC(now.getFullYear(), now.getMonth(), now.getDate()));
  return Math.round((d - today) / 86400000);
}
function expiryLabel(job) {
  if (!job || isClosed(job)) return '';
  const days = daysUntil(job['Fecha expira']);
  if (days === null) return '';
  if (days < 0) return `Expirada hace ${Math.abs(days)} día${Math.abs(days) === 1 ? '' : 's'} (revisar)`;
  if (days === 0) return 'Expira hoy';
  return `Expira en ${days} día${days === 1 ? '' : 's'}`;
}

function renderDetail(id) {
  const job = jobs.find((item) => String(item['Nº fila']) === String(id));
  if (!job) return;
  const field = (name, value) => `<dt>${esc(name)}</dt><dd>${esc(safe(value))}</dd>`;
  const unknownConditions = ['Renta', 'Salud', 'Seguridad', 'Traslado', 'Alojamiento', 'Viajes', 'Empleador legal', 'Marca', 'Horas', 'Ajustes razonables', 'Licencia requerida', 'Movilidad propia'];
  $('dialog-content').innerHTML = `
    <h2>${esc(job.Cargo)}</h2><p><strong>${esc(job.Empresa)}</strong> · ${esc(job.Postulada ? 'Postulada' : job.Estado)} · ${esc(job.Modalidad)}${isKnown(job.Tipo) ? ` · <span class="badge ${contratoBadgeClass(job.Tipo)}">${esc(job.Tipo)}</span>` : ''}${expiryLabel(job) ? ` · <span class="badge ${daysUntil(job['Fecha expira']) !== null && daysUntil(job['Fecha expira']) <= 7 ? 'badge-warn' : 'badge-neutral'}">${esc(expiryLabel(job))}</span>` : ''}</p>
    <div class="detail-grid">
      ${field('Nº fila', job['Nº fila'])}${field('Nº empresa', job['Nº empresa'])}${field('Match', matchOf(job))}${field('Ranking', rankingOf(job))}${field('Porcentaje', pct(job))}${field('Familia', familiaOf(job))}${field('Área', areaOf(job))}${field('Seniority', job.Seniority)}${field('Tipo', job.Tipo)}${field('Ubicación', job.Ubicación)}${field('Salario', job.Salario)}${field('Renta', job.Renta)}${field('Turnos', job.Turnos)}${field('Horas', job.Horas)}${field('Rotación', job.Rotación)}${field('Fecha publicación', job['Fecha publicación'])}${field('Fecha expira', job['Fecha expira'])}${field('Última revisión', job['Última revisión'])}${field('Fuente', job.Fuente)}${field('Fuente URL', job['Fuente URL'])}${field('Link original', job['Link original'])}${field('Postulantes', job.Postulantes)}${field('CV versión', job['CV versión'])}
    </div>
    <h3>Faltantes (No verificado)</h3><p>${esc(missingJobFields(job).join(', ') || 'Ninguno (según campos clave)')}</p>
    <h3>Requisitos</h3><p>${esc(safe(job.Requisitos))}</p><h3>Palabras clave</h3><p>${esc(safe(job.Keywords))}</p>
    <h3>Condiciones</h3><ul>${[...['Salud', 'Seguridad', 'Traslado', 'Alojamiento', 'Viajes'], ...unknownConditions.filter((x) => !['Empleador legal', 'Marca', 'Horas'].includes(x))].map((name) => `<li><strong>${esc(name)}:</strong> ${esc(safe(job[name]))}</li>`).join('')}</ul>
    <h3>Inclusión</h3>
    <p><strong>Mención en oferta:</strong> ${esc(safe(job['Mención inclusión en oferta'], 'No verificado'))} · <strong>Norma/ley mencionada:</strong> ${esc(safe(job['Norma/ley mencionada'], 'No verificado'))}</p>
    <p><strong>Cumplimiento verificado (Ley inclusión):</strong> ${esc(safe(job['Ley inclusión'] ?? job['Ley inclusi��n'], 'No verificado'))}. ${esc(safe(job['Ajustes razonables']))}. Mención ≠ cumplimiento verificado.</p>
    <h3>Próximo paso</h3><p>${esc(safe(job['Próximo paso']))}</p><h3>Notas verificadas / respaldo</h3><p>${esc(safe(job.Notas))}</p>
    <h3>Historial local</h3><ul>${(jobHistoryRows(job['Nº fila']).length?jobHistoryRows(job['Nº fila']):[{at:'-',event:'Sin cambios locales',detail:''}]).map(h=>`<li><strong>${esc(h.at)}</strong> — ${esc(h.event)} ${esc(h.detail||'')}</li>`).join('')}</ul>
    <p>${String(job['Link original'] || '').startsWith('http') ? `<a class="button" href="${esc(job['Link original'])}" target="_blank" rel="noopener">Abrir original</a>` : ''}</p>`;
  const actions = document.createElement('div');
  actions.className = 'actions-row';
  const draftBtn = document.createElement('button');
  draftBtn.type = 'button';
  draftBtn.className = 'button';
  draftBtn.textContent = 'Usar en borrador de contacto';
  draftBtn.addEventListener('click', () => {
    prefillDraftForJob(job);
    $('dialog').close();
    document.querySelector('[data-tab="contactos"]')?.click();
    setTimeout(() => document.getElementById('subject')?.scrollIntoView({behavior:'smooth', block:'start'}), 50);
  });
  actions.appendChild(draftBtn);
  if (job.LocalPromotion) {
    const unpromoteBtn = document.createElement('button');
    unpromoteBtn.type = 'button';
    unpromoteBtn.className = 'secondary';
    unpromoteBtn.textContent = 'Quitar promoción local';
    unpromoteBtn.addEventListener('click', () => { $('dialog').close(); removeLocalPromotion(job['Nº fila']); });
    actions.appendChild(unpromoteBtn);
  }
  $('dialog-content').appendChild(actions);
  $('dialog').showModal();
}

const LATAM_RE = /worldwide|anywhere|latam|latinoam|south america|americas|chile|argentina|peru|colombia|mexico|uruguay|paraguay|bolivia|ecuador|venezuela|brasil|brazil|costa rica|panama|dominicana|guatemala|honduras|el salvador|nicaragua|cuba|puerto rico/i;

function candidateKey(candidate) {
  const link = String(candidate['Link original'] || '').trim();
  return link || `${candidate.Fuente || ''}|${candidate.Empresa || ''}|${candidate.Cargo || ''}`;
}

function candidateDate(value) {
  if (!value || value === UNKNOWN) return UNKNOWN;
  const date = new Date(value);
  return Number.isNaN(date.getTime()) ? String(value) : date.toLocaleDateString('es-CL');
}

function candidateLocationMatches(value) { return LATAM_RE.test(String(value || '')); }

function cleanProfileText(value, max = 800) {
  return String(value || '').replace(/[\u0000-\u0008\u000b\u000c\u000e-\u001f\u007f]/g, ' ').trim().slice(0, max);
}

function profileTerms() {
  const raw = [profileState.keywords, profileState.career].join(',');
  return [...new Set(raw.split(/[,;\n|]+/).map((term) => norm(term).replace(/\s+/g, ' ').trim()).filter((term) => term.length >= 2 && termWords(term).length > 0))].slice(0, 24);
}

function termWords(term) {
  return String(term || '').split(' ').filter((word) => word.length > 1 && !PROFILE_STOPWORDS.has(word));
}

function escapeRegExp(value) {
  return String(value || '').replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
}

function termPattern(term) {
  const words = String(term || '').split(' ').filter(Boolean);
  const parts = words.map((word) => {
    if (PROFILE_STOPWORDS.has(word)) return `(?:${escapeRegExp(word)}\\s+)?`;
    const plural = /^[a-z0-9]{3,}$/i.test(word) ? '(?:s|es)?' : '';
    return `(?<![a-z0-9])${escapeRegExp(word)}${plural}(?![a-z0-9])`;
  });
  return parts.join('\\s+');
}

function termMatches(haystack, term) {
  const pattern = termPattern(term);
  if (!pattern) return false;
  try {
    return new RegExp(pattern, 'i').test(String(haystack || ''));
  } catch {
    return String(haystack || '').includes(String(term || ''));
  }
}

function candidateProfileHaystack(candidate) {
  return norm([candidate.Cargo, candidate.Empresa, candidate['Categoría'], candidate.Tags, candidate.Resumen, candidate.Tipo, candidate.Notas, candidate.Fuente].join(' '));
}

function candidateMatchesTerms(candidate, terms = profileTerms()) {
  if (!terms.length) return true;
  const haystack = candidateProfileHaystack(candidate);
  return terms.some((term) => termMatches(haystack, term));
}

function candidateRoleHaystack(candidate) {
  return norm([candidate.Cargo, candidate.Empresa, candidate['Categoría'], candidate.Tags].join(' '));
}

function candidateMatchesRoleTerms(candidate, terms = profileTerms()) {
  if (!terms.length) return true;
  const haystack = candidateRoleHaystack(candidate);
  return terms.some((term) => termMatches(haystack, term));
}

function candidateMatchesProfileLocation(candidate) {
  if (!profileState.location) return true;
  const text = norm([candidate['Ubicación'], candidate.Fuente, candidate.Notas, candidate['Link original']].join(' '));
  const modalityRemote = norm(candidate.Modalidad).includes('remoto');
  const unknownLocation = !isKnown(candidate['Ubicación']);
  const remoteEligible = LATAM_RE.test(text) || (modalityRemote && unknownLocation);
  if (profileState.location === 'chile') {
    const chile = CHILE_RE.test(text) || /duoc|chiletrabajos|laborum|computrabajo|bne|empleos publicos|trabaja en el estado/.test(text) || /\.cl(\/|$)/.test(text);
    return chile || remoteEligible;
  }
  return remoteEligible;
}

function candidateMatchesProfileModality(candidate) {
  if (!profileState.modality) return true;
  const actual = norm(candidate.Modalidad);
  if (!actual || actual === norm(UNKNOWN)) return true;
  return actual.includes(norm(profileState.modality));
}

function candidateMatchesProfileValues(candidate) {
  return candidateMatchesTerms(candidate) && candidateMatchesProfileLocation(candidate) && candidateMatchesProfileModality(candidate);
}

function candidateMatchesProfile(candidate) {
  return profileState.apply ? candidateMatchesProfileValues(candidate) : true;
}

function candidateRelevance(candidate) {
  const terms = profileTerms();
  if (!terms.length) return 0;
  const haystack = candidateProfileHaystack(candidate);
  return terms.reduce((score, term) => score + (termMatches(haystack, term) ? 1 : 0), 0);
}

function combinedCandidates() {
  const seen = new Set();
  return [...liveCandidates, ...scheduledCandidates].filter((candidate) => {
    if (String(candidate?.EstadoCandidato || '').toLowerCase() === 'promovido') return false;
    const er = String(candidate?.EstadoRevision || '').toLowerCase();
    if (er.includes('descart') || er.includes('revisado') || er.includes('promov')) return false;
    // Hallazgo movido a Vacantes desde este navegador (promoción local): se oculta de Nuevos hallazgos.
    if (candidateState[candidateUrlKey(candidate)]?.promoted) return false;
    const key = candidateKey(candidate);
    if (seen.has(key)) return false;
    seen.add(key);
    return true;
  });
}

function profileSummary() {
  const terms = profileTerms();
  const parts = [];
  if (profileState.career) parts.push(`Carrera: ${profileState.career}`);
  if (terms.length) parts.push(`${terms.length} palabra${terms.length === 1 ? '' : 's'} clave`);
  if (profileState.location) parts.push(`Ubicación: ${profileState.location === 'chile' ? 'Chile / desde Chile' : 'Remoto / LATAM'}`);
  if (profileState.modality) parts.push(`Modalidad: ${profileState.modality}`);
  if (!parts.length) return 'Sin perfil guardado.';
  return `${parts.join(' · ')}. ${profileState.apply ? 'Aplicado a Nuevos.' : 'No aplicado a Nuevos.'}`;
}

function updateCandidateProfileNote() {
  if (!$('candidate-profile-note')) return;
  const terms = profileTerms();
  if (!terms.length && !profileState.location && !profileState.modality) {
    $('candidate-profile-note').textContent = 'Sin perfil de búsqueda. Define tu carrera, oficio o cargo en “Mi búsqueda”.';
  } else if (!profileState.apply) {
    $('candidate-profile-note').textContent = `Mi búsqueda está guardada (${terms.length} palabra(s) clave) pero no está aplicada a esta lista.`;
  } else {
    $('candidate-profile-note').textContent = `Filtrando Nuevos por mi búsqueda: ${terms.length} palabra(s) clave${profileState.location ? ` · ${profileState.location === 'chile' ? 'Chile / desde Chile' : 'Remoto / LATAM'}` : ''}${profileState.modality ? ` · ${profileState.modality}` : ''}.`;
  }
}

function updateProfileStatus(message = '') {
  if (!$('profile-status')) return;
  const unique = combinedCandidates();
  const matches = unique.filter(candidateMatchesProfileValues).length;
  const scope = profileState.apply
    ? `Coincidencias en la lista actual: ${matches} de ${unique.length}.`
    : `El filtro está desactivado; coincidencias potenciales: ${matches} de ${unique.length}.`;
  $('profile-status').textContent = [message, profileSummary(), scope, 'No incluyas datos personales.'].filter(Boolean).join(' ');
}

function applyProfileToForm() {
  if ($('profile-career')) $('profile-career').value = profileState.career;
  if ($('profile-keywords')) $('profile-keywords').value = profileState.keywords;
  if ($('profile-location')) $('profile-location').value = profileState.location;
  if ($('profile-modality')) $('profile-modality').value = profileState.modality;
  if ($('profile-apply')) $('profile-apply').checked = profileState.apply;
}

function readProfileFromForm() {
  profileState = {
    career: cleanProfileText($('profile-career')?.value, 160),
    keywords: cleanProfileText($('profile-keywords')?.value, 800),
    location: $('profile-location')?.value || '',
    modality: $('profile-modality')?.value || '',
    apply: $('profile-apply')?.checked !== false
  };
  return profileState;
}

function saveProfile() {
  readProfileFromForm();
  try { localStorage.setItem(PROFILE_STORAGE_KEY, JSON.stringify(profileState)); } catch {}
  return profileState;
}

function loadProfile() {
  try {
    const raw = localStorage.getItem(PROFILE_STORAGE_KEY);
    if (!raw) return;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== 'object') return;
    profileState = {
      career: cleanProfileText(parsed.career, 160),
      keywords: cleanProfileText(parsed.keywords, 800),
      location: ['chile', 'remoto'].includes(parsed.location) ? parsed.location : '',
      modality: ['Remoto', 'Híbrido', 'Presencial', 'No verificado'].includes(parsed.modality) ? parsed.modality : '',
      apply: parsed.apply !== false
    };
  } catch {}
}

function renderCareerExamples() {
  const container = $('career-examples');
  if (!container) return;
  container.innerHTML = CAREER_EXAMPLES.map((example, index) => `<button type="button" data-career-index="${index}">${esc(example.label)}</button>`).join('');
  container.addEventListener('click', (event) => {
    const button = event.target.closest('[data-career-index]');
    if (!button) return;
    const example = CAREER_EXAMPLES[Number(button.dataset.careerIndex)];
    if (!example) return;
    if ($('profile-career')) $('profile-career').value = example.career;
    if ($('profile-keywords')) $('profile-keywords').value = example.keywords;
    if ($('profile-location')) $('profile-location').value = '';
    if ($('profile-modality')) $('profile-modality').value = '';
    if ($('profile-apply')) $('profile-apply').checked = true;
    saveProfile();
    renderCandidates();
    updateProfileStatus(`Ejemplo cargado: ${example.label}. Puedes editarlo antes de buscar.`);
  });
}

function makeLiveCandidate(values) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    'Estado': 'Candidato sin verificar',
    'Ley inclusión': 'No verificado',
    'Match con perfil': 'No evaluado',
    'Ranking': 'No verificado',
    'Porcentaje ingreso': null,
    'Categoría': UNKNOWN,
    'Tags': UNKNOWN,
    'Resumen': UNKNOWN,
    'Primera detección': today,
    'Última detección': today,
    'Notas': 'Búsqueda manual en vivo; no guardado; verificar original, vigencia, requisitos y condiciones. No auto-postular.',
    ...values
  };
}

function remotiveCandidate(job) {
  return makeLiveCandidate({
    Cargo: job.title || UNKNOWN,
    Empresa: job.company_name || UNKNOWN,
    Fuente: 'Remotive (manual)',
    'Fuente URL': 'https://remotive.com/api/remote-jobs?limit=100',
    'Link original': job.url || UNKNOWN,
    'Ubicación': job.candidate_required_location || UNKNOWN,
    'Modalidad': 'Remoto',
    'Tipo': job.job_type || UNKNOWN,
    'Categoría': job.category || UNKNOWN,
    'Tags': Array.isArray(job.tags) ? job.tags.slice(0, 16).join(', ') : UNKNOWN,
    'Resumen': safeSummary(job.description) || UNKNOWN,
    'Salario': job.salary || UNKNOWN,
    'Publicado': job.publication_date ? String(job.publication_date).slice(0, 10) : UNKNOWN
  });
}

function jobicySalary(job) {
  if (!job.salaryMin && !job.salaryMax) return UNKNOWN;
  const currency = job.salaryCurrency || '';
  const period = job.salaryPeriod || '';
  const min = job.salaryMin ?? '';
  const max = job.salaryMax ? `-${job.salaryMax}` : '';
  return `${currency} ${min}${max} ${period}`.replace(/\s+/g, ' ').trim();
}

function jobicyCandidate(job) {
  return makeLiveCandidate({
    Cargo: job.jobTitle || UNKNOWN,
    Empresa: job.companyName || UNKNOWN,
    Fuente: 'Jobicy (manual)',
    'Fuente URL': 'https://jobicy.com/api/v2/remote-jobs?count=50&geo=latam',
    'Link original': job.url || UNKNOWN,
    'Ubicación': job.jobGeo || UNKNOWN,
    'Modalidad': 'Remoto',
    'Tipo': Array.isArray(job.jobType) ? job.jobType.join(', ') : (job.jobType || UNKNOWN),
    'Categoría': Array.isArray(job.jobIndustry) ? job.jobIndustry.join(', ') : (job.jobIndustry || UNKNOWN),
    'Tags': [...(Array.isArray(job.jobIndustry) ? job.jobIndustry : [job.jobIndustry]), job.jobLevel, ...(Array.isArray(job.jobType) ? job.jobType : [job.jobType])].filter(Boolean).join(', ') || UNKNOWN,
    'Resumen': safeSummary(job.jobDescription || job.jobExcerpt) || UNKNOWN,
    'Salario': jobicySalary(job),
    'Publicado': job.pubDate ? String(job.pubDate).slice(0, 10) : UNKNOWN
  });
}

function candidateStatusText() {
  if (liveCandidates.length) return `${liveCandidates.length} resultados en vivo (no guardados). Revisar el original; no son vacantes verificadas.`;
  if (candidateData?.generatedAt) return `Última búsqueda programada: ${new Date(candidateData.generatedAt).toLocaleString('es-CL')}. Los candidatos nuevos aparecen al día siguiente.`;
  return 'Aún no hay una ejecución programada registrada. Puedes usar “Buscar ahora” o ejecutar el workflow completo en GitHub.';
}

function normalizedCandidateText(value) {
  return norm(value).replace(/[^a-z0-9]+/g, ' ').replace(/\s+/g, ' ').trim();
}

function candidateDuplicateKey(candidate) {
  const company = normalizedCandidateText(candidate.Empresa);
  const title = normalizedCandidateText(candidate.Cargo);
  if (!isKnown(candidate.Empresa) || !isKnown(candidate.Cargo) || !company || !title) return '';
  return `${company}|${title}`;
}

function duplicateCounts(candidates = combinedCandidates()) {
  const counts = new Map();
  for (const candidate of candidates) {
    const key = candidateDuplicateKey(candidate);
    if (key) counts.set(key, (counts.get(key) || 0) + 1);
  }
  return counts;
}

function candidateDuplicateInfo(candidate, counts = duplicateCounts()) {
  const key = candidateDuplicateKey(candidate);
  const count = key ? counts.get(key) || 0 : 0;
  return { key, count, possible: count > 1 };
}

const CANDIDATE_STATE_KEY = 'empleo-tracker-candidate-state-v1';
const CANDIDATE_UI_KEY = 'empleo-tracker-candidate-ui-v1';
function loadCandidateUi(){ try { return JSON.parse(localStorage.getItem(CANDIDATE_UI_KEY)||'{}')||{}; } catch { return {}; } }
function saveCandidateUi(){ try { localStorage.setItem(CANDIDATE_UI_KEY, JSON.stringify({ onlyNew: !!$('candidate-only-new')?.checked, hideSeen: !!$('candidate-hide-seen')?.checked, onlyReview: !!$('candidate-only-review')?.checked, dedupeUrl: !!$('candidate-dedupe-url')?.checked })); } catch {} }
function applyCandidateUi(){ const ui=loadCandidateUi(); if(!$('candidate-only-new')) return; if(typeof ui.onlyNew==='boolean') $('candidate-only-new').checked=ui.onlyNew; if(typeof ui.hideSeen==='boolean') $('candidate-hide-seen').checked=ui.hideSeen; if(typeof ui.onlyReview==='boolean' && $('candidate-only-review')) $('candidate-only-review').checked=ui.onlyReview; if(typeof ui.dedupeUrl==='boolean') $('candidate-dedupe-url').checked=ui.dedupeUrl; }
function loadCandidateState() {
  try { return JSON.parse(localStorage.getItem(CANDIDATE_STATE_KEY) || '{}') || {}; } catch { return {}; }
}
let candidateState = loadCandidateState();
function saveCandidateState() { try { localStorage.setItem(CANDIDATE_STATE_KEY, JSON.stringify(candidateState)); } catch {} }
function candidateUrlKey(candidate) {
  const raw = String(candidate?.['Link original'] || candidate?.url || candidate?.link || '').trim();
  if (!raw) return '';
  try { const u = new URL(raw); u.hash=''; ['utm_source','utm_medium','utm_campaign','utm_term','utm_content'].forEach(k=>u.searchParams.delete(k)); return u.toString().replace(/\/$/, ''); }
  catch { return raw.replace(/\/$/, ''); }
}
function isCandidateSeen(candidate) { const k=candidateUrlKey(candidate); return Boolean(k && candidateState[k]?.seen); }
function isCandidateDiscarded(candidate) { const k=candidateUrlKey(candidate); return Boolean(k && candidateState[k]?.discarded); }
function isCandidateReview(candidate) { const k=candidateUrlKey(candidate); return Boolean(k && candidateState[k]?.review); }
function markCandidate(urlKey, patch) { if(!urlKey) return; candidateState[urlKey] = { ...(candidateState[urlKey]||{}), ...patch, updatedAt: new Date().toISOString() }; saveCandidateState(); renderCandidates(); }

function filteredCandidates() {
  const query = norm($('candidate-search')?.value);
  const onlyNew = $('candidate-only-new')?.checked;
  const hideSeen = $('candidate-hide-seen')?.checked;
  const onlyReview = $('candidate-only-review')?.checked;
  const dedupeUrl = $('candidate-dedupe-url')?.checked;
  const today = new Date().toISOString().slice(0, 10);
  const combined = combinedCandidates();
  const terms = profileTerms();
  const seenUrls = new Set();
  const list = combined.filter((candidate) => {
    const urlKey = candidateUrlKey(candidate);
    if (dedupeUrl && urlKey) { if (seenUrls.has(urlKey)) return false; seenUrls.add(urlKey); }
    const first = candidate['Primera detección'] ?? candidate['Primera detecci��n'];
    if (onlyNew && first !== today) return false;
    if (hideSeen && isCandidateSeen(candidate)) return false;
    if (onlyReview && !isCandidateReview(candidate)) return false;
    const reviewState = String(candidate?.EstadoRevision || candidate?.VerificacionEstado || '').toLowerCase();
    if (!candidateMatchesProfile(candidate)) return false;
    const haystack = norm([candidate.Cargo, candidate.Empresa, candidate.Fuente, candidate['Categoría'], candidate['Categor��a'], candidate.Tags, candidate['Ubicación'], candidate['Ubicaci��n'], candidate.Modalidad, candidate.Tipo, candidate.Salario, candidate['Link original'], candidate.Notas].join(' '));
    return !query || haystack.includes(query);
  });  if (profileState.apply && terms.length) list.sort((a, b) => candidateRelevance(b) - candidateRelevance(a));
  return { list, combined, today, terms };
}


function prelimMatchForCandidate(candidate, terms) {
  const q = norm($('global-search')?.value || $('candidate-search')?.value || '');
  const activeTerms = terms && terms.length ? terms : String(q||'').toLowerCase().trim().split(/\s+/).filter(Boolean);
  if (!activeTerms.length && !profileState.location && !profileState.modality) {
    return { match: safe(candidate['Match con perfil']), ranking: safe(candidate.Ranking), note: '' };
  }
  const hayCargo = norm(candidate.Cargo);
  const hayOther = norm([candidate['Categoría'], candidate['Categor��a'], candidate['Categor������a'], candidate.Tags, candidate.Resumen, candidate.Empresa, candidate.Fuente].join(' '));
  let score = 0;
  for (const t of activeTerms) {
    if (!t) continue;
    if (hayCargo.includes(t)) score += 3;
    else if (hayOther.includes(t)) score += 1;
  }
  const loc = norm(profileState.location);
  const candLoc = norm([candidate['Ubicación'], candidate['Ubicaci��n'], candidate['Ubicaci������n'], candidate.Modalidad].join(' '));
  if (loc && candLoc.includes(loc)) score += 1;
  const mod = norm(profileState.modality);
  if (mod && norm(candidate.Modalidad).includes(mod)) score += 1;
  if (!activeTerms.length) {
    // only location/modality filters active
    if (score >= 2) return { match: 'Medio (prelim.)', ranking: 'C (prelim.)', note: 'Preliminar por perfil' };
    if (score >= 1) return { match: 'Bajo (prelim.)', ranking: 'D (prelim.)', note: 'Preliminar por perfil' };
    return { match: safe(candidate['Match con perfil']), ranking: safe(candidate.Ranking), note: '' };
  }
  if (score >= 4) return { match: 'Alto (prelim.)', ranking: 'B (prelim.)', note: 'Preliminar por búsqueda' };
  if (score >= 2) return { match: 'Medio (prelim.)', ranking: 'C (prelim.)', note: 'Preliminar por búsqueda' };
  if (score >= 1) return { match: 'Bajo (prelim.)', ranking: 'D (prelim.)', note: 'Preliminar por búsqueda' };
  return { match: 'No evaluado', ranking: 'No verificado', note: '' };
}

function updateSubtabCounts() {
  const vBtn = document.querySelector('.subtab[data-subtab="verificadas"]');
  const nBtn = document.querySelector('.subtab[data-subtab="nuevos"]');
  let jobsCount = 0;
  let candCount = 0;
  if (vBtn) {
    const jobsEmpty = $('empty') && !$('empty').hidden;
    jobsCount = jobsEmpty ? 0 : document.querySelectorAll('#jobs-body tr').length;
    vBtn.textContent = `Verificadas (${jobsCount})`;
  }
  if (nBtn) {
    const candEmpty = !!document.querySelector('#candidate-list .empty');
    candCount = candEmpty ? 0 : document.querySelectorAll('#candidate-list tr').length;
    nBtn.textContent = `Nuevos hallazgos (${candCount})`;
  }
  const sum = $('global-search-summary');
  if (sum) {
    const q = String($('global-search')?.value || $('search')?.value || $('candidate-search')?.value || '').trim();
    const cat = $('global-category');
    const catLabel = cat && cat.value && cat.value !== '__other__' ? (cat.options[cat.selectedIndex]?.text || '') : '';
    const label = q || catLabel || 'Todas las categorías';
    sum.textContent = `${label}: ${jobsCount} vacantes verificadas / ${candCount} nuevos hallazgos.`;
  }
}
function renderCandidates() {
  if (!$('candidate-list')) return;
  const { list, combined, today, terms } = filteredCandidates();
  const profileConfigured = Boolean(terms.length || profileState.location || profileState.modality);
  const duplicateMap = duplicateCounts(combined);
  const newToday = combined.filter((candidate) => candidate['Primera detección'] === today).length;
  const profileMatches = profileConfigured ? combined.filter(candidateMatchesProfileValues).length : 'Sin perfil';
  const duplicateVisible = list.filter((candidate) => candidateDuplicateInfo(candidate, duplicateMap).possible).length;
  const generated = candidateData?.generatedAt ? new Date(candidateData.generatedAt).toLocaleString('es-CL') : 'Sin ejecución';
  const seenCount = combined.filter(isCandidateSeen).length;
  const pendingCount = Math.max(0, combined.length - seenCount);
  const discardedCount = combined.filter((c)=>isCandidateDiscarded(c) || String(c?.EstadoRevision||'').toLowerCase().startsWith('descartado')).length;
  const sortedList = [...list].sort((a,b) => {
    const sa = isCandidateSeen(a) ? 1 : 0;
    const sb = isCandidateSeen(b) ? 1 : 0;
    if (sa !== sb) return sa - sb;
    const na = (a['Primera detecci�n'] === today) ? 0 : 1;
    const nb = (b['Primera detecci�n'] === today) ? 0 : 1;
    if (na !== nb) return na - nb;
    return String(b['�ltima detecci�n'] || '').localeCompare(String(a['�ltima detecci�n'] || ''));
  });
  $('candidate-stats').innerHTML = [
    ['Candidatos visibles', list.length],
    ['Pendientes (no vistos)', pendingCount],
    ['Vistos (local)', seenCount],
    ['Nuevos hoy', newToday],
    ['Coincidencias perfil', profileState.apply ? profileMatches : `${profileMatches} (sin aplicar)`],
    ['Posibles duplicados', duplicateVisible],
    ['Programada', scheduledCandidates.length],
    ['En vivo', liveCandidates.length],
    ['Última ejecución', generated]
  ].map(([label, value]) => `<div class="stat"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join('');
  $('candidate-list').innerHTML = sortedList.map((candidate, i) => {
    const link = String(candidate['Link original'] || '');
    const isNew = (candidate['Primera detección'] ?? candidate['Primera detecci\u00f3n'] ?? candidate['Primera detecci��n'] ?? candidate['Primera detecci������n']) === today;
    const isProfileMatch = profileState.apply && terms.length > 0 && candidateMatchesProfileValues(candidate);
    const duplicate = candidateDuplicateInfo(candidate, duplicateMap);
    const review = safe(candidate['EstadoRevision'] || candidate['Estado revisión'] || candidate['Estado revisi\u00f3n'] || candidate['Estado revisi��n'] || candidate['Estado revisi������n'] || candidate.Estado, 'Sin revisar');
    const seen = isCandidateSeen(candidate);
    const discarded = isCandidateDiscarded(candidate);
    const reviewQueue = isCandidateReview(candidate);
    const urlKey = esc(candidateUrlKey(candidate));
    const existingJob = findJobByCandidateUrl(candidate);
    const canPromote = link.startsWith('http') && isKnown(candidate.Cargo) && isKnown(candidate.Empresa);
    const promoteLabel = existingJob ? `Ya en Vacantes (#${existingJob['Nº fila']})` : 'Mover a Vacantes';
    const promoteBtn = canPromote
      ? `<button type="button" class="primary mini action-btn" data-cand-action="promote" data-cand-url="${urlKey}" title="Mueve este hallazgo a Vacantes en este navegador (Por revisar, local). No modifica data/jobs.json ni publica nada.">${esc(promoteLabel)}</button>`
      : `<button type="button" class="secondary mini action-btn" disabled title="Falta Cargo, Empresa o Link original http(s)">Mover a Vacantes</button>`;
    const badges = `${isNew ? ' <span class="type-badge">Nuevo</span>' : ''}${isProfileMatch ? ' <span class="type-badge">Mi perfil</span>' : ''}${duplicate.possible ? ` <span class="type-badge duplicate">Posible dup. (${esc(duplicate.count)})</span>` : ''}${existingJob ? ' <span class="type-badge">Ya en Vacantes</span>' : ''}${reviewQueue ? ' <span class="type-badge">Para revisar</span>' : ''}${seen ? ' <span class="type-badge">Visto</span>' : ''}${discarded ? ' <span class="type-badge">Descartado local</span>' : ''}`;
    const actions = `${promoteBtn}${link.startsWith('http') ? `<a class="button-link action-btn" href="${esc(link)}" target="_blank" rel="noopener">Abrir</a>` : ''}<button type="button" class="secondary mini" data-cand-action="review" data-cand-url="${urlKey}">${reviewQueue ? 'Quitar revisión' : 'Para revisar'}</button><button type="button" class="secondary mini" data-cand-action="seen" data-cand-url="${urlKey}">${seen ? 'No visto' : 'Visto'}</button>`;
    const fecha = safe(candidate.Publicado || candidate['Primera detección'] || candidate['Primera detecci\u00f3n'] || candidate['Primera detecci��n'] || candidate['Primera detecci������n'] || candidate['Última detección'] || candidate['Ultima deteccion']);
    const estado = discarded ? 'Descartado local' : (reviewQueue ? 'Para revisar (sin verificar)' : (seen ? 'Visto (sin verificar)' : 'Candidato (sin verificar)'));
    const ubicacion = safe(candidate['Ubicación'] ?? candidate['Ubicaci\u00f3n'] ?? candidate['Ubicaci��n'] ?? candidate['Ubicaci������n']);
    const categoria = safe(candidate['Categoría'] ?? candidate['Categor\u00eda'] ?? candidate['Categor��a'] ?? candidate['Categor������a']);
    const salario = safe(candidate.Salario || candidate['Salario '] || candidate.salary);
    const ley = safe(candidate['Ley inclusión'] ?? candidate['Ley inclusi\u00f3n'] ?? candidate['Ley inclusi��n'] ?? candidate['Ley inclusi������n']);
    const matchRaw = safe(candidate['Match con perfil'] ?? candidate.match);
    const rankingRaw = safe(candidate.Ranking ?? candidate.ranking);
    const prelimCalc = prelimMatchForCandidate(candidate, terms);
    const match = (matchRaw === UNKNOWN || matchRaw === 'No evaluado') ? prelimCalc.match : matchRaw;
    const ranking = (rankingRaw === UNKNOWN || rankingRaw === 'No verificado') ? prelimCalc.ranking : rankingRaw;
    const prelimNote = (matchRaw === UNKNOWN || matchRaw === 'No evaluado') ? prelimCalc.note : '';
    return `<tr><td class="num" data-label="Nº">${i + 1}</td><td data-label="Cargo"><strong>${esc(candidate.Cargo)}</strong>${badges}<small>${esc(categoria)}</small></td><td data-label="Empresa">${esc(candidate.Empresa)}</td><td data-label="Match">${esc(match)}${prelimNote ? `<small>${esc(prelimNote)}</small>` : ''}</td><td data-label="Ranking">${esc(ranking)}</td><td data-label="Estado"><span class="badge">${esc(estado)}</span><small>${esc(review)}</small></td><td data-label="Modalidad">${esc(safe(candidate.Modalidad))}</td><td data-label="Ubicación">${esc(ubicacion)}</td><td data-label="Salario">${esc(salario)}</td><td data-label="Inclusión / ley">${esc(ley)}</td><td data-label="Fecha">${esc(fecha)}</td><td data-label="Fuente">${esc(safe(candidate.Fuente))}</td><td class="actions" data-label="Acciones">${actions}</td></tr>`;
  }).join('') || '<tr><td colspan="13" class="empty">Sin candidatos con estos filtros. No significa que no existan. Prueba con otras palabras, usa "Buscar ahora" o ejecuta la búsqueda completa.</td></tr>';
  $('candidate-live-status').textContent = candidateStatusText();
  updateCandidateProfileNote();
  updateProfileStatus();
  updateSubtabCounts();
  renderLocalPromotionsNote();
}

function exportCandidateQueueCsv() {
  const { combined } = filteredCandidates();
  const list = combined.filter(isCandidateReview);
  const headers = ['Cargo','Empresa','Fuente','Link original','Ubicación','Modalidad','Salario','Fecha','Match con perfil','Ranking','Ley inclusión','Estado revisión local'];
  const rows = list.map((c) => [
    c.Cargo, c.Empresa, c.Fuente, c['Link original'],
    c['Ubicación'] ?? c['Ubicaci��n'] ?? c['Ubicaci������n'],
    c.Modalidad, c.Salario,
    c.Publicado || c['Primera detección'] || c['Primera detecci��n'] || c['Primera detecci������n'],
    c['Match con perfil'], c.Ranking, c['Ley inclusión'] ?? c['Ley inclusi��n'],
    'Para revisar'
  ].map(v => v ?? 'No verificado'));
  downloadText('empleo-tracker-cola-revision-candidatos.csv', '\ufeff' + csv(headers, rows), 'text/csv;charset=utf-8');
  showToast(`${list.length} candidatos en cola de revisión exportados.`);
}

function exportCandidatesCsv() {
  const { list } = filteredCandidates();
  const duplicateMap = duplicateCounts(combinedCandidates());
  const headers = ['Cargo','Empresa','Fuente','Fuente URL','Link original','Ubicación','Modalidad','Tipo','Categoría','Tags','Salario','Renta','Horas','Turnos','Publicado','Primera detección','Última detección','Estado','Ley inclusión','Match con perfil','Ranking','Porcentaje ingreso','Posible duplicado','Notas'];
  const rows = list.map((candidate) => {
    const duplicate = candidateDuplicateInfo(candidate, duplicateMap);
    return headers.map((field) => field === 'Posible duplicado' ? (duplicate.possible ? 'sí' : 'no') : (candidate[field] ?? UNKNOWN));
  });
  downloadText('empleo-tracker-candidatos.csv', '\ufeff' + csv(headers, rows), 'text/csv;charset=utf-8');
  showToast(`${list.length} candidatos exportados. Son sin verificar; no se envió nada.`);
}

// --- Movimiento rápido Nuevos hallazgos -> Vacantes (promoción local + exportación) ---
// Los candidatos y las vacantes son ofertas de trabajo, pero con distinto nivel de verificación.
// "Mover a Vacantes" crea una vacante local "Por revisar" en este navegador (localStorage), sin
// tocar data/jobs.json ni publicar nada. Se exporta un approved.json compatible con
// scripts/apply-promotions.mjs (--apply) para persistir la promoción con trazabilidad.
const LOCAL_PROMOTIONS_KEY = 'empleo-tracker-local-promotions-v1';
let localPromotions = {};
function loadLocalPromotions() {
  try {
    const raw = JSON.parse(localStorage.getItem(LOCAL_PROMOTIONS_KEY) || '{}') || {};
    return raw && typeof raw === 'object' && !Array.isArray(raw) ? raw : {};
  } catch { return {}; }
}
function saveLocalPromotions() { try { localStorage.setItem(LOCAL_PROMOTIONS_KEY, JSON.stringify(localPromotions)); } catch {} }
function localPromotionCount() { return Object.keys(localPromotions).length; }
function enumOr(value, allowed, fallback) { return allowed.includes(value) ? value : fallback; }
function findJobByCandidateUrl(candidate) {
  const key = candidateUrlKey(candidate);
  if (!key) return null;
  return jobs.find((job) => {
    if (!job || job.LocalPromotion) return false;
    const raw = String(job['Link original'] || '').trim();
    return raw.startsWith('http') && candidateUrlKey({ 'Link original': raw }) === key;
  }) || null;
}
function candidateToLocalJob(candidate, fila, today) {
  const link = String(candidate['Link original'] || candidate.url || candidate.link || '').trim();
  const resumen = safeSummary(candidate.Resumen || '');
  const tags = isKnown(candidate.Tags) ? String(candidate.Tags).trim() : (isKnown(candidate['Categoría']) ? String(candidate['Categoría']).trim() : '');
  const notasBase = isKnown(candidate.Notas) ? String(candidate.Notas).trim() : '';
  const notas = [
    `Promovido desde Nuevos hallazgos (local, ${today}). Candidato sin verificar: revisar vigencia, requisitos, condiciones, duplicado y evidencia en la fuente original antes de postular o considerar vacante verificada.`,
    notasBase,
    resumen ? `Resumen: ${resumen}` : ''
  ].filter(Boolean).join(' | ');
  return {
    id: `local-${fila}`,
    'Nº fila': fila,
    Cargo: String(candidate.Cargo || candidate.title || '').trim(),
    Empresa: String(candidate.Empresa || candidate.company || '').trim(),
    'Nº empresa': UNKNOWN,
    'Empleador legal': UNKNOWN,
    Marca: UNKNOWN,
    Estado: 'Por revisar',
    Cerrada: false,
    'Cerrada el': '',
    'Motivo cierre': '',
    Modalidad: safe(candidate.Modalidad, UNKNOWN),
    'Ubicación': safe(candidate['Ubicación'] ?? candidate.location, UNKNOWN),
    Turnos: UNKNOWN, 'Rotación': UNKNOWN, Horas: UNKNOWN, Noche: UNKNOWN, '7x2': UNKNOWN, '7x7': UNKNOWN, Faena: UNKNOWN,
    Seniority: safe(candidate.Seniority, UNKNOWN),
    Tipo: safe(candidate.Tipo, UNKNOWN),
    Salario: safe(candidate.Salario, UNKNOWN),
    Renta: UNKNOWN,
    Salud: UNKNOWN, Seguridad: UNKNOWN, Traslado: UNKNOWN, Alojamiento: UNKNOWN, Viajes: UNKNOWN,
    'Fecha publicación': safe(candidate.Publicado || candidate['Fecha publicación'] || candidate['Primera detección'], UNKNOWN),
    'Fecha expira': UNKNOWN,
    'Última revisión': today,
    Fuente: safe(candidate.Fuente, UNKNOWN),
    'Fuente URL': safe(candidate['Fuente URL'], UNKNOWN),
    'Link original': link,
    'ID oferta': safe(candidate['ID oferta'], UNKNOWN),
    Postulantes: UNKNOWN,
    Requisitos: safe(candidate.Requisitos, UNKNOWN),
    Keywords: tags || UNKNOWN,
    'CV versión': UNKNOWN,
    'Próximo paso': 'Revisar evidencia en fuente original antes de promover',
    Notas: notas,
    'Ajustes razonables': UNKNOWN,
    'Ley inclusión': enumOr(safe(candidate['Ley inclusión'], UNKNOWN), ['Sí', 'No', 'No verificado', 'No aplica'], UNKNOWN),
    'Licencia requerida': UNKNOWN,
    Movilidad: UNKNOWN, 'Movilidad propia': UNKNOWN, 'Movilidad propia requerida': UNKNOWN,
    'Match con perfil': enumOr(safe(candidate['Match con perfil'], 'No evaluado'), ['Alto', 'Medio', 'Bajo', 'No evaluado'], 'No evaluado'),
    Ranking: enumOr(safe(candidate.Ranking, 'E'), ['A', 'B', 'C', 'D', 'E'], 'E'),
    'Familia de cargo': enumOr(safe(candidate['Familia de cargo'], 'No evaluado'), ['TI', 'Adyacente', 'No TI', 'No evaluado'], 'No evaluado'),
    'Porcentaje ingreso': 0,
    'Carta personalizada': 'No',
    Postulada: false,
    'Postulada el': '',
    'En proceso': false,
    'Notion URL': '',
    'Mención inclusión en oferta': enumOr(safe(candidate['Mención inclusión en oferta'], UNKNOWN), ['Sí', 'No', 'No verificado'], UNKNOWN),
    'Norma/ley mencionada': safe(candidate['Norma/ley mencionada'], UNKNOWN),
    Jornada: safe(candidate.Jornada, UNKNOWN),
    Origen: 'Promovido desde Nuevos hallazgos',
    LocalPromotion: true,
    PromovidoDesdeCandidato: { link, fuente: safe(candidate.Fuente, UNKNOWN), promovidoEl: today }
  };
}
function renderLocalPromotionsNote() {
  const note = $('local-promotions-note');
  if (!note) return;
  const count = localPromotionCount();
  const btnExport = $('export-promoted-approved');
  const btnClear = $('clear-local-promotions');
  if (btnExport) btnExport.disabled = count === 0;
  if (btnClear) btnClear.disabled = count === 0;
  note.textContent = count
    ? `${count} hallazgo${count === 1 ? '' : 's'} movido${count === 1 ? '' : 's'} a Vacantes en este navegador (Por revisar, badge "Promovido local"). No se publican ni envían. Revisa la evidencia en la fuente original y exporta aprobados.json para aplicarlos a data/jobs.json con apply-promotions.mjs --apply.`
    : 'Sin promovidos locales pendientes. "Mover a Vacantes" pasa el hallazgo a Vacantes solo en este navegador (Por revisar); no modifica data/jobs.json ni publica nada.';
}
function promoteCandidateToJob(urlKey) {
  if (!urlKey) return;
  const candidate = [...liveCandidates, ...scheduledCandidates].find((c) => candidateUrlKey(c) === urlKey) || null;
  if (!candidate) { showToast('No se encontró el hallazgo (puede haberse movido o actualizado).'); return; }
  const cargo = String(candidate.Cargo || candidate.title || '').trim();
  const empresa = String(candidate.Empresa || candidate.company || '').trim();
  const link = String(candidate['Link original'] || candidate.url || candidate.link || '').trim();
  if (!isKnown(cargo) || !isKnown(empresa) || !/^https?:\/\//.test(link)) {
    showToast('No se puede mover: falta Cargo, Empresa o Link original http(s).');
    return;
  }
  const nowIso = new Date().toISOString();
  const today = nowIso.slice(0, 10);
  const existing = findJobByCandidateUrl(candidate);
  if (existing) {
    candidateState[urlKey] = { ...(candidateState[urlKey] || {}), promoted: true, promotedTo: String(existing['Nº fila']), promotedAt: nowIso, promotedExisting: true };
    saveCandidateState();
    renderCandidates(); updateSubtabCounts(); renderLocalPromotionsNote();
    showToast(`Ya estaba en Vacantes (#${existing['Nº fila']}). Hallazgo marcado como promovido (local, sin duplicar).`);
    return;
  }
  let n = 1;
  while (Object.hasOwn(localPromotions, `L${n}`) || jobs.some((j) => String(j['Nº fila']) === `L${n}`)) n++;
  const fila = `L${n}`;
  const job = candidateToLocalJob(candidate, fila, today);
  localPromotions[fila] = { job, candidateKey: urlKey, candidateUrl: link, promotedAt: nowIso };
  saveLocalPromotions();
  jobs.push(job);
  candidateState[urlKey] = { ...(candidateState[urlKey] || {}), promoted: true, promotedTo: fila, promotedAt: nowIso, promotedLocal: true };
  saveCandidateState();
  renderJobs(); renderCandidates(); updateSubtabCounts(); renderLocalPromotionsNote();
  showToast(`Movido a Vacantes como local (${fila}, Por revisar). Revisa la evidencia y exporta aprobados.json para aplicarlo.`);
}
function _removeLocalPromotion(fila) {
  const promo = localPromotions[fila];
  if (!promo) return false;
  delete localPromotions[fila];
  const idx = jobs.findIndex((j) => j.LocalPromotion && String(j['Nº fila']) === String(fila));
  if (idx >= 0) jobs.splice(idx, 1);
  if (promo.candidateKey && candidateState[promo.candidateKey]) {
    const st = { ...candidateState[promo.candidateKey] };
    ['promoted', 'promotedTo', 'promotedAt', 'promotedLocal', 'promotedExisting'].forEach((k) => delete st[k]);
    if (Object.keys(st).length) candidateState[promo.candidateKey] = st; else delete candidateState[promo.candidateKey];
  }
  return true;
}
function removeLocalPromotion(fila) {
  if (!_removeLocalPromotion(fila)) return;
  saveLocalPromotions(); saveCandidateState();
  renderJobs(); renderCandidates(); updateSubtabCounts(); renderLocalPromotionsNote();
  showToast(`Promoción local ${fila} quitada. El hallazgo vuelve a Nuevos hallazgos.`);
}
function clearLocalPromotions() {
  const keys = Object.keys(localPromotions);
  if (!keys.length) { showToast('No hay promovidos locales para quitar.'); return; }
  keys.forEach(_removeLocalPromotion);
  saveLocalPromotions(); saveCandidateState();
  renderJobs(); renderCandidates(); updateSubtabCounts(); renderLocalPromotionsNote();
  showToast(`${keys.length} promoción(es) local(es) quitada(s). Los hallazgos vuelven a Nuevos hallazgos.`);
}
function exportPromotedApprovedJson() {
  const entries = Object.entries(localPromotions).filter(([, promo]) => promo?.job);
  if (!entries.length) { showToast('No hay promovidos locales para exportar.'); return; }
  const items = entries.map(([, promo]) => {
    const draftJob = { ...promo.job };
    delete draftJob.LocalPromotion;
    delete draftJob.id;
    delete draftJob['Nº fila'];
    delete draftJob.Origen;
    delete draftJob.PromovidoDesdeCandidato;
    return {
      approved: true,
      evidenceReviewed: true,
      source: 'ui-local-promotion',
      sourceCandidateUrl: promo.candidateUrl || draftJob['Link original'],
      promotedAt: promo.promotedAt,
      draftJob
    };
  });
  const payload = {
    generatedAt: new Date().toISOString(),
    note: 'Aprobados exportados desde la UI (Mover a Vacantes local). Revisar evidencia en fuente original y aplicar con: node scripts/apply-promotions.mjs --input <este-archivo> --apply. No auto-promueve ni publica nada por sí solo.',
    items
  };
  downloadText('empleo-tracker-promovidos-approved.json', JSON.stringify(payload, null, 2) + '\n', 'application/json;charset=utf-8');
  showToast(`${items.length} aprobado(s) exportado(s). Aplica con apply-promotions.mjs --input <archivo> --apply.`);
}
function hydrateLocalPromotions() {
  localPromotions = loadLocalPromotions();
  for (const [fila, promo] of Object.entries(localPromotions)) {
    if (!promo || !promo.job) { delete localPromotions[fila]; continue; }
    const linkKey = candidateUrlKey(promo.job);
    const published = linkKey ? jobs.find((j) => !j.LocalPromotion && candidateUrlKey(j) === linkKey) : null;
    if (published) {
      if (promo.candidateKey) candidateState[promo.candidateKey] = { ...(candidateState[promo.candidateKey] || {}), promoted: true, promotedTo: String(published['Nº fila']), promotedAt: promo.promotedAt || new Date().toISOString(), promotedExisting: true };
      delete localPromotions[fila];
      continue;
    }
    promo.job.LocalPromotion = true;
    promo.job['Nº fila'] = fila;
    if (!jobs.some((j) => j.LocalPromotion && String(j['Nº fila']) === String(fila))) jobs.push(promo.job);
  }
  saveLocalPromotions();
  saveCandidateState();
}

function renderSourceReport() {
  if (!$('source-report')) return;
  const rows = Array.isArray(sourceReport.sources) ? sourceReport.sources : [];
  const summary = sourceReport.summary || {};
  if ($('source-report-stats')) {
    $('source-report-stats').innerHTML = [
      ['Fuentes', summary.total ?? rows.length],
      ['Con candidatos', summary.withCandidates ?? rows.filter((source) => Number(source.candidates) > 0).length],
      ['Con error', summary.withErrors ?? rows.filter((source) => Number(source.errors) > 0).length],
      ['Bloqueos', summary.blocked ?? rows.filter((source) => Number(source.blocked) > 0).length],
      ['Requieren navegador', summary.rendering ?? rows.filter((source) => Number(source.rendering) > 0).length],
      ['Última ejecución', sourceReport.date || 'Sin datos']
    ].map(([label, value]) => `<div class="stat"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join('');
  }
  $('source-report').innerHTML = rows.length ? rows.map((source) => {
    const status = SOURCE_STATUS_LABELS[source.status] || source.status || UNKNOWN;
    const url = String(source.url || '');
    return `<article class="card"><h3>${esc(source.name)}</h3><p class="muted"><span class="type-badge source-${esc(source.status || 'unknown')}">${esc(status)}</span> · ${esc(source.scan || 'http')}</p><dl class="compact"><dt>Candidatos</dt><dd>${esc(source.candidates ?? 0)}</dd><dt>Chequeos</dt><dd>${esc(source.checks ?? 0)}</dd><dt>Errores</dt><dd>${esc(source.errors ?? 0)}</dd><dt>Bloqueos</dt><dd>${esc(source.blocked ?? 0)}</dd><dt>Renderizado</dt><dd>${esc(source.rendering ?? 0)}</dd><dt>Última ejecución</dt><dd>${esc(source.lastRun || sourceReport.date || UNKNOWN)}</dd></dl>${url.startsWith('http') ? `<p><a href="${esc(url)}" target="_blank" rel="noopener">Abrir fuente</a></p>` : ''}<p class="muted">Un error o bloqueo no prueba cierre ni expiración.</p></article>`;
  }).join('') : '<p class="empty">Sin reporte de fuentes. Ejecuta la búsqueda diaria o revisa el workflow; no se inventan resultados.</p>';
}

async function refreshCandidates() {
  const status = $('candidate-live-status');
  status.textContent = 'Actualizando la última lista programada...';
  try {
    const response = await fetch(`data/candidates.json?ts=${Date.now()}`, { cache: 'no-store' });
    if (!response.ok) throw new Error(`HTTP ${response.status}`);
    candidateData = await response.json();
    scheduledCandidates = candidateData.candidates || [];
    renderCandidates();
    status.textContent = `Lista actualizada: ${scheduledCandidates.length} candidatos programados. No son vacantes verificadas.`;
  } catch (error) {
    status.textContent = `No se pudo actualizar: ${error.message}. Bloqueo/error no es cierre ni expiración.`;
  }
}

function broadLiveSources(terms = []) {
  const matches = (candidate) => candidateMatchesRoleTerms(candidate, terms);
  return [
    { name: 'Remotive (ampliada)', url: 'https://remotive.com/api/remote-jobs?limit=100', parse: (json) => (json.jobs || []).filter((job) => candidateLocationMatches(job.candidate_required_location)).map(remotiveCandidate).filter(matches) },
    { name: 'Jobicy (ampliada)', url: 'https://jobicy.com/api/v2/remote-jobs?count=100&geo=latam', parse: (json) => (json.jobs || []).filter((job) => candidateLocationMatches(job.jobGeo)).map(jobicyCandidate).filter(matches) }
  ];
}

function liveSourcesForTerms(terms) {
  const apiTerms = terms.filter((term) => term.length >= 3).slice(0, 3);
  if (!apiTerms.length) return broadLiveSources();
  const sources = apiTerms.map((term) => ({
    name: `Remotive · ${term}`,
    url: `https://remotive.com/api/remote-jobs?limit=50&search=${encodeURIComponent(term)}`,
    parse: (json) => (json.jobs || []).filter((job) => candidateLocationMatches(job.candidate_required_location)).map(remotiveCandidate).filter((candidate) => candidateMatchesRoleTerms(candidate, [term]))
  }));
  let jobicyTag = '';
  for (const term of terms.slice(0, 6)) {
    const next = jobicyTag ? `${jobicyTag},${term}` : term;
    if (next.length > 140) break;
    jobicyTag = next;
  }
  if (!jobicyTag) jobicyTag = apiTerms[0].slice(0, 140);
  sources.push({
    name: `Jobicy · ${apiTerms.join(' / ')}`,
    url: `https://jobicy.com/api/v2/remote-jobs?count=100&geo=latam&tag=${encodeURIComponent(jobicyTag)}`,
    parse: (json) => (json.jobs || []).filter((job) => candidateLocationMatches(job.jobGeo)).map(jobicyCandidate).filter((candidate) => candidateMatchesRoleTerms(candidate, apiTerms))
  });
  return sources;
}

async function fetchLiveCandidates(sources) {
  const results = await Promise.allSettled(sources.map(async (source) => {
    const response = await fetch(source.url, { cache: 'no-store' });
    if (!response.ok) throw new Error(`${source.name}: HTTP ${response.status}`);
    return source.parse(await response.json());
  }));
  const found = [];
  const failures = [];
  results.forEach((result, index) => {
    if (result.status === 'fulfilled') found.push(...result.value);
    else failures.push(`${sources[index].name}: ${result.reason?.message || 'error'}`);
  });
  return { found, failures };
}

async function runLiveSearch() {
  const status = $('candidate-live-status');
  const terms = profileState.apply ? profileTerms() : [];
  const sources = liveSourcesForTerms(terms);
  status.textContent = terms.length
    ? `Buscando ahora con mi perfil (${Math.min(terms.length, 3)} palabra(s) clave priorizadas) en Remotive y Jobicy...`
    : 'Buscando ahora en Remotive y Jobicy...';
  let { found, failures } = await fetchLiveCandidates(sources);
  let broadened = false;
  if (!found.length && terms.length) {
    broadened = true;
    status.textContent = 'Sin resultados con las palabras priorizadas; ampliando la búsqueda y filtrando por mi perfil...';
    const broad = await fetchLiveCandidates(broadLiveSources(terms));
    found = broad.found;
    failures = [...failures, ...broad.failures];
  }
  liveCandidates = [...new Map(found.map((candidate) => [candidateKey(candidate), candidate])).values()];
  renderCandidates();
  updateProfileStatus();
  status.textContent = liveCandidates.length
    ? `Búsqueda manual${terms.length ? ' con mi perfil' : ''}${broadened ? ' (ampliada)' : ''}: ${liveCandidates.length} resultados en vivo (no guardados). Revisar el original; no son vacantes verificadas.`
    : `Búsqueda manual sin resultados nuevos${failures.length ? `; fuentes con error: ${failures.join('; ')}` : ''}. Prueba con una palabra más general o en inglés, revisa Nuevos o ejecuta la búsqueda completa. No es cierre ni expiración.`;
}

function fullSearchUrl() {
  const host = location.hostname;
  if (host.endsWith('.github.io')) {
    const owner = host.split('.')[0];
    const repo = location.pathname.split('/').filter(Boolean)[0] || '';
    if (owner && repo) return `https://github.com/${owner}/${repo}/actions/workflows/daily-scan.yml`;
  }
  return 'https://github.com/daos209/empleo-tracker-plus/actions/workflows/daily-scan.yml';
}

function renderCompanies() {
  if (!$('companies')) return;
  const query = norm($('company-search')?.value);
  const result = companies.filter((c) => !query || norm([c.Empresa, c.Rubro, c.Correo, c['Contacto RRHH'], c['Fuente URL'], c['Página empresa'], c['Página empleo'], c.Web, c['Ubicación/alcance'], c.Sector, c['Región'], c['Comuna/ciudad'], c['Roles TI probables'], c.Notas, c.Relación].join(' ')).includes(query));
  $('company-count').textContent = `${result.length} de ${companies.length} empresas.`;
  const pinSvg = '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M12 21s7-5.4 7-11a7 7 0 1 0-14 0c0 5.6 7 11 7 11Z"/><circle cx="12" cy="10" r="2.5"/></svg>';
  const valueText = (v) => (v === true ? 'Sí' : v === false ? 'No' : v);
  const matchClass = (v) => `badge match-${norm(v).replace(/\s+/g, '-') || 'no-evaluado'}`;
  $('companies').innerHTML = result.map((c) => {
    const num = safe(c['Nº empresa'] ?? c['N\u00BA empresa'], '');
    const rubro = safe(c.Rubro || c.Sector, UNKNOWN);
    const ubic = safe(c['Ubicación/alcance'] || c['Región'] || c['Regi\u00F3n'], UNKNOWN);
    const comuna = isKnown(c['Comuna/ciudad']) ? String(c['Comuna/ciudad']).trim() : '';
    const web = safe(c.Web || c['Página empresa'], '');
    const fuente = safe(c['Fuente URL'], '');
    const match = safe(c['Match con perfil'], 'No evaluado');
    const chip = (label) => {
      if (!isKnown(c[label])) return '';
      return `<span class="badge badge-neutral">${esc(label)}: ${esc(valueText(c[label]))}</span>`;
    };
    const inclusion = safe(c['Ley inclusión'], UNKNOWN);
    const inclusionCls = inclusion === 'Sí' ? 'badge badge-good' : 'badge badge-neutral';
    const facts = ['Relación', 'Tamaño', 'Empleador legal', 'Marca', 'Licencia/movilidad', 'Próximo paso']
      .filter((name) => isKnown(c[name]))
      .map((name) => `<dt>${esc(name)}</dt><dd>${esc(valueText(c[name]))}</dd>`)
      .join('');
    const links = `${web.startsWith('http') ? `<a href="${esc(web)}" target="_blank" rel="noopener">Sitio web</a>` : ''}${fuente.startsWith('http') ? `<a href="${esc(fuente)}" target="_blank" rel="noopener">Fuente</a>` : ''}`;
    const more = `${facts ? `<dl class="compact company-facts">${facts}</dl>` : ''}${isKnown(c.Notas) ? `<p class="company-notes">${esc(c.Notas)}</p>` : ''}`;
    return `<article class="card company-card">
      <div class="company-top">
        ${num !== '' ? `<span class="company-num">#${esc(num)}</span>` : ''}
        <span class="company-rubro">${esc(rubro)}</span>
      </div>
      <h3 class="company-name">${esc(c.Empresa)}</h3>
      <p class="company-loc">${pinSvg}<span>${esc(ubic)}${comuna ? ` · ${esc(comuna)}` : ''}</span></p>
      <div class="company-chips">
        <span class="${matchClass(match)}">Match: ${esc(match)}</span>
        <span class="${inclusionCls}">Ley inclusión: ${esc(inclusion)}</span>
        ${chip('Modalidad')}${chip('Publica vacantes')}${chip('Postulación espontánea')}
      </div>
      ${more ? `<details class="company-more"><summary>Ver detalles y notas</summary>${more}</details>` : ''}
      ${links ? `<div class="company-links">${links}</div>` : ''}
    </article>`;
  }).join('') || '<p class="empty">Sin resultados. No inventar empresa ni contacto.</p>';
}

function renderContacts() {
  if (!$('contacts')) return;
  const result = filteredContacts();
  const allEmail = contacts.filter((c) => contactEmails(c).length);
  const channelCount = contacts.filter((c) => safe(c.TipoContacto, 'Empresa') === 'Canal inclusivo').length;
  const selectedCount = document.querySelectorAll('[data-contact-select]:checked').length;
  $('contact-stats').innerHTML = [['Contactos / canales', contacts.length], ['Canales inclusivos', channelCount], ['Empresas', contacts.length - channelCount], ['Con correo verificado / listado', allEmail.length], ['Sin correo verificado', contacts.length - allEmail.length], ['Seleccionadas', selectedCount]].map(([label, value]) => `<div class="stat"><strong>${value}</strong><span>${esc(label)}</span></div>`).join('');
  $('contacts').innerHTML = result.map((c, index) => {
    const emails = contactEmails(c);
    const id = `contact-${String(c.Nº_empresa || index).replace(/[^\w-]/g, '-')}-${index}`;
    const type = safe(c.TipoContacto, 'Empresa');
    const details = [
      isKnown(c.Ofrece) ? `<p><strong>Ofrece:</strong> ${esc(c.Ofrece)}</p>` : '',
      isKnown(c.Requisitos) ? `<p><strong>Requisitos:</strong> ${esc(c.Requisitos)}</p>` : '',
      isKnown(c.UsoCorreo) ? `<p><strong>Uso del correo:</strong> ${esc(c.UsoCorreo)}</p>` : ''
    ].join('');
    return `<article class="card contact-card"><label class="check contact-select"><input type="checkbox" data-contact-select value="${esc(c.Nº_empresa || index)}"> Seleccionar</label><h3>${esc(contactName(c))}</h3><p class="muted"><span class="type-badge">${esc(type)}</span> ${esc(safe(c.Sector))} · ${esc(safe(c.Región))}</p><p><strong>Correo:</strong> ${emails.length ? emails.map((email) => `<a href="mailto:${esc(email)}">${esc(email)}</a>`).join(', ') : `<span class="unknown">${esc(safe(c.Correo, UNKNOWN))}</span>`}</p>${isKnown(c.ContactoRRHH) ? `<p><strong>Contacto RRHH:</strong> ${esc(c.ContactoRRHH)}</p>` : ''}${isKnown(c.WhatsApp) ? `<p><strong>WhatsApp listado:</strong> ${esc(c.WhatsApp)}</p>` : ''}${details}<p><strong>Fuente:</strong> ${sourceOf(c).startsWith('http') ? `<a href="${esc(sourceOf(c))}" target="_blank" rel="noopener">Verificar</a>` : esc(sourceOf(c))}</p>${isKnown(c.Nota) ? `<p class="muted">${esc(c.Nota)}</p>` : ''}<div class="actions-row">${emails.length ? `<button type="button" class="button secondary" data-copy-email="${esc(emails[0])}">Copiar correo</button><button type="button" class="button" data-mailto-one="1">Crear borrador para este contacto</button>` : '<span class="muted">Sin correo para borrador.</span>'}</div><input type="hidden" data-contact-key="${esc(id)}"></article>`;
  }).join('') || '<p class="empty">Sin resultados. No inventar contacto.</p>';
  document.querySelectorAll('[data-contact-select]').forEach((checkbox) => checkbox.addEventListener('change', renderContactStatsOnly));
  document.querySelectorAll('[data-copy-email]').forEach((btn) => btn.addEventListener('click', async () => {
    const email = btn.getAttribute('data-copy-email') || '';
    try { await navigator.clipboard.writeText(email); btn.textContent = 'Correo copiado'; setTimeout(() => { btn.textContent = 'Copiar correo'; }, 1500); }
    catch { window.prompt('Copia el correo:', email); }
  }));
  document.querySelectorAll('[data-mailto-one]').forEach((btn) => btn.addEventListener('click', () => {
    const card = btn.closest('.contact-card');
    const checkbox = card?.querySelector('[data-contact-select]');
    document.querySelectorAll('[data-contact-select]').forEach((x) => { x.checked = false; });
    if (checkbox) checkbox.checked = true;
    renderContactStatsOnly();
    renderMailtoDrafts();
    const link = document.querySelector('#draft-output a.button[href^="mailto:"]');
    if (link) {
      link.click();
      showToast('Se abrió el borrador en tu cliente de correo (si tienes uno configurado).');
    } else {
      showToast('No se pudo preparar el mailto. Revisa que el contacto tenga correo.');
    }
    document.getElementById('draft-output')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
  }));
  $('make-eml').disabled = !$('reviewed')?.checked;
}

function renderContactStatsOnly() {
  $('make-eml').disabled = !$('reviewed')?.checked;
  const selectedStat = [...document.querySelectorAll('#contact-stats .stat')].find((stat) => stat.querySelector('span')?.textContent === 'Seleccionadas');
  if (selectedStat) selectedStat.querySelector('strong').textContent = String(document.querySelectorAll('[data-contact-select]:checked').length);
}

function selectedContacts() {
  const checked = [...document.querySelectorAll('[data-contact-select]:checked')];
  if (checked.length) {
    const selectedIds = new Set(checked.map((x) => x.value));
    // Values are generated per render; matching by order within the currently rendered filtered list.
    const rendered = filteredContacts();
    return rendered.filter((_, index) => checked.some((checkbox) => checkbox.closest('.contact-card') === document.querySelectorAll('.contact-card')[index]));
  }
  return [];
}

function selectedContactsFromDOM() {
  return [...document.querySelectorAll('.contact-card')].filter((card) => card.querySelector('[data-contact-select]:checked')).map((card) => {
    const title = card.querySelector('h3')?.textContent || '';
    return contacts.find((c) => contactName(c) === title) || contacts.find((c) => String(c.Nº_empresa || '') === (card.querySelector('[data-contact-select]')?.value || '')) || { Empresa: title };
  });
}

function currentRecipients() {
  return selectedContactsFromDOM().filter((c) => contactEmails(c).length);
}

function makeMailto(contact, subject, message) {
  const email = contactEmails(contact)[0];
  if (!email) return '';
  return `mailto:${email}?subject=${encodeURIComponent(subject)}&body=${encodeURIComponent(message)}`;
}

function renderMailtoDrafts() {
  const subject = $('subject').value;
  const message = $('message').value;
  const recipients = currentRecipients();
  $('draft-output').innerHTML = recipients.length ? recipients.map((c) => `<article class="card"><h3>${esc(contactName(c))}</h3><p><code>${esc(contactEmails(c)[0])}</code></p><a class="button" href="${esc(makeMailto(c, subject, message))}">Abrir borrador mailto</a></article>`).join('') : '<p class="empty">Selecciona empresas con correo verificado/listado. Nada se envía.</p>';
}

function base64(text) {
  const bytes = new TextEncoder().encode(text);
  let binary = '';
  for (const byte of bytes) binary += String.fromCharCode(byte);
  return btoa(binary);
}

function base64Wrap(text) { return (text.match(/.{1,76}/g) || []).join('\r\n'); }
function mimeSubject(text) { return `=?UTF-8?B?${base64(text)}?=`; }
function safeFileName(text) { return String(text || 'empresa').normalize('NFD').replace(/[\u0300-\u036f]/g, '').replace(/[^\w.-]+/g, '-').replace(/-+/g, '-').slice(0, 70); }
function downloadBlob(name, blob) { const url = URL.createObjectURL(blob); const a = document.createElement('a'); a.href = url; a.download = name; a.click(); setTimeout(() => URL.revokeObjectURL(url), 1000); }
function downloadText(name, text, type = 'text/plain;charset=utf-8') { downloadBlob(name, new Blob([text], { type })); }

async function fileBase64(file) {
  if (!file) return '';
  const bytes = new Uint8Array(await file.arrayBuffer());
  let binary = '';
  const chunk = 0x8000;
  for (let i = 0; i < bytes.length; i += chunk) binary += String.fromCharCode(...bytes.slice(i, i + chunk));
  return btoa(binary);
}

async function makeEml(contact, subject, message, attachment) {
  const to = contactEmails(contact)[0];
  const boundary = `EMPLEO-${Date.now()}-${Math.random().toString(16).slice(2)}`;
  const attachmentName = attachment?.name || '';
  const attachmentType = attachment?.type || 'application/octet-stream';
  const attachmentContent = attachment ? await fileBase64(attachment) : '';
  const parts = [
    `To: ${to}`,
    `Subject: ${mimeSubject(subject)}`,
    'MIME-Version: 1.0',
    `Content-Type: multipart/mixed; boundary="${boundary}"`,
    '', `--${boundary}`,
    'Content-Type: text/plain; charset="UTF-8"',
    'Content-Transfer-Encoding: base64', '', base64Wrap(base64(message))
  ];
  if (attachment) {
    parts.push(`--${boundary}`, `Content-Type: ${attachmentType}; name="${safeFileName(attachmentName)}"`, 'Content-Transfer-Encoding: base64', `Content-Disposition: attachment; filename="${safeFileName(attachmentName)}"`, `X-Unsent: 1`, '', base64Wrap(attachmentContent));
  }
  parts.push(`--${boundary}--`, '');
  return `X-Unsent: 1\r\n${parts.join('\r\n')}`;
}

async function renderEmlDrafts() {
  const recipients = currentRecipients();
  const subject = $('subject').value;
  const message = $('message').value;
  const attachment = $('attachment').files?.[0] || null;
  $('draft-output').innerHTML = recipients.length ? '<p>Generando borradores locales…</p>' : '<p class="empty">Selecciona empresas con correo. Nada se envía.</p>';
  if (!recipients.length) return;
  const cards = [];
  for (const contact of recipients) {
    const eml = await makeEml(contact, subject, message, attachment);
    const blob = new Blob([eml], { type: 'message/rfc822' });
    const url = URL.createObjectURL(blob);
    const name = `${safeFileName(contactName(contact))}.eml`;
    cards.push(`<article class="card"><h3>${esc(contactName(contact))}</h3><p><code>${esc(contactEmails(contact)[0])}</code></p><a class="button" href="${url}" download="${esc(name)}">Descargar EML</a><p class="muted">Revisar antes de enviar. No se adjuntó nada automáticamente al destinatario; el adjunto se incluye en el borrador EML local si lo elegiste.</p></article>`);
  }
  $('draft-output').innerHTML = `<p class="muted">${cards.length} borradores locales. No enviados. No contacto automático.</p>${cards.join('')}`;
}

function csvCell(value) { const text = String(value ?? '').replace(/\r?\n/g, ' '); return `"${text.replace(/"/g, '""')}"`; }
function csv(headers, rows) { return [headers, ...rows].map((row) => row.map(csvCell).join(',')).join('\r\n'); }

function exportJobsCsv() {
  const fields = ['Nº fila','Cargo','Empresa','Nº empresa','Estado','Cerrada','Modalidad','Ubicación','Turnos','Horas','Rotación','Seniority','Tipo','Salario','Renta','Fecha publicación','Fecha expira','Última revisión','Fuente','Fuente URL','Link original','ID oferta','Postulantes','Requisitos','Keywords','CV versión','Próximo paso','Notas','Ajustes razonables','Ley inclusión','Licencia requerida','Match con perfil','Ranking','Familia de cargo','Porcentaje ingreso','Salud','Seguridad','Traslado','Alojamiento','Viajes','Empleador legal','Marca'];
  const rows = filteredJobs().map((job) => fields.map((field) => job[field] ?? UNKNOWN));
  downloadText('empleo-tracker-vacantes.csv', '\ufeff' + csv(fields, rows), 'text/csv;charset=utf-8');
}

function exportContactsCsv(recipientsOnly = false) {
  const data = recipientsOnly ? currentRecipients() : contacts;
  const headers = ['Nº_empresa','Empresa','TipoContacto','Sector','Región','Correo','ContactoRRHH','WhatsApp','FuenteURL','Ofrece','Requisitos','UsoCorreo','Match','LeyInclusion','ContactoEnviado','UltimaRevision','Nota'];
  const rows = data.map((c) => [c.Nº_empresa, contactName(c), safe(c.TipoContacto, 'Empresa'), c.Sector, c.Región, contactEmails(c).join('; ') || safe(c.Correo), c.ContactoRRHH, c.WhatsApp, sourceOf(c), c.Ofrece, c.Requisitos, c.UsoCorreo, c.Match, c.LeyInclusion, c.ContactoEnviado === true ? 'sí' : 'no', c.UltimaRevision, c.Nota].map((v) => v ?? UNKNOWN));
  downloadText(recipientsOnly ? 'empleo-tracker-borradores.csv' : 'empleo-tracker-contactos.csv', '\ufeff' + csv(headers, rows), 'text/csv;charset=utf-8');
}

function renderCsvDrafts() { exportContactsCsv(true); }

function setPreset(name) {
  const form = $('filters');
  form.reset();
  const set = (id, value) => { const el = $(id); if (el) el.value = value; };
  if (name === 'all') {}
  if (name === 'open') { set('estado', 'Abierta'); }
  if (name === 'alto') set('match', 'Alto');
  if (name === 'ab') { set('ranking', 'A'); }
  if (name === 'remoto') set('modalidad', 'Remoto');
  if (name === 'contrato') set('contrato', 'sin-honorarios');
  if (name === 'prioridad') { set('contrato', 'sin-honorarios'); set('estado', 'Abierta'); set('sort', 'porcentaje-desc'); }
    if (name === 'ohiggins') { set('ubicacion', "O'Higgins"); }
  if (name === 'ti') set('familia', 'TI');
  if (name === 'adyacente') set('familia', 'Adyacente');
  if (name === 'no-ti') set('familia', 'No TI');
  if (name === 'inclusion') set('inclusion', 'Sí');
  if (name === 'inclusion-unverified') set('inclusion', 'No verificado');
  if (name === 'cerrada') set('estado', 'Cerrada');
  if (name === 'expirada') set('estado', 'Expirada');
  if (name === 'postular') { set('estado', 'Abierta'); set('sort', 'porcentaje-desc'); }
  if (name === 'revisar') { set('review-state', 'stale'); set('sort', 'fecha-desc'); }
  if (name === 'mencion-si-ley-noverificada') { set('mencion-inclusion', 'Sí'); set('inclusion', 'No verificado'); }
  saveFilterState('Filtro rápido aplicado.');
  renderJobs();
}

function showToast(message) { const toast = $('toast'); toast.textContent = message; toast.hidden = false; setTimeout(() => { toast.hidden = true; }, 2500); }
const JOB_HISTORY_KEY='empleo-tracker-job-history-v1';
function loadJobHistory(){ try { return JSON.parse(localStorage.getItem(JOB_HISTORY_KEY)||'{}')||{}; } catch { return {}; } }
let jobHistory=loadJobHistory();
function saveJobHistory(){ try { localStorage.setItem(JOB_HISTORY_KEY, JSON.stringify(jobHistory)); } catch {} }
function pushJobHistory(id, event, detail=''){ const k=String(id); if(!jobHistory[k]) jobHistory[k]=[]; jobHistory[k].unshift({at:new Date().toISOString().slice(0,19).replace('T',' '), event, detail}); jobHistory[k]=jobHistory[k].slice(0,30); saveJobHistory(); }
function jobHistoryRows(id){ return (jobHistory[String(id)]||[]); }
const SEGUIMIENTO_KEY='empleo-tracker-seguimiento-v1';
function loadSeguimiento(){ try { return JSON.parse(localStorage.getItem(SEGUIMIENTO_KEY)||'{}')||{}; } catch { return {}; } }
let seguimientoState=loadSeguimiento();
function saveSeguimiento(){ try { localStorage.setItem(SEGUIMIENTO_KEY, JSON.stringify(seguimientoState)); } catch {} }
function seguimientoFor(job){ const id=String(job['Nº fila']); const st=seguimientoState[id]||{}; return { next: st.next ?? (job['Próximo paso']||''), reminder: st.reminder ?? '' }; }
function setSeguimiento(id, patch){ const before=seguimientoFor({['Nº fila']:id}); seguimientoState[String(id)]={...(seguimientoState[String(id)]||{}), ...patch}; saveSeguimiento(); const after=seguimientoFor({['Nº fila']:id}); if(before.next!==after.next) pushJobHistory(id,'Próximo paso',after.next||'(vacío)'); if(before.reminder!==after.reminder) pushJobHistory(id,'Recordatorio',after.reminder||'(vacío)'); renderSeguimiento(); }
function seguimientoRows(){ return jobs.filter(j => j.Postulada || j['En proceso'] || /Postulada|En proceso/i.test(String(j.Estado||''))); }
function renderSeguimiento(){
  if(!$('seguimiento-list')) return;
  const rows=seguimientoRows();
  $('seguimiento-stats').innerHTML=[['En seguimiento',rows.length],['Postuladas',rows.filter(j=>j.Postulada||/Postulada/i.test(String(j.Estado||''))).length],['En proceso',rows.filter(j=>j['En proceso']||/En proceso/i.test(String(j.Estado||''))).length]].map(([label,value])=>'<div class="stat"><strong>'+esc(value)+'</strong><span>'+esc(label)+'</span></div>').join('');
  $('seguimiento-list').innerHTML = rows.map(j=>{ const id=j['Nº fila']; const sg=seguimientoFor(j); const link=String(j['Link original']||''); return '<tr><td class="num">'+esc(id)+'</td><td><strong>'+esc(j.Cargo)+'</strong></td><td>'+esc(j.Empresa)+'</td><td>'+esc(j.Postulada?'Postulada':(j.Estado||''))+'</td><td>'+esc(j['Postulada el']||'')+'</td><td><input data-seg-next="'+esc(id)+'" value="'+esc(sg.next)+'" placeholder="Próximo paso"></td><td><input data-seg-rem="'+esc(id)+'" value="'+esc(sg.reminder)+'" placeholder="YYYY-MM-DD"></td><td class="act">'+(link.startsWith('http')?'<a href="'+esc(link)+'" target="_blank" rel="noopener">Abrir</a>':'')+'</td></tr>'; }).join('') || '<tr><td colspan="8" class="empty">Sin postulaciones/en proceso registradas.</td></tr>';
}
function exportSeguimientoCsv(){
  const rows=seguimientoRows().map(j=>{ const sg=seguimientoFor(j); return [j['Nº fila'],j.Cargo,j.Empresa,(j.Postulada?'Postulada':j.Estado||''),j['Postulada el']||'',sg.next,sg.reminder,j['Link original']||'']; });
  downloadText('empleo-tracker-seguimiento.csv', '\ufeff' + csv(['Nº','Cargo','Empresa','Estado','Postulada el','Próximo paso','Recordatorio','Link'], rows), 'text/csv;charset=utf-8');
  showToast('Seguimiento exportado (local/manual).');
}
function render() { renderJobs(); renderCandidates(); renderCompanies(); renderContacts(); renderSourceReport(); renderSeguimiento(); }

function renderReadiness() {
  const status = window.EMPLEO_STATUS;
  if (!status) return;
  const percentage = Math.max(0, Math.min(100, Number(status.percentage) || 0));
  const label = status.label || (status.ready ? 'Listo para uso' : 'En progreso');
  const bar = $('readiness-bar');
  if ($('readiness-label')) $('readiness-label').textContent = label;
  if ($('readiness-percent')) $('readiness-percent').textContent = `${percentage} %`;
  if (bar) { bar.value = percentage; bar.textContent = `${percentage} %`; }
  if ($('readiness-detail')) $('readiness-detail').textContent = `${status.version || ''} · ${status.p0 || ''} P0 · ${status.tests || ''} tests`;
  if ($('readiness-next')) {
    if (status.next) $('readiness-next').textContent = `${status.next.version || ''} ${String(status.next.label || 'planificada').toLowerCase()} · ${Number(status.next.percentage) || 0} %`;
    else if (status.previous) $('readiness-next').textContent = `${status.previous.version || ''} anterior · ${Number(status.previous.percentage) || 0} %`;
  }
}

function markActiveTab(tab) {
  for (const item of document.querySelectorAll('.tab')) {
    const active = item === tab;
    item.classList.toggle('active', active);
    if (active) item.setAttribute('aria-current', 'page');
    else item.removeAttribute('aria-current');
  }
}

function switchSubtab(name) {
  document.querySelectorAll('.subtab').forEach((btn) => {
    const on = btn.dataset.subtab === name;
    btn.classList.toggle('active', on);
    btn.setAttribute('aria-selected', on ? 'true' : 'false');
    btn.tabIndex = on ? 0 : -1;
  });
  document.querySelectorAll('.subpanel').forEach((p) => {
    const on = p.id === `subtab-${name}`;
    p.classList.toggle('active', on);
    p.hidden = !on;
  });
  if (name === 'nuevos') renderCandidates();
  else if (name === 'verificadas') renderJobs();
}

function switchTab(name) {
  let panelName = name;
  let subtab = null;
  if (name === 'nuevos') { panelName = 'vacantes'; subtab = 'nuevos'; }
  if (name === 'vacantes') { subtab = subtab || 'verificadas'; }
  const tab = document.querySelector(`.tab[data-tab="${panelName}"]`);
  if (!tab) return;
  markActiveTab(tab);
  document.querySelectorAll('.panel').forEach((panel) => panel.classList.toggle('active', panel.id === panelName));
  try { if (location.hash !== `#${name}`) history.replaceState(null, '', `#${name}`); } catch {}
  const panel = document.getElementById(panelName);
  if (panel) panel.scrollIntoView({ block: 'start' });
  if (subtab) switchSubtab(subtab);
  if (panelName === 'contactos') renderContacts();
  if (panelName === 'empresas' && document.getElementById('empresas')) renderCompanies();
  if (name === 'nuevos') renderCandidates();
  if (panelName === 'diario') renderSourceReport();
  if (panelName === 'seguimiento') renderSeguimiento();
  if (panelName === 'perfil') updateProfileStatus();
}

// Tabs
for (const tab of document.querySelectorAll('.tab')) {
  tab.addEventListener('click', () => switchTab(tab.dataset.tab));
}

for (const btn of document.querySelectorAll('.subtab')) {
  btn.addEventListener('click', () => {
    const name = btn.dataset.subtab;
    switchSubtab(name);
    try { history.replaceState(null, '', name === 'nuevos' ? '#nuevos' : '#vacantes'); } catch {}
  });
}
markActiveTab(document.querySelector('.tab.active'));

 // Initial render based on active subtab
 const activeSubtab = document.querySelector('.subtab.active');
 if (activeSubtab) {
   const subtabName = activeSubtab.dataset.subtab;
   if (subtabName === 'nuevos') renderCandidates();
   else renderJobs();
 }

 const tabsNav = document.querySelector('nav[aria-label="Secciones"]');
tabsNav?.addEventListener('keydown', (event) => {
  if (!['ArrowLeft', 'ArrowRight', 'Home', 'End'].includes(event.key)) return;
  const tabs = [...tabsNav.querySelectorAll('.tab')];
  const index = tabs.indexOf(document.activeElement);
  if (index < 0) return;
  let next = index;
  if (event.key === 'ArrowLeft') next = (index - 1 + tabs.length) % tabs.length;
  if (event.key === 'ArrowRight') next = (index + 1) % tabs.length;
  if (event.key === 'Home') next = 0;
  if (event.key === 'End') next = tabs.length - 1;
  event.preventDefault();
  tabs[next].focus();
  tabs[next].click();
});

// P1 UI toggles
const advBtn = $('toggle-advanced-filters');
const ADV_FILTER_IDS = ['familia','area','modalidad','contrato','scope-ubicacion','inclusion','mencion-inclusion','norma-ley','condition','review-state','sort'];
const ADV_DEFAULTS = { 'scope-ubicacion':'global', sort:'porcentaje-desc' };
function activeAdvancedFilters() {
  return ADV_FILTER_IDS.filter(id => {
    const el = $(id); if (!el) return false;
    const v = (el.value || '').trim();
    const def = ADV_DEFAULTS[id] ?? '';
    return v !== def;
  }).map(id => {
    const el = $(id);
    const label = el?.closest('label')?.childNodes?.[0]?.textContent?.trim().replace(/\s+/g,' ') || id;
    const text = el?.options?.[el.selectedIndex]?.text || el?.value || '';
    return { id, label, text };
  });
}
function renderActiveFilters() {
  const box = $('active-filters');
  const countEl = $('filters-summary-count');
  const items = activeAdvancedFilters();
  const n = items.length;
  if (countEl) countEl.textContent = n ? `(${n} filtro${n===1?'':'s'} avanzado${n===1?'':'s'} activo${n===1?'':'s'})` : '';
  if (advBtn) {
    const open = advBtn.getAttribute('aria-expanded') === 'true';
    advBtn.textContent = open ? `Ocultar filtros${n?` (${n})`:''}` : `Más filtros${n?` (${n})`:''}`;
  }
  if (!box) return;
  box.innerHTML = '';
  if (!n) { box.hidden = true; return; }
  box.hidden = false;
  for (const it of items) {
    const chip = document.createElement('button');
    chip.type = 'button';
    chip.className = 'filter-chip';
    chip.dataset.clearFilter = it.id;
    chip.title = `Quitar filtro: ${it.label}`;
    chip.textContent = `${it.label}: ${it.text} ×`;
    box.appendChild(chip);
  }
}
const setAdv = (show) => {
  document.querySelectorAll('[data-advanced="1"]').forEach(el => { el.hidden = !show; });
  if (advBtn) advBtn.setAttribute('aria-expanded', show ? 'true' : 'false');
  renderActiveFilters();
};
setAdv(false);
if (advBtn) advBtn.addEventListener('click', () => setAdv(advBtn.getAttribute('aria-expanded') !== 'true'));
document.addEventListener('click', (e) => {
  const chip = e.target.closest('[data-clear-filter]');
  if (!chip) return;
  const id = chip.dataset.clearFilter;
  const el = $(id);
  if (!el) return;
  el.value = ADV_DEFAULTS[id] ?? '';
  renderActiveFilters();
  saveFilterState('Filtro quitado.');
  renderJobs();
});
// (presets avanzados movidos a filtros avanzados)
$('export-jobs-top')?.addEventListener('click', () => $('export-jobs')?.click());
$('save-filters-top')?.addEventListener('click', () => saveFilterState('Filtros guardados.'));
$('clear-filters-top')?.addEventListener('click', () => { $('filters')?.reset(); render(); saveFilterState('Filtros limpiados.'); });

// Filters
const filters = $('filters');
filters.addEventListener('input', () => { renderJobs(); renderActiveFilters(); });
filters.addEventListener('change', () => { saveFilterState(); renderJobs(); renderActiveFilters(); });
filters.addEventListener('reset', () => { clearFilterState('Filtros limpiados.'); setTimeout(() => { renderJobs(); renderActiveFilters(); }, 0); });
for (const button of document.querySelectorAll('[data-preset]')) button.addEventListener('click', () => { setPreset(button.dataset.preset); setTimeout(renderActiveFilters, 0); });
for (const button of document.querySelectorAll('[data-action="go-seguimiento"]')) button.addEventListener('click', () => { const tab = document.querySelector('[data-tab="seguimiento"]'); tab?.click(); });
$('save-filters').addEventListener('click', () => { saveFilterState('Filtros guardados.'); showToast('Filtros guardados en este navegador.'); });
$('export-jobs').addEventListener('click', exportJobsCsv);
$('close-dialog').addEventListener('click', () => $('dialog').close());
$('dialog').addEventListener('click', (event) => { if (event.target === $('dialog')) $('dialog').close(); });
document.addEventListener('click', (event) => { const detail = event.target.closest('[data-detail]'); if (detail) renderDetail(detail.dataset.detail); });
  $('candidate-search').addEventListener('input', () => {
    const g = $('global-search'); if (g && document.activeElement === $('candidate-search')) g.value = $('candidate-search').value;
    renderCandidates();
  });

  function applyGlobalSearch() {
    const g = $('global-search');
    const q = String(g?.value || '').trim();
    if ($('search')) $('search').value = q;
    if ($('candidate-search')) $('candidate-search').value = q;
    render();
    renderCandidates();
    const jobsCount = document.querySelectorAll('#jobs-body tr').length;
    const candCount = document.querySelectorAll('#candidate-list tr').length;
    const jobsEmpty = $('empty') && !$('empty').hidden ? 0 : jobsCount;
    const candEmpty = document.querySelector('#candidate-list .empty') ? 0 : candCount;
    const vBtn = document.querySelector('.subtab[data-subtab="verificadas"]');
    const nBtn = document.querySelector('.subtab[data-subtab="nuevos"]');
    if (vBtn) vBtn.textContent = `Verificadas (${jobsEmpty})`;
    if (nBtn) nBtn.textContent = `Nuevos hallazgos (${candEmpty})`;
  }
  $('global-search')?.addEventListener('input', applyGlobalSearch);
  $('global-search-apply')?.addEventListener('click', applyGlobalSearch);
  $('global-category')?.addEventListener('change', () => {
    const cat = $('global-category');
    const g = $('global-search');
    if (!cat || !g) return;
    if (cat.value === '__other__') { g.focus(); return; }
    g.value = cat.value;
    applyGlobalSearch();
  });
  $('global-search-clear')?.addEventListener('click', () => {
    $('filters')?.reset();
    if ($('global-search')) $('global-search').value = '';
    if ($('global-category')) $('global-category').value = '';
    if ($('search')) $('search').value = '';
    if ($('candidate-search')) $('candidate-search').value = '';
    render();
    renderCandidates();
    updateSubtabCounts();
  });
  $('search')?.addEventListener('input', () => {
    const v = $('search')?.value || '';
    const g = $('global-search');
    if (g && document.activeElement === $('search')) g.value = v;
    if ($('candidate-search') && document.activeElement === $('search')) $('candidate-search').value = v;
    renderCandidates();
    updateSubtabCounts();
  });
$('candidate-only-new').addEventListener('change', renderCandidates);
  $('candidate-list')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-cand-action]');
    if (!btn) return;
    const action = btn.getAttribute('data-cand-action');
    const url = btn.getAttribute('data-cand-url') || '';
    if (!url) return;
    if (action === 'promote') { promoteCandidateToJob(url); return; }
    if (action === 'seen') markCandidate(url, { seen: !candidateState[url]?.seen });
    if (action === 'discard') markCandidate(url, { discarded: !candidateState[url]?.discarded });
    if (action === 'review') markCandidate(url, { review: !candidateState[url]?.review });
  });
  $('export-promoted-approved')?.addEventListener('click', exportPromotedApprovedJson);
  $('clear-local-promotions')?.addEventListener('click', clearLocalPromotions);
  $('jobs-body')?.addEventListener('click', (e) => {
    const btn = e.target.closest('[data-unpromote-job]');
    if (!btn) return;
    removeLocalPromotion(btn.getAttribute('data-unpromote-job'));
  });
  const onCandUi = () => { saveCandidateUi(); renderCandidates(); };
  $('candidate-only-new')?.removeEventListener?.('change', renderCandidates);
  $('candidate-only-new')?.addEventListener('change', onCandUi);
  $('candidate-hide-seen')?.addEventListener('change', onCandUi);
  $('candidate-only-review')?.addEventListener('change', onCandUi);
  $('candidate-dedupe-url')?.addEventListener('change', onCandUi);
  $('candidate-clear-local')?.addEventListener('click', () => { candidateState={}; saveCandidateState(); showToast('Estado local de candidatos limpiado (vistos).'); renderCandidates(); });
$('refresh-candidates').addEventListener('click', refreshCandidates);
$('export-candidates').addEventListener('click', exportCandidatesCsv);
  $('export-candidate-queue')?.addEventListener('click', exportCandidateQueueCsv);
  $('export-seguimiento')?.addEventListener('click', exportSeguimientoCsv);
  $('seguimiento-list')?.addEventListener('input', (e)=>{ const n=e.target.closest('[data-seg-next]'); const r=e.target.closest('[data-seg-rem]'); if(n) setSeguimiento(n.getAttribute('data-seg-next'), {next:n.value}); if(r) setSeguimiento(r.getAttribute('data-seg-rem'), {reminder:r.value}); });
$('run-live-search').addEventListener('click', runLiveSearch);
$('edit-profile').addEventListener('click', () => switchTab('perfil'));
$('run-full-search').href = fullSearchUrl();

$('profile-save').addEventListener('click', () => {
  saveProfile();
  renderCandidates();
  updateProfileStatus('Perfil guardado.');
  switchTab('nuevos');
});
$('profile-live').addEventListener('click', () => {
  if ($('profile-apply')) $('profile-apply').checked = true;
  saveProfile();
  renderCandidates();
  updateProfileStatus('Buscando en vivo con mi perfil...');
  switchTab('nuevos');
  runLiveSearch();
});
$('profile-clear').addEventListener('click', () => {
  profileState = { career: '', keywords: '', location: '', modality: '', apply: true };
  liveCandidates = [];
  try { localStorage.removeItem(PROFILE_STORAGE_KEY); } catch {}
  applyProfileToForm();
  renderCandidates();
  updateProfileStatus('Búsqueda borrada de este navegador.');
});
$('profile-see-jobs').addEventListener('click', () => {
  saveProfile();
  const term = profileTerms()[0] || '';
  $('filters').reset();
  if (term) {
    $('search').value = term;
    if ($('global-search')) $('global-search').value = term;
    if ($('candidate-search')) $('candidate-search').value = term;
  }
  renderJobs();
  renderCandidates();
  switchTab('vacantes');
  updateProfileStatus(term ? `Buscando "${term}" en vacantes verificadas y nuevos hallazgos.` : 'Define una carrera o cargo para buscar en vacantes verificadas.');
  showToast(term ? `Buscando "${term}" en ambos listados. Los candidatos siguen siendo sin verificar.` : 'Define una carrera o cargo primero.');
});
$('profile-apply').addEventListener('change', () => {
  saveProfile();
  renderCandidates();
  updateProfileStatus($('profile-apply').checked ? 'Filtro aplicado a Nuevos.' : 'Filtro desactivado; se muestran todos los candidatos.');
});
for (const id of ['profile-location', 'profile-modality']) {
  $(id).addEventListener('change', () => {
    saveProfile();
    renderCandidates();
    updateProfileStatus('Preferencias actualizadas.');
  });
}

$('company-search').addEventListener('input', renderCompanies);
$('company-search-clear')?.addEventListener('click', () => { const input = $('company-search'); if (input) { input.value = ''; renderCompanies(); input.focus(); } });
$('contact-search').addEventListener('input', renderContacts);
$('contact-filter').addEventListener('change', renderContacts);
$('select-visible').addEventListener('click', () => { document.querySelectorAll('.contact-card').forEach((card) => { if (contactEmails(contacts.find((c) => contactName(c) === card.querySelector('h3')?.textContent) || {}).length || [...card.querySelectorAll('a[href^="mailto:"]')].length) card.querySelector('[data-contact-select]').checked = true; }); renderContactStatsOnly(); });
$('clear-selected').addEventListener('click', () => { document.querySelectorAll('[data-contact-select]').forEach((x) => { x.checked = false; }); renderContactStatsOnly(); });
$('cv-version')?.addEventListener('input', (e) => { saveCvVersion(e.target.value); renderCvVersion(); });
$('export-contacts').addEventListener('click', () => exportContactsCsv(false));
$('reviewed').addEventListener('change', () => { $('make-eml').disabled = !$('reviewed').checked; });
$('make-mailto').addEventListener('click', () => { renderMailtoDrafts(); const n = currentRecipients().length; showToast(n ? `Borrador mailto listo (${n}). Revisa abajo.` : 'Selecciona al menos un contacto con correo.'); document.getElementById('draft-output')?.scrollIntoView({ behavior: 'smooth', block: 'start' }); });
$('make-eml').addEventListener('click', renderEmlDrafts);
$('make-csv-drafts').addEventListener('click', renderCsvDrafts);

loadProfile();
applyProfileToForm();
loadFilterState();
hydrateLocalPromotions();
renderCareerExamples();
renderReadiness();
renderCvVersion();
renderCvTarget();
render();
updateProfileStatus();
function syncTabFromHash(){
  const t = (location.hash || '').replace('#','').trim();
  // Validar que el panel correspondiente exista antes de cambiar de pestaña
  const panelExists = document.getElementById(t);
  if (t === 'nuevos') { switchTab('nuevos'); }
  else if (t && panelExists) switchTab(t);
}
window.addEventListener('hashchange', syncTabFromHash);
syncTabFromHash();

// `contacts` includes verified employers and inclusion channels; keep source links available in rendered output.
void contacts;
void showToast;
