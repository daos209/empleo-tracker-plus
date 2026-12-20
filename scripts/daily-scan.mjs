import fs from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';
import { buildSourceReport } from './source-report.mjs';

const base = process.cwd();
const today = new Date().toISOString().slice(0, 10);
const sources = JSON.parse(await readFile(`${base}/data/sources.json`, 'utf8'));
const existingJobs = JSON.parse(await readFile(`${base}/data/jobs.json`, 'utf8'));
const existingLinks = new Set(existingJobs.map((j) => normalizeLink(j['Link original'])).filter(Boolean));
const outputDir = `${base}/reports/daily`;
const candidatesFile = `${base}/data/candidates.json`;
await mkdir(outputDir, { recursive: true });


// Intake manual (sin login): usuario pega links en data/intake-links.json
try {
  const intake = JSON.parse(await readFile(path.join(dataDir,'intake-links.json'),'utf8'));
  for (const it of (intake.links||[])) {
    const link = String(it.url||it.link||'').trim();
    if(!link || !/^https?:/i.test(link)) continue;
    if (existingLinks.has(normalizeLink(link))) continue;
    saveCandidate(makeCandidate({
      Cargo: String(it.cargo||it.Cargo||'No verificado').trim(),
      Empresa: String(it.empresa||it.Empresa||'No verificado').trim(),
      Fuente: String(it.fuente||it.Fuente||'Intake manual'),
      'Fuente URL': link,
      'Link original': link,
      'Ubicación': String(it.ubicacion||it['Ubicación']||'No verificado'),
      Modalidad: String(it.modalidad||it.Modalidad||'No verificado'),
      Tipo: UNKNOWN,
      'Categoría': String(it.categoria||it['Categoría']||UNKNOWN),
      Tags: 'intake-manual',
      'Resumen': safeSummary(it.resumen||it.Notas||''),
      'Salario': UNKNOWN,
      'Fecha publicación': UNKNOWN,
      Seniority: UNKNOWN,
      'ID oferta': (link.match(/(\d{5,})/)||[])[1] || ''
    }, {name:String(it.fuente||'Intake manual'), url: link}));
  }
} catch {}

const discovered = [];

const checks = [];
const errors = [];
const renderingChecks = [];
const UNKNOWN = 'No verificado';
const emailPattern = /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/gi;
const plainText = (value) => String(value || '').replace(/<[^>]*>/g, ' ').replace(/\s+/g, ' ').trim();
const safeSummary = (value) => plainText(value).replace(emailPattern, '[correo omitido]').replace(/\+?\d[\d\s().-]{7,}\d/g, '[número omitido]').slice(0, 400);
const LATAM_RE = /worldwide|anywhere|latam|latinoam|south america|americas|chile|argentina|peru|colombia|mexico|uruguay|paraguay|bolivia|ecuador|venezuela|brasil|brazil|costa rica|panama|dominicana|guatemala|honduras|el salvador|nicaragua|cuba|puerto rico/i;

let storedCandidateData = { generatedAt: null, date: null, searchScope: 'all_jobs_including_unlabeled', candidates: [] };
try { storedCandidateData = JSON.parse(await readFile(candidatesFile, 'utf8')); } catch {}
const storedCandidates = new Map();
for (const item of (storedCandidateData.candidates || [])) {
  const key = candidateKey(item);
  if (key && !existingLinks.has(normalizeLink(item['Link original']))) storedCandidates.set(key, item);
}

function normalizeLink(value) {
  if (!value || value === 'No verificado') return '';
  try { const url = new URL(String(value)); url.hash = ''; return url.toString().replace(/\/$/, ''); } catch { return String(value).trim(); }
}

function candidateKey(item) {
  const link = normalizeLink(item['Link original']);
  return link || `${String(item.Fuente || '')}|${String(item.Empresa || '')}|${String(item.Cargo || '')}`;
}

function makeCandidate(data) {
  return {
    Cargo: data.Cargo || UNKNOWN,
    Empresa: data.Empresa || UNKNOWN,
    Fuente: data.Fuente || UNKNOWN,
    'Fuente URL': data['Fuente URL'] || UNKNOWN,
    'Link original': data['Link original'] || UNKNOWN,
    'Ubicación': data['Ubicación'] || UNKNOWN,
    'Modalidad': data['Modalidad'] || UNKNOWN,
    'Tipo': data['Tipo'] || UNKNOWN,
    'Categoría': data['Categoría'] || UNKNOWN,
    'Tags': data.Tags || UNKNOWN,
    'Resumen': data.Resumen || UNKNOWN,
    'Salario': data['Salario'] || UNKNOWN,
    'Publicado': data['Publicado'] || UNKNOWN,
    'Estado': 'Candidato sin verificar',
    'Ley inclusión': 'No verificado',
    'Match con perfil': 'No evaluado',
    'Ranking': 'No verificado',
    'Porcentaje ingreso': null,
    'Primera detección': today,
    'Última detección': today,
    'Notas': data.Notas || 'Candidato detectado automáticamente; verificar original, vigencia, requisitos, condiciones, duplicado. No auto-postular.'
  };
}

function saveCandidate(item) {
  const link = normalizeLink(item['Link original']);
  if (link && existingLinks.has(link)) return;
  const key = candidateKey(item);
  if (!key) return;
  const previous = storedCandidates.get(key);
  const record = {
    ...item,
    'Primera detección': previous?.['Primera detección'] || item['Primera detección'] || today,
    'Última detección': today,
    VerificacionEstado: previous?.VerificacionEstado || item.VerificacionEstado || null,
    VerificacionFecha: previous?.VerificacionFecha || item.VerificacionFecha || null,
    VerificacionNota: previous?.VerificacionNota || item.VerificacionNota || null,
    EstadoRevision: previous?.EstadoRevision || item.EstadoRevision || '',
    FechaRevision: previous?.FechaRevision || item.FechaRevision || '',
    NotaRevision: previous?.NotaRevision || item.NotaRevision || '',
    PromovidoAVacanteId: previous?.PromovidoAVacanteId || item.PromovidoAVacanteId || '',
    PromovidoEl: previous?.PromovidoEl || item.PromovidoEl || ''
  };
  storedCandidates.set(key, record);
  if (!discovered.some((candidate) => candidateKey(candidate) === key)) discovered.push(record);
}

function isLatamOrWorldwide(value) { return LATAM_RE.test(String(value || '')); }

function normalizeModality(value) {
  const v = String(value || '').toLowerCase();
  if (!v) return UNKNOWN;
  if (v.includes('remote') || v.includes('remoto')) return 'Remoto';
  if (v.includes('hybrid') || v.includes('híbrido') || v.includes('hibrido')) return 'Híbrido';
  if (v.includes('on-site') || v.includes('onsite') || v.includes('presencial')) return 'Presencial';
  return UNKNOWN;
}
function matchChile(value) { return /(?:^|[\s",])CL(?:[\s",]|$)|Chile|Santiago|Providencia|cl-/i.test(String(value || '')); }

function jobicySalary(job) {
  if (!job.salaryMin && !job.salaryMax) return UNKNOWN;
  const currency = job.salaryCurrency || '';
  const period = job.salaryPeriod || '';
  const min = job.salaryMin ?? '';
  const max = job.salaryMax ? `-${job.salaryMax}` : '';
  return `${currency} ${min}${max} ${period}`.replace(/\s+/g, ' ').trim();
}

async function fetchWithTimeout(url, options = {}, timeout = 20000) {
  const response = await fetch(url, { redirect: 'follow', ...options, headers: { 'User-Agent': 'EmpleoTrackerPlus/1.0 verified-daily-scan', Accept: '*/*', ...(options.headers || {}) }, signal: AbortSignal.timeout(timeout) });
  return response;
}

async function checkUrl(source) {
  const name = source.name;
  const url = source.url;
  try {
    const response = await fetchWithTimeout(url);
    const text = await response.text();
    const status = response.status === 404 ? 'not_found' : response.status === 403 || response.status === 429 ? 'blocked' : response.status >= 400 ? `http_${response.status}` : 'reachable';
    const rendering = response.ok && /Cargando\.\.\.|Cargando|Just a moment|Espere|Captcha|captcha|Cloudflare/i.test(text.slice(0, 5000));
    checks.push({ name, url, status, rendering, httpStatus: response.status });
    if (rendering) renderingChecks.push({ name, url, status: 'rendering', note: 'HTML inicial no contiene listado; requiere navegador original. No equivale a cerrada ni expirada.' });
    if (!response.ok) errors.push({ name, url, status, httpStatus: response.status, note: 'Bloqueado/error no prueba cierre ni expiración.' });
  } catch (error) { const status = /DNS|ENOTFOUND/i.test(String(error)) ? 'DNS' : /TLS|SSL|CERT/i.test(String(error)) ? 'TLS' : 'blocked'; checks.push({ name, url, status, rendering: false }); errors.push({ name, url, status, error: String(error?.message || error), note: 'No reintentar idéntico; cambiar método. No equivale a cerrada ni expirada.' }); }
}

async function scanDuoc(source) {
  const name = source.name;
  try {
    const rendering = await fetchWithTimeout(source.url);
    const html = await rendering.text();
    const renderingDetected = /Cargando\.\.\.|Cargando/i.test(html);
    renderingChecks.push({ name, url: source.url, status: renderingDetected ? 'rendering' : 'checked_initial_html', note: 'Listado DuocLaboral puede requerir navegador; /jobs/search revisado por API paginada. No closure inference.' });
  } catch (error) { errors.push({ name, url: source.url, status: 'blocked', error: String(error?.message || error) }); }

  let type = '0';
  try { type = new URL(source.url).searchParams.get('Search[jobOfferType]') || '0'; } catch {}
  let total = 0;
  let pagesScanned = 0;
  try {
    for (let page=1; page<=10; page++) {
      const apiUrl = `https://duoclaboral.cl/jobs/search?Search%5BjobOfferType%5D=${encodeURIComponent(type)}&page=${page}`;
      const response = await fetchWithTimeout(apiUrl);
      if (!response.ok) { checks.push({ name: `${name} /jobs/search p${page}`, url: apiUrl, status: 'blocked', returned: 0 }); break; }
      const jobs = await response.json();
      const list = Array.isArray(jobs) ? jobs : [];
      pagesScanned++;
      total += list.length;
      for (const item of list) {
        const link = item.showUrl ? new URL(item.showUrl, 'https://duoclaboral.cl').toString() : source.url;
        saveCandidate(makeCandidate({
          Cargo: String(item.title || 'No verificado').trim(),
          Empresa: String(item.company?.name || 'No verificado').trim(),
          Fuente: name,
          'Fuente URL': source.url,
          'Link original': link,
          'Ubicación': [item.commune?.name, item.region?.name].filter(Boolean).join(', ') || UNKNOWN,
          Modalidad: item.modality?.name || UNKNOWN,
          Tipo: item.jobSchedule?.name || UNKNOWN,
          'Categoría': item.jobCategory?.name || UNKNOWN,
          'Publicado': item.publicationDate ? String(item.publicationDate).slice(0,10) : UNKNOWN,
          Notas: 'Candidato detectado desde DuocLaboral (API paginada); verificar original, vigencia, requisitos, condiciones, duplicado. No auto-postular.'
        }));
      }
      if (list.length < 20) break;
    }
    checks.push({ name: `${name} /jobs/search`, url: `https://duoclaboral.cl/jobs/search?Search%5BjobOfferType%5D=${encodeURIComponent(type)}`, status: 'scanned', returned: total, pages: pagesScanned });
  } catch (error) { errors.push({ name: `${name} /jobs/search`, url: source.url, status: 'blocked', error: String(error?.message || error) }); }
}

async function scanWorkday3m(source) {
  const name = source.name;
  const url = 'https://3m.wd1.myworkdayjobs.com/wday/cxs/3m/search/jobs';
  let reportedTotal = 0;
  let scanned = 0;
  let offset = 0;
  let pages = 0;
  const matches = [];
  try {
    while (offset < reportedTotal || offset === 0) {
      const response = await fetchWithTimeout(url, { method: 'POST', headers: { 'Content-Type': 'application/json', Accept: 'application/json' }, body: JSON.stringify({ appliedFacets: {}, limit: 20, offset, searchText: '' }) });
      const json = await response.json();
      if (!response.ok || json.errorCode) { errors.push({ name, url, status: response.status === 403 ? 'blocked' : 'error', error: json.message || `HTTP ${response.status}` }); break; }
      if (offset === 0) reportedTotal = Number(json.total || 0);
      const postings = json.jobPostings || [];
      scanned += postings.length;
      for (const item of postings) {
        const serialized = JSON.stringify(item);
        if (!matchChile(serialized)) continue;
        const link = `https://3m.wd1.myworkdayjobs.com/search${item.externalPath || ''}`;
        matches.push({ title: item.title, locationsText: item.locationsText, externalPath: item.externalPath, link });
        saveCandidate(makeCandidate({
          Cargo: item.title || UNKNOWN,
          Empresa: '3M',
          Fuente: name,
          'Fuente URL': source.url,
          'Link original': link,
          'Ubicación': item.locationsText || UNKNOWN,
          Notas: 'Candidato 3M; verificar original, Chile, vigencia, requisitos, condiciones, duplicado, match. No auto-postular.'
        }));
      }
      if (!postings.length) break;
      offset += 20;
      pages += 1;
      if (pages > 60) break;
    }
    checks.push({ name, url, status: 'scanned', reportedTotal, scanned, pages, matches, note: matches.length ? 'Revisar original + verificación completa.' : 'Sin matches Chile/CL/Santiago/Providencia en scan actual. No prueba que 3M no tenga vacante; revisar navegador/original. No closure.' });
  } catch (error) { errors.push({ name, url, status: 'blocked', error: String(error?.message || error), scanned, reportedTotal }); }
}

async function scanRemotive(source) {
  const url = source.url;
  try {
    const response = await fetchWithTimeout(url);
    const json = await response.json();
    const all = Array.isArray(json.jobs) ? json.jobs : [];
    const jobs = all.filter((job) => isLatamOrWorldwide(job.candidate_required_location));
    checks.push({ name: source.name, url, status: 'scanned', returned: all.length, matches: jobs.length });
    for (const job of jobs) {
      saveCandidate(makeCandidate({
        Cargo: job.title || UNKNOWN,
        Empresa: job.company_name || UNKNOWN,
        Fuente: source.name,
        'Fuente URL': url,
        'Link original': job.url || UNKNOWN,
        'Ubicación': job.candidate_required_location || UNKNOWN,
        'Modalidad': 'Remoto',
        'Tipo': job.job_type || UNKNOWN,
        'Categoría': job.category || UNKNOWN,
        'Tags': Array.isArray(job.tags) ? job.tags.slice(0, 16).join(', ') : UNKNOWN,
        'Resumen': safeSummary(job.description) || UNKNOWN,
        'Salario': job.salary || UNKNOWN,
        'Publicado': job.publication_date ? String(job.publication_date).slice(0, 10) : UNKNOWN,
        Notas: 'Candidato de Remotive filtrado por Chile/LATAM/Americas/Worldwide; no guardado como vacante verificada. Verificar original.'
      }));
    }
  } catch (error) { errors.push({ name: source.name, url, status: 'blocked', error: String(error?.message || error) }); }
}

async function scanJobicy(source) {
  const url = source.url;
  try {
    const response = await fetchWithTimeout(url);
    const json = await response.json();
    const all = Array.isArray(json.jobs) ? json.jobs : [];
    const jobs = all.filter((job) => isLatamOrWorldwide(job.jobGeo));
    checks.push({ name: source.name, url, status: 'scanned', returned: all.length, matches: jobs.length });
    for (const job of jobs) {
      saveCandidate(makeCandidate({
        Cargo: job.jobTitle || UNKNOWN,
        Empresa: job.companyName || UNKNOWN,
        Fuente: source.name,
        'Fuente URL': url,
        'Link original': job.url || UNKNOWN,
        'Ubicación': job.jobGeo || UNKNOWN,
        'Modalidad': 'Remoto',
        'Tipo': Array.isArray(job.jobType) ? job.jobType.join(', ') : (job.jobType || UNKNOWN),
        'Categoría': Array.isArray(job.jobIndustry) ? job.jobIndustry.join(', ') : (job.jobIndustry || UNKNOWN),
        'Tags': [...(Array.isArray(job.jobIndustry) ? job.jobIndustry : [job.jobIndustry]), job.jobLevel, ...(Array.isArray(job.jobType) ? job.jobType : [job.jobType])].filter(Boolean).join(', ') || UNKNOWN,
        'Resumen': safeSummary(job.jobDescription || job.jobExcerpt) || UNKNOWN,
        'Salario': jobicySalary(job),
        'Publicado': job.pubDate ? String(job.pubDate).slice(0, 10) : UNKNOWN,
        Notas: 'Candidato de Jobicy filtrado por LATAM/Chile; no guardado como vacante verificada. Verificar original.'
      }));
    }
  } catch (error) { errors.push({ name: source.name, url, status: 'blocked', error: String(error?.message || error) }); }
}


async function scanGetOnBoard(source) {
  const categories = source.categories || ['programming','data-science-analytics','sysadmin-devops-qa','design-ux','mobile','innovation-agile'];
  const country = source.country || 'CL';
  let matches = 0;
  try {
    for (const cat of categories) {
      const url = `https://www.getonbrd.com/api/v0/categories/${cat}/jobs?per_page=50&page=1&country_code=${country}`;
      const response = await fetchWithTimeout(url, { headers: { 'accept': 'application/json' } });
      if (!response.ok) { checks.push({ name: source.name + ' ['+cat+']', url, status: 'http-' + response.status, matches: 0, note: 'HTTP no OK' }); continue; }
      const json = await response.json();
      const jobs = Array.isArray(json.data) ? json.data : [];
      for (const job of jobs) {
        const a = job.attributes || {};
        const title = String(a.title || UNKNOWN).trim();
        const company = String(a.company?.data?.attributes?.name || a.company_name || UNKNOWN).trim();
        const city = String(a.city?.data?.attributes?.name || a.city_name || '');
        const countryName = String(a.country?.data?.attributes?.name || country);
        const seniority = String(a.seniority?.data?.attributes?.name || UNKNOWN);
        const remote = a.remote === true ? 'Remoto' : (a.remote_modality ? String(a.remote_modality) : (city ? 'Presencial/Híbrido' : UNKNOWN));
        const modality = a.remote === true ? 'Remoto' : (String(remote).toLowerCase().includes('híbr') ? 'Híbrido' : (city ? 'Presencial' : UNKNOWN));
        const loc = [city, countryName].filter(Boolean).join(', ') || countryName || 'Chile';
        const tags = Array.isArray(a.tags) ? a.tags : (Array.isArray(a.tags?.data) ? a.tags.data.map(t=>t.attributes?.name||t.name||'').filter(Boolean) : []);
        const text = [title, company, loc, seniority, a.description || '', ...tags].join(' ');
        // for CL country query we keep all; also keep if mentions Chile/LATAM/remote
        const keep = country === 'CL' || isLatamOrWorldwide(text) || /chile/i.test(loc);
        if (!keep) continue;
        matches++;
        const link = a.public_url || (a.slug ? `https://www.getonbrd.com/jobs/${a.slug}` : (job.id ? `https://www.getonbrd.com/jobs/${job.id}` : UNKNOWN));
        saveCandidate(makeCandidate({
          Cargo: title,
          Empresa: company,
          Fuente: source.name,
          'Fuente URL': source.url,
          'Link original': link,
          'Ubicación': loc,
          Modalidad: modality,
          Tipo: String(a.employment_type || a.type || UNKNOWN),
          'Categoría': cat,
          Tags: (Array.isArray(tags) ? tags : []).slice(0, 16).join(', ') || UNKNOWN,
          'Resumen': safeSummary(a.description_headline || a.description || a.functions || ''),
          'Salario': (a.min_salary || a.max_salary) ? [a.min_salary, a.max_salary].filter(Boolean).join('-') + ' ' + (a.salary_currency || '') : UNKNOWN,
          'Publicado': a.published_at ? String(a.published_at).slice(0,10) : UNKNOWN,
          Notas: `Candidato GetOnBoard (${seniority || 'seniority no verificado'}). Verificar original, vigencia, requisitos y condiciones.`
        }));
      }
    }
    checks.push({ name: source.name, url: source.url, status: 'scanned', matches, note: 'API GetOnBoard CL categorías (sin login)' });
  } catch (error) {
    checks.push({ name: source.name, url: source.url, status: 'error', matches, note: String(error.message || error).slice(0, 120) }); errors.push({ name: source.name, url: source.url, status: 'error', error: String(error?.message || error) });
  }
}

async function scanChileTrabajos(source) {
  const pages = source.pages || [
    'https://www.chiletrabajos.cl/trabajos/informatica',
    'https://www.chiletrabajos.cl/trabajos/programacion',
    'https://www.chiletrabajos.cl/trabajos/desarrollo'
  ];
  let matches = 0;
  try {
    for (const page of pages) {
      const response = await fetchWithTimeout(page, { headers: { 'user-agent': 'Mozilla/5.0', 'accept-language': 'es-CL,es;q=0.9' } });
      if (!response.ok) { checks.push({ name: source.name + ' ['+page+']', url: page, status: 'http-' + response.status, matches: 0, note: 'HTTP no OK' }); continue; }
      const html = await response.text();
      const re = /href="((?:https?:\/\/www\.chiletrabajos\.cl)?\/trabajo\/[^"#?]+)"/g;
      const seen = new Set();
      let m;
      while ((m = re.exec(html))) {
        const href = m[1].replace('https://www.chiletrabajos.cl','');
        if (seen.has(href)) continue;
        seen.add(href);
        const slug = href.split('/').pop() || '';
        const idm = slug.match(/-(\d{5,})$/);
        const title = slug.replace(/-\d{5,}$/,'').replace(/-/g,' ').replace(/\b\w/g,c=>c.toUpperCase()).trim();
        if (!title || title.length < 6) continue;
        const link = 'https://www.chiletrabajos.cl' + href;
        if (existingLinks.has(normalizeLink(link))) continue;
        matches++;
        saveCandidate(makeCandidate({
          Cargo: title,
          Empresa: UNKNOWN,
          Fuente: source.name,
          'Fuente URL': page,
          'Link original': link,
          'Ubicación': 'Chile',
          Modalidad: UNKNOWN,
          Tipo: UNKNOWN,
          'Categoría': 'Informática/TI',
          Tags: 'chiletrabajos, chile, ti',
          'Resumen': UNKNOWN,
          'Salario': UNKNOWN,
          'Publicado': UNKNOWN,
          Notas: `Candidato ChileTrabajos (ID ${ (idm||[])[1] || 'No verificado' }). Verificar original, vigencia, requisitos y condiciones.`
        }));
      }
    }
    checks.push({ name: source.name, url: source.url, status: 'scanned', matches, note: 'HTML público ChileTrabajos (sin login)' });
  } catch (error) {
    checks.push({ name: source.name, url: source.url, status: 'error', matches, note: String(error.message || error).slice(0, 120) });
    errors.push({ name: source.name, url: source.url, status: 'error', error: String(error?.message || error) });
  }
}

async function scanRemoteOK(source) {
  const url = source.apiUrl || source.url;
  try {
    const response = await fetchWithTimeout(url);
    const json = await response.json();
    const jobs = Array.isArray(json) ? json.filter((x) => x && x.id) : [];
    let matches = 0;
    for (const job of jobs) {
      const location = String(job.location || '');
      const text = [job.position, job.company, location, ...(job.tags || [])].join(' ');
      const latam = isLatamOrWorldwide(text) || /worldwide|anywhere|global/i.test(location);
      if (!latam) continue;
      matches++;
      saveCandidate(makeCandidate({
        Cargo: String(job.position || UNKNOWN).trim(),
        Empresa: String(job.company || UNKNOWN).trim(),
        Fuente: source.name,
        'Fuente URL': source.url,
        'Link original': job.url || job.apply_url || UNKNOWN,
        Ubicación: location || 'Remote',
        Modalidad: 'Remoto',
        Tipo: UNKNOWN,
        'Categoría': Array.isArray(job.tags) ? job.tags[0] || UNKNOWN : UNKNOWN,
        Tags: Array.isArray(job.tags) ? job.tags.slice(0, 16).join(', ') : '',
        'Resumen': safeSummary(job.description) || UNKNOWN,
        'Salario': (job.salary_min || job.salary_max) ? [job.salary_min, job.salary_max].filter(Boolean).join('-') : UNKNOWN,
        'Publicado': job.date ? String(job.date).slice(0, 10) : (job.epoch ? new Date(job.epoch * 1000).toISOString().slice(0, 10) : UNKNOWN),
        Notas: 'Candidato de RemoteOK filtrado por ubicación/remoto global; no guardado como vacante verificada. Verificar original.'
      }));
    }
    checks.push({ name: source.name, url, status: 'scanned', returned: jobs.length, matches });
  } catch (error) { errors.push({ name: source.name, url, status: 'blocked', error: String(error?.message || error) }); }
}

async function scanArbeitnow(source) {
  const url = source.apiUrl || source.url;
  try {
    const response = await fetchWithTimeout(url);
    const json = await response.json();
    const jobs = Array.isArray(json.data) ? json.data : Array.isArray(json.jobs) ? json.jobs : [];
    let matches = 0;
    for (const job of jobs) {
      const location = String(job.location || '');
      const text = [job.title, job.company_name, location, ...(job.tags || [])].join(' ');
      const latam = isLatamOrWorldwide(text) || (job.remote && /worldwide|anywhere|global|americas|europe|latam/i.test(text));
      if (!latam) continue;
      matches++;
      saveCandidate(makeCandidate({
        Cargo: String(job.title || UNKNOWN).trim(),
        Empresa: String(job.company_name || UNKNOWN).trim(),
        Fuente: source.name,
        'Fuente URL': source.url,
        'Link original': job.url || UNKNOWN,
        Ubicación: location || 'Remote',
        Modalidad: job.remote ? 'Remoto' : normalizeModality(location),
        Tipo: Array.isArray(job.job_types) ? job.job_types.join(', ') : UNKNOWN,
        'Categoría': Array.isArray(job.tags) ? job.tags[0] || UNKNOWN : UNKNOWN,
        Tags: Array.isArray(job.tags) ? job.tags.slice(0, 16).join(', ') : '',
        'Resumen': safeSummary(job.description) || UNKNOWN,
        'Salario': UNKNOWN,
        'Publicado': job.created_at ? new Date(job.created_at * 1000).toISOString().slice(0, 10) : UNKNOWN,
        Notas: 'Candidato de Arbeitnow filtrado por ubicación/remoto; no guardado como vacante verificada. Verificar original.'
      }));
    }
    checks.push({ name: source.name, url, status: 'scanned', returned: jobs.length, matches });
  } catch (error) { errors.push({ name: source.name, url, status: 'blocked', error: String(error?.message || error) }); }
}
for (const source of sources) {
  if (source.enabled === false || source.scan === false || source.scan === 'manual' || source.scan === 'none') {
    checks.push({ name: source.name, url: source.url || '', status: 'manual', note: 'Fuente manual/deshabilitada para scan automático.' });
    continue;
  }
  if (source.scan === 'duoc') await scanDuoc(source);
  else if (source.scan === 'workday3m') await scanWorkday3m(source);
  else if (source.scan === 'remotive') await scanRemotive(source);
  else if (source.scan === 'jobicy') await scanJobicy(source);
  else if (source.scan === 'remoteok') await scanRemoteOK(source);
  else if (source.scan === 'arbeitnow') await scanArbeitnow(source);
  else if (source.scan === 'getonboard') await scanGetOnBoard(source);
  else if (source.scan === 'chiletrabajos') await scanChileTrabajos(source);
  else await checkUrl(source);
}

const uniqueCandidates = [...new Map(discovered.map((candidate) => [candidateKey(candidate), candidate])).values()];
const _all = [...storedCandidates.values()]
  .sort((a, b) => String(b['Última detección'] || b['Última detección'] || '').localeCompare(String(a['Última detección'] || a['Última detección'] || '')) || String(b['Primera detección'] || b['Primera detección'] || '').localeCompare(String(a['Primera detección'] || a['Primera detección'] || '')));
const _verified = _all.filter(c => c.VerificacionEstado);
const _pending = _all.filter(c => !c.VerificacionEstado).slice(0, Math.max(0, 450 - _verified.length));
const storedList = [..._verified, ..._pending];
const candidateData = {
  generatedAt: new Date().toISOString(),
  date: today,
  searchScope: 'all_jobs_including_unlabeled',
  source: 'GitHub Actions daily-scan',
  candidateCount: storedList.length,
  candidates: storedList
};
await writeFile(candidatesFile, JSON.stringify(candidateData, null, 2) + '\n');

const report = { generatedAt: new Date().toISOString(), date: today, mode: 'daily_candidate_scan', searchScope: 'all_jobs_including_unlabeled', verifiedJobsCount: existingJobs.length, verifiedJobsAdded: 0, verifiedJobsChanged: 0, matchRankingChanged: 0, contactsSent: 0, applicationsSent: 0, closedOrExpiredChanged: 0, testRecordsChanged: 0, newCandidates: uniqueCandidates.length, candidateCount: storedList.length, candidates: uniqueCandidates, checks, renderingChecks, rejectedOrBlocked: errors, existingLinkCount: existingLinks.size, instructions: ['No auto-postular. No contacto. No LinkedIn. No contacto automático.', 'Search all jobs and companies, including those without an inclusion label or inclusive channel. Absence of a label is not exclusion and is not No; keep Ley inclusión=No verificado until evidence.', 'Candidates are saved in data/candidates.json, not data/jobs.json. Candidate != verified. Verify original link + active + no duplicate + all conditions before separate verified update.', 'Match, Ranking, Porcentaje not auto-assigned; no auto re-ranking.', 'No verificado != cerrada ni expirada. Blocked/rendering/captcha/403/404/DNS/TLS/no_matching/source_conflict/query_limit/mcp_missing not closure.', 'Preserve originals, closed/expired Ranking=E Porcentaje=0, Cerrada, Expirada, Nº fila, Nº empresa. No test.', 'Review verified inclusion channels only from their official sources if chosen by a person; no automatic CV sending.'] };
await writeFile(`${outputDir}/${today}.json`, JSON.stringify(report, null, 2) + '\n');
const sourceReport = buildSourceReport({
  sources,
  candidates: storedList,
  checks,
  errors,
  renderingChecks,
  date: today,
  generatedAt: report.generatedAt
});
await writeFile(`${base}/data/source-report.json`, JSON.stringify(sourceReport, null, 2) + '\n');
const md = [`# Actualización diaria verificada — ${today}`, '', `Generado: ${report.generatedAt}`, '', '## Alcance', '', '- Todas las ofertas y empresas, incluidas las que no declaran inclusión ni están en canales inclusivos.', '- La ausencia de etiqueta no excluye; `Ley inclusión=No verificado` hasta evidencia.', '- Candidatos guardados en `data/candidates.json`; no se agregan a `data/jobs.json` sin verificación individual.', '', '## Resultado', '', `- Vacantes verificadas actuales: ${report.verifiedJobsCount}`, `- Novedades verificadas agregadas por este scan: 0`, `- Candidatos nuevos detectados en esta ejecución: ${uniqueCandidates.length}`, `- Candidatos guardados para revisión: ${storedList.length}`, `- Match/Ranking/Porcentaje modificados: 0`, `- Contactos enviados: 0`, `- Postulaciones enviadas: 0`, `- Cerrada/Expirada modificadas: 0`, `- Test records modificados: 0`, '', '## Candidatos detectados en esta ejecución (NO verificados)', '', ...(uniqueCandidates.length ? uniqueCandidates.map((c) => `- ${c.Cargo} — ${c.Empresa} — ${c.Fuente} — ${c['Link original']}`) : ['Sin candidatos nuevos en esta ejecución. Sin novedades verificadas.']), '', '## Bloqueos / errores (no son cerrada ni expirada)', '', ...(errors.length ? errors.map((e) => `- ${e.name || e.source || 'Fuente'}: ${e.status || 'blocked'} — ${e.url || ''}`) : ['Sin errores registrados.']), '', '## Fuentes revisadas', '', ...sources.map((s) => `- ${s.name}: ${s.url}`), '', '## Reglas', '', 'No inventar. No auto-postular. No contacto. No LinkedIn. No auto re-ranking. No salario/renta/salud/seguridad/traslado/alojamiento/viajes/licencia/ajustes/empleador legal/marca inventados. No borrar cerrada/expirada. `Ley inclusión=Sí` solo con evidencia + empleador + tamaño + regla + obligación + credencial + medida alternativa. No spam.', ''];
await writeFile(`${outputDir}/${today}.md`, md.join('\n'));
console.log(JSON.stringify({ report: `${outputDir}/${today}.md`, json: `${outputDir}/${today}.json`, candidatesFile, sourceReport: 'data/source-report.json', checks: checks.length, newCandidates: uniqueCandidates.length, candidatesStored: storedList.length, errors: errors.length, verifiedJobsAdded: 0 }, null, 2));
