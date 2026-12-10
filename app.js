const jobs = window.EMPLEO_JOBS || [];
const companies = window.EMPLEO_COMPANIES || [];
let contacts = window.EMPLEO_CONTACTS || [];
let candidateData = window.EMPLEO_CANDIDATES || { candidates: [] };
let scheduledCandidates = Array.isArray(candidateData) ? candidateData : (candidateData.candidates || []);
let liveCandidates = [];

const UNKNOWN = 'No verificado';
const MATCH_ORDER = { Alto: 4, Medio: 3, Bajo: 2, 'No evaluado': 1 };
const RANKING_ORDER = { A: 1, B: 2, C: 3, D: 4, E: 5 };
const CLOSED = ['Cerrada', 'Expirada', 'Descartada'];
const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const $ = (id) => document.getElementById(id);
const esc = (value) => String(value ?? '').replace(/[&<>"']/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]));
const norm = (value) => String(value || '').trim().toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '');
const safe = (value, fallback = UNKNOWN) => (value === undefined || value === null || value === '' ? fallback : value);
const isKnown = (value) => !['', UNKNOWN, 'No publicado', 'No incluido en fila', 'No verificado.', 'No aplica'].includes(String(value || '').trim());
const textOf = (job) => [job.Cargo, job.Empresa, job.Ubicación, job.Requisitos, job.Keywords, job.Notas, job['Próximo paso'], job.Salario, job.Renta, job['Licencia requerida'], job.Turnos, job.Rotación, job.Salud, job.Seguridad, job.Traslado, job.Alojamiento, job.Viajes, job.Fuente, job.Modalidad].join(' ');
const isClosed = (job) => job.Cerrada || CLOSED.includes(job.Estado);
const pct = (job) => (isClosed(job) ? 0 : Math.max(0, Math.min(100, Number(job['Porcentaje ingreso'] || 0))));
const matchOf = (job) => safe(job['Match con perfil'], 'No evaluado');
const rankingOf = (job) => (isClosed(job) ? 'E' : safe(job.Ranking, UNKNOWN));
const familiaOf = (job) => safe(job['Familia de cargo'], 'No evaluado');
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
    ['TI', familia.TI || 0], ['Adyacente', familia.Adyacente || 0], ['No TI', familia['No TI'] || 0], ['Ley inclusión=Sí', inclusion.Sí || 0], ['Cerrada', jobs.filter(isClosed).length], ['Pct válido', validPct ? 'sí' : 'no'], ['Nº fila', nums.length === jobs.length ? `${Math.min(...nums)}–${Math.max(...nums)}` : 'revisar']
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

function getFilters() {
  return Object.fromEntries(['match', 'ranking', 'familia', 'estado', 'modalidad', 'ubicacion', 'inclusion', 'condition', 'sort'].map((id) => [id, $(id)?.value || '']));
}

function filteredJobs() {
  const query = norm($('search')?.value);
  const f = getFilters();
  const location = norm(f.ubicacion);
  let result = jobs.filter((job) => {
    if (query && !norm(textOf(job)).includes(query)) return false;
    if (f.match && matchOf(job) !== f.match) return false;
    if (f.ranking && rankingOf(job) !== f.ranking) return false;
    if (f.familia && familiaOf(job) !== f.familia) return false;
    if (f.estado && job.Estado !== f.estado) return false;
    if (f.modalidad && job.Modalidad !== f.modalidad) return false;
    if (location && !norm(job.Ubicación + ' ' + job.Notas).includes(location)) return false;
    if (f.inclusion && safe(job['Ley inclusión'], 'No verificado') !== f.inclusion) return false;
    if (!conditionMatch(job, f.condition)) return false;
    if ($('hide-closed')?.checked && isClosed(job)) return false;
    return true;
  });
  const sort = f.sort || 'porcentaje-desc';
  result = [...result].sort((a, b) => {
    if (sort === 'porcentaje-desc') return pct(b) - pct(a) || a['Nº fila'] - b['Nº fila'];
    if (sort === 'porcentaje-asc') return pct(a) - pct(b) || a['Nº fila'] - b['Nº fila'];
    if (sort === 'ranking-asc') return (RANKING_ORDER[rankingOf(a)] || 9) - (RANKING_ORDER[rankingOf(b)] || 9) || pct(b) - pct(a);
    if (sort === 'numero-asc') return Number(a['Nº fila']) - Number(b['Nº fila']);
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
  $('result-count').textContent = `${result.length} de ${jobs.length} vacantes. Sin inventar; no auto re-ranking.`;
  $('empty').hidden = result.length > 0;
  $('jobs-body').innerHTML = result.map((job) => `
    <tr class="${isClosed(job) ? 'closed' : ''}">
      <td class="num">${esc(job['Nº fila'])}</td>
      <td><strong>${esc(job.Cargo)}</strong><small>${esc(safe(job['ID oferta']))}</small></td>
      <td>${esc(job.Empresa)}<small>${esc(safe(job['Nº empresa']))}</small></td>
      <td><span class="badge match-${norm(matchOf(job)).replace(/\s+/g, '-')}">${esc(matchOf(job))}</span></td>
      <td><strong>${esc(rankingOf(job))}</strong></td><td>${esc(pct(job))}</td><td>${esc(familiaOf(job))}</td><td>${esc(job.Estado)}</td><td>${esc(job.Modalidad)}</td><td>${esc(job.Ubicación)}</td><td>${esc(job.Salario)}</td><td>${esc(safe(job['Ley inclusión'], 'No verificado'))}</td>
      <td class="actions"><button type="button" data-detail="${esc(job['Nº fila'])}">Ver</button>${isKnown(job['Link original']) && String(job['Link original']).startsWith('http') ? `<a class="button-link" href="${esc(job['Link original'])}" target="_blank" rel="noopener">Original</a>` : ''}</td>
    </tr>`).join('');
}

function renderDetail(id) {
  const job = jobs.find((item) => String(item['Nº fila']) === String(id));
  if (!job) return;
  const field = (name, value) => `<dt>${esc(name)}</dt><dd>${esc(safe(value))}</dd>`;
  const unknownConditions = ['Renta', 'Salud', 'Seguridad', 'Traslado', 'Alojamiento', 'Viajes', 'Empleador legal', 'Marca', 'Horas', 'Ajustes razonables', 'Licencia requerida', 'Movilidad propia'];
  $('dialog-content').innerHTML = `
    <h2>${esc(job.Cargo)}</h2><p><strong>${esc(job.Empresa)}</strong> · ${esc(job.Estado)} · ${esc(job.Modalidad)}</p>
    <div class="detail-grid">
      ${field('Nº fila', job['Nº fila'])}${field('Nº empresa', job['Nº empresa'])}${field('Match', matchOf(job))}${field('Ranking', rankingOf(job))}${field('Porcentaje', pct(job))}${field('Familia', familiaOf(job))}${field('Seniority', job.Seniority)}${field('Tipo', job.Tipo)}${field('Ubicación', job.Ubicación)}${field('Salario', job.Salario)}${field('Renta', job.Renta)}${field('Turnos', job.Turnos)}${field('Horas', job.Horas)}${field('Rotación', job.Rotación)}${field('Fecha publicación', job['Fecha publicación'])}${field('Fecha expira', job['Fecha expira'])}${field('Última revisión', job['Última revisión'])}${field('Fuente', job.Fuente)}${field('Fuente URL', job['Fuente URL'])}${field('Link original', job['Link original'])}${field('Postulantes', job.Postulantes)}${field('CV versión', job['CV versión'])}
    </div>
    <h3>Requisitos</h3><p>${esc(safe(job.Requisitos))}</p><h3>Palabras clave</h3><p>${esc(safe(job.Keywords))}</p>
    <h3>Condiciones</h3><ul>${[...['Salud', 'Seguridad', 'Traslado', 'Alojamiento', 'Viajes'], ...unknownConditions.filter((x) => !['Empleador legal', 'Marca', 'Horas'].includes(x))].map((name) => `<li><strong>${esc(name)}:</strong> ${esc(safe(job[name]))}</li>`).join('')}</ul>
    <h3>Inclusión</h3><p><strong>${esc(safe(job['Ley inclusión'], 'No verificado'))}</strong>. ${esc(safe(job['Ajustes razonables']))}. No inferir.</p>
    <h3>Próximo paso</h3><p>${esc(safe(job['Próximo paso']))}</p><h3>Notas verificadas / respaldo</h3><p>${esc(safe(job.Notas))}</p>
    <p>${String(job['Link original'] || '').startsWith('http') ? `<a class="button" href="${esc(job['Link original'])}" target="_blank" rel="noopener">Abrir original</a>` : ''}</p>`;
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

function makeLiveCandidate(values) {
  const today = new Date().toISOString().slice(0, 10);
  return {
    'Estado': 'Candidato sin verificar',
    'Ley inclusión': 'No verificado',
    'Match con perfil': 'No evaluado',
    'Ranking': 'No verificado',
    'Porcentaje ingreso': null,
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
    'Salario': jobicySalary(job),
    'Publicado': job.pubDate ? String(job.pubDate).slice(0, 10) : UNKNOWN
  });
}

function candidateStatusText() {
  if (liveCandidates.length) return `${liveCandidates.length} resultados en vivo (no guardados). Revisar el original; no son vacantes verificadas.`;
  if (candidateData?.generatedAt) return `Última búsqueda programada: ${new Date(candidateData.generatedAt).toLocaleString('es-CL')}. Los candidatos nuevos aparecen al día siguiente.`;
  return 'Aún no hay una ejecución programada registrada. Puedes usar “Buscar ahora” o ejecutar el workflow completo en GitHub.';
}

function renderCandidates() {
  if (!$('candidate-list')) return;
  const query = norm($('candidate-search')?.value);
  const onlyNew = $('candidate-only-new')?.checked;
  const today = new Date().toISOString().slice(0, 10);
  const seen = new Set();
  const combined = [...liveCandidates, ...scheduledCandidates];
  const list = combined.filter((candidate) => {
    const key = candidateKey(candidate);
    if (seen.has(key)) return false;
    seen.add(key);
    if (onlyNew && candidate['Primera detección'] !== today) return false;
    const haystack = norm([candidate.Cargo, candidate.Empresa, candidate.Fuente, candidate['Ubicación'], candidate.Modalidad, candidate.Tipo, candidate.Salario, candidate['Link original'], candidate.Notas].join(' '));
    return !query || haystack.includes(query);
  });
  const newToday = combined.filter((candidate) => candidate['Primera detección'] === today).length;
  const generated = candidateData?.generatedAt ? new Date(candidateData.generatedAt).toLocaleString('es-CL') : 'Sin ejecución';
  $('candidate-stats').innerHTML = [['Candidatos', list.length], ['Nuevos hoy', newToday], ['Programada', scheduledCandidates.length], ['En vivo', liveCandidates.length], ['Última ejecución', generated]].map(([label, value]) => `<div class="stat"><strong>${esc(value)}</strong><span>${esc(label)}</span></div>`).join('');
  $('candidate-list').innerHTML = list.map((candidate) => {
    const link = String(candidate['Link original'] || '');
    const isNew = candidate['Primera detección'] === today;
    const fields = ['Fuente', 'Ubicación', 'Modalidad', 'Tipo', 'Salario', 'Publicado', 'Primera detección', 'Última detección', 'Ley inclusión', 'Match con perfil'];
    return `<article class="card"><h3>${esc(candidate.Cargo)} ${isNew ? '<span class="type-badge">Nuevo</span>' : ''}</h3><p class="muted"><strong>${esc(candidate.Empresa)}</strong> · ${esc(safe(candidate['Estado'], 'Candidato sin verificar'))}</p><dl class="compact">${fields.map((name) => `<dt>${esc(name)}</dt><dd>${esc(safe(candidate[name]))}</dd>`).join('')}</dl><p class="muted">Candidato sin verificar. No es una vacante confirmada; no postular ni contactar automáticamente.</p>${link.startsWith('http') ? `<a class="button" href="${esc(link)}" target="_blank" rel="noopener">Abrir original</a>` : ''}</article>`;
  }).join('') || '<p class="empty">Sin candidatos con estos filtros. No significa que no existan. Usa “Buscar ahora” o ejecuta la búsqueda completa; un bloqueo no es cierre.</p>';
  $('candidate-live-status').textContent = candidateStatusText();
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

async function runLiveSearch() {
  const status = $('candidate-live-status');
  status.textContent = 'Buscando ahora en Remotive y Jobicy...';
  const sources = [
    { name: 'Remotive', url: 'https://remotive.com/api/remote-jobs?limit=100', parse: (json) => (json.jobs || []).filter((job) => candidateLocationMatches(job.candidate_required_location)).map(remotiveCandidate) },
    { name: 'Jobicy', url: 'https://jobicy.com/api/v2/remote-jobs?count=50&geo=latam', parse: (json) => (json.jobs || []).filter((job) => candidateLocationMatches(job.jobGeo)).map(jobicyCandidate) }
  ];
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
  liveCandidates = [...new Map(found.map((candidate) => [candidateKey(candidate), candidate])).values()];
  renderCandidates();
  status.textContent = liveCandidates.length
    ? `Búsqueda manual: ${liveCandidates.length} resultados en vivo (no guardados). Revisar el original; no son vacantes verificadas.`
    : `Búsqueda manual sin resultados nuevos${failures.length ? `; fuentes con error: ${failures.join('; ')}` : ''}. No es cierre ni expiración.`;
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
  const result = companies.filter((c) => !query || norm([c.Empresa, c.Correo, c['Contacto RRHH'], c['Fuente URL'], c['Página empresa'], c['Página empleo'], c.Sector, c.Región, c['Comuna/ciudad'], c['Roles TI probables'], c.Notas].join(' ')).includes(query));
  $('company-count').textContent = `${result.length} de ${companies.length} empresas.`;
  $('companies').innerHTML = result.map((c) => `<article class="card"><h3>${esc(c.Empresa)}</h3><p class="muted">${esc(c['Nº empresa'])} · ${esc(safe(c.Sector))} · ${esc(safe(c.Región))}${isKnown(c['Comuna/ciudad']) ? ` · ${esc(c['Comuna/ciudad'])}` : ''}</p><dl class="compact">${['Match con perfil', 'Modalidad', 'Ley inclusión', 'Tamaño', 'Empleador legal', 'Marca', 'Publica vacantes', 'Postulación espontánea', 'Licencia/movilidad', 'Próximo paso'].map((name) => `<dt>${esc(name)}</dt><dd>${esc(safe(c[name], name === 'Match con perfil' ? 'No evaluado' : UNKNOWN))}</dd>`).join('')}</dl><p>${safe(c['Fuente URL'], '').startsWith('http') ? `<a href="${esc(c['Fuente URL'])}" target="_blank" rel="noopener">Fuente</a>` : ''}</p></article>`).join('');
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
    return `<article class="card contact-card"><label class="check contact-select"><input type="checkbox" data-contact-select value="${esc(c.Nº_empresa || index)}"> Seleccionar</label><h3>${esc(contactName(c))}</h3><p class="muted"><span class="type-badge">${esc(type)}</span> ${esc(safe(c.Sector))} · ${esc(safe(c.Región))}</p><p><strong>Correo:</strong> ${emails.length ? emails.map((email) => `<a href="mailto:${esc(email)}">${esc(email)}</a>`).join(', ') : `<span class="unknown">${esc(safe(c.Correo, UNKNOWN))}</span>`}</p>${isKnown(c.ContactoRRHH) ? `<p><strong>Contacto RRHH:</strong> ${esc(c.ContactoRRHH)}</p>` : ''}${isKnown(c.WhatsApp) ? `<p><strong>WhatsApp listado:</strong> ${esc(c.WhatsApp)}</p>` : ''}${details}<p><strong>Fuente:</strong> ${sourceOf(c).startsWith('http') ? `<a href="${esc(sourceOf(c))}" target="_blank" rel="noopener">Verificar</a>` : esc(sourceOf(c))}</p>${isKnown(c.Nota) ? `<p class="muted">${esc(c.Nota)}</p>` : ''}<input type="hidden" data-contact-key="${esc(id)}"></article>`;
  }).join('') || '<p class="empty">Sin resultados. No inventar contacto.</p>';
  document.querySelectorAll('[data-contact-select]').forEach((checkbox) => checkbox.addEventListener('change', renderContactStatsOnly));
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
  if (name === 'open') $('hide-closed').checked = true;
  if (name === 'alto') set('match', 'Alto');
  if (name === 'ab') { set('ranking', 'A'); $('hide-closed').checked = true; }
  if (name === 'remoto') set('modalidad', 'Remoto');
  if (name === 'ti') set('familia', 'TI');
  if (name === 'adyacente') set('familia', 'Adyacente');
  if (name === 'no-ti') set('familia', 'No TI');
  if (name === 'inclusion') set('inclusion', 'Sí');
  if (name === 'inclusion-unverified') set('inclusion', 'No verificado');
  if (name === 'cerrada') set('estado', 'Cerrada');
  if (name === 'expirada') set('estado', 'Expirada');
  renderJobs();
}

function showToast(message) { const toast = $('toast'); toast.textContent = message; toast.hidden = false; setTimeout(() => { toast.hidden = true; }, 2500); }
function render() { renderJobs(); renderCandidates(); renderCompanies(); renderContacts(); }

// Tabs
for (const tab of document.querySelectorAll('.tab')) {
  tab.addEventListener('click', () => {
    document.querySelectorAll('.tab').forEach((t) => t.classList.toggle('active', t === tab));
    document.querySelectorAll('.panel').forEach((panel) => panel.classList.toggle('active', panel.id === tab.dataset.tab));
    if (tab.dataset.tab === 'contactos') renderContacts();
    if (tab.dataset.tab === 'empresas') renderCompanies();
    if (tab.dataset.tab === 'nuevos') renderCandidates();
  });
}

// Filters
const filters = $('filters');
filters.addEventListener('input', renderJobs);
filters.addEventListener('change', renderJobs);
filters.addEventListener('reset', () => setTimeout(renderJobs, 0));
for (const button of document.querySelectorAll('[data-preset]')) button.addEventListener('click', () => setPreset(button.dataset.preset));
$('export-jobs').addEventListener('click', exportJobsCsv);
$('close-dialog').addEventListener('click', () => $('dialog').close());
$('dialog').addEventListener('click', (event) => { if (event.target === $('dialog')) $('dialog').close(); });
document.addEventListener('click', (event) => { const detail = event.target.closest('[data-detail]'); if (detail) renderDetail(detail.dataset.detail); });

$('candidate-search').addEventListener('input', renderCandidates);
$('candidate-only-new').addEventListener('change', renderCandidates);
$('refresh-candidates').addEventListener('click', refreshCandidates);
$('run-live-search').addEventListener('click', runLiveSearch);
$('run-full-search').href = fullSearchUrl();

$('company-search').addEventListener('input', renderCompanies);
$('contact-search').addEventListener('input', renderContacts);
$('contact-filter').addEventListener('change', renderContacts);
$('select-visible').addEventListener('click', () => { document.querySelectorAll('.contact-card').forEach((card) => { if (contactEmails(contacts.find((c) => contactName(c) === card.querySelector('h3')?.textContent) || {}).length || [...card.querySelectorAll('a[href^="mailto:"]')].length) card.querySelector('[data-contact-select]').checked = true; }); renderContactStatsOnly(); });
$('clear-selected').addEventListener('click', () => { document.querySelectorAll('[data-contact-select]').forEach((x) => { x.checked = false; }); renderContactStatsOnly(); });
$('export-contacts').addEventListener('click', () => exportContactsCsv(false));
$('reviewed').addEventListener('change', () => { $('make-eml').disabled = !$('reviewed').checked; });
$('make-mailto').addEventListener('click', renderMailtoDrafts);
$('make-eml').addEventListener('click', renderEmlDrafts);
$('make-csv-drafts').addEventListener('click', renderCsvDrafts);

render();

// `contacts` includes verified employers and inclusion channels; keep source links available in rendered output.
void contacts;
void showToast;
