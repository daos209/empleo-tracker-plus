import fs from 'node:fs';
import { mkdir, readFile, writeFile } from 'node:fs/promises';

const base = process.cwd();
const today = new Date().toISOString().slice(0, 10);
const sources = JSON.parse(await readFile(`${base}/data/sources.json`, 'utf8'));
const existingJobs = JSON.parse(await readFile(`${base}/data/jobs.json`, 'utf8'));
const existingLinks = new Set(existingJobs.map((j) => normalizeLink(j['Link original'])).filter(Boolean));
const outputDir = `${base}/reports/daily`;
await mkdir(outputDir, { recursive: true });

const candidates = [];
const checks = [];
const errors = [];
const renderingChecks = [];

function normalizeLink(value) {
  if (!value || value === 'No verificado') return '';
  try { const url = new URL(String(value)); url.hash = ''; return url.toString().replace(/\/$/, ''); } catch { return String(value).trim(); }
}

function match3m(value) { return /(?:^|[^a-z0-9])3m(?:$|[^a-z0-9])/i.test(String(value || '')); }
function matchChile(value) { return /(?:^|[\s",])CL(?:[\s",]|$)|Chile|Santiago|Providencia|cl-/i.test(String(value || '')); }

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
    renderingChecks.push({ name, url: source.url, status: renderingDetected ? 'rendering' : 'checked_initial_html', note: 'Listado DuocLaboral puede requerir navegador; /jobs/search revisado separado. No closure inference.' });
  } catch (error) { errors.push({ name, url: source.url, status: 'blocked', error: String(error?.message || error) }); }

  let type = '0';
  try { type = new URL(source.url).searchParams.get('Search[jobOfferType]') || '0'; } catch {}
  const apiUrl = `https://duoclaboral.cl/jobs/search?Search%5BjobOfferType%5D=${encodeURIComponent(type)}`;
  try {
    const response = await fetchWithTimeout(apiUrl);
    const jobs = await response.json();
    checks.push({ name: `${name} /jobs/search`, url: apiUrl, status: response.ok ? 'reachable' : 'blocked', returned: Array.isArray(jobs) ? jobs.length : 0 });
    if (Array.isArray(jobs)) {
      for (const item of jobs) {
        if (!match3m(`${item.name} ${item.company}`)) continue;
        const link = item.showUrl ? new URL(item.showUrl, 'https://duoclaboral.cl').toString() : source.url;
        const normalized = normalizeLink(link);
        if (existingLinks.has(normalized)) continue;
        candidates.push({ source: name, kind: 'candidate_unverified', Cargo: item.name || 'No verificado', Empresa: item.company || 'No verificado', 'Link original': link, Estado: 'No verificado', 'Match con perfil': 'No evaluado', Ranking: 'No verificado', 'Porcentaje ingreso': null, 'Familia de cargo': 'No evaluado', 'Última revisión': today, Notas: 'Candidato autodescubierto; verificar original, vigencia, requisitos, condiciones, duplicado, match; no auto-postular.' });
      }
    }
  } catch (error) { errors.push({ name, url: apiUrl, status: 'blocked', error: String(error?.message || error) }); }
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
        if (!existingLinks.has(normalizeLink(link))) candidates.push({ source: name, kind: 'candidate_unverified', Cargo: item.title || 'No verificado', Empresa: '3M', 'Link original': link, Estado: 'No verificado', 'Match con perfil': 'No evaluado', Ranking: 'No verificado', 'Porcentaje ingreso': null, 'Familia de cargo': 'No evaluado', 'Última revisión': today, Notas: 'Candidato 3M; verificar original, Chile, vigencia, requisitos, condiciones, duplicado, match. No auto-postular.' });
      }
      if (!postings.length) break;
      offset += 20;
      pages += 1;
      if (pages > 60) break;
    }
    checks.push({ name, url, status: 'scanned', reportedTotal, scanned, pages, matches, note: matches.length ? 'Revisar original + verificación completa.' : 'Sin matches Chile/CL/Santiago/Providencia en scan actual. No prueba que 3M no tenga vacante; revisar navegador/original. No closure.' });
  } catch (error) { errors.push({ name, url, status: 'blocked', error: String(error?.message || error), scanned, reportedTotal }); }
}

for (const source of sources) {
  if (source.scan === 'duoc') await scanDuoc(source);
  else if (source.scan === 'workday3m') await scanWorkday3m(source);
  else await checkUrl(source);
}

const uniqueCandidates = [...new Map(candidates.map((c) => [normalizeLink(c['Link original']) || `${c.Empresa}-${c.Cargo}`, c])).values()];
const report = { generatedAt: new Date().toISOString(), date: today, mode: 'daily_verified_scan_candidates_only', searchScope: 'all_jobs_including_unlabeled', verifiedJobsCount: existingJobs.length, verifiedJobsAdded: 0, verifiedJobsChanged: 0, matchRankingChanged: 0, contactsSent: 0, applicationsSent: 0, closedOrExpiredChanged: 0, testRecordsChanged: 0, checks, renderingChecks, candidates: uniqueCandidates, rejectedOrBlocked: errors, existingLinkCount: existingLinks.size, instructions: ['No auto-postular. No contacto. No LinkedIn. No contacto automático.', 'Search all jobs and companies, including those without an inclusion label or inclusive channel. Absence of a label is not exclusion and is not No; keep Ley inclusión=No verificado until evidence.', 'Candidate != verified. Verify original link + active + no duplicate + all conditions before separate verified update.', 'Match, Ranking, Porcentaje not auto-assigned; no auto re-ranking.', 'No verificado != cerrada ni expirada. Blocked/rendering/captcha/403/404/DNS/TLS/no_matching/source_conflict/query_limit/mcp_missing not closure.', 'Preserve originals, closed/expired Ranking=E Porcentaje=0, Cerrada, Expirada, Nº fila, Nº empresa. No test.', 'Review verified inclusion channels only from their official sources if chosen by a person; no automatic CV sending.'] };
await writeFile(`${outputDir}/${today}.json`, JSON.stringify(report, null, 2) + '\n');
const md = [`# Actualización diaria verificada — ${today}`, '', `Generado: ${report.generatedAt}`, '', '## Alcance', '', '- Todas las ofertas y empresas, incluidas las que no declaran inclusión ni están en canales inclusivos.', '- La ausencia de etiqueta no excluye; `Ley inclusión=No verificado` hasta evidencia.', '', '## Resultado', '', `- Vacantes verificadas actuales: ${report.verifiedJobsCount}`, `- Novedades verificadas agregadas por este scan: 0`, `- Candidatos no verificados: ${uniqueCandidates.length}`, `- Match/Ranking/Porcentaje modificados: 0`, `- Contactos enviados: 0`, `- Postulaciones enviadas: 0`, `- Cerrada/Expirada modificadas: 0`, `- Test records modificados: 0`, '', '## Candidatos para revisión individual (NO verificados)', '', ...(uniqueCandidates.length ? uniqueCandidates.map((c) => `- ${c.Cargo} — ${c.Empresa} — ${c['Link original']}`) : ['Sin candidatos nuevos en scan automático. Sin novedades verificadas.']), '', '## Bloqueos / errores (no son cerrada ni expirada)', '', ...(errors.length ? errors.map((e) => `- ${e.name || e.source || 'Fuente'}: ${e.status || 'blocked'} — ${e.url || ''}`) : ['Sin errores registrados.']), '', '## Fuentes revisadas', '', ...sources.map((s) => `- ${s.name}: ${s.url}`), '', '## Reglas', '', 'No inventar. No auto-postular. No contacto. No LinkedIn. No auto re-ranking. No salario/renta/salud/seguridad/traslado/alojamiento/viajes/licencia/ajustes/empleador legal/marca inventados. No borrar cerrada/expirada. `Ley inclusión=Sí` solo con evidencia + empleador + tamaño + regla + obligación + credencial + medida alternativa. No spam.', ''];
await writeFile(`${outputDir}/${today}.md`, md.join('\n'));
console.log(JSON.stringify({ report: `${outputDir}/${today}.md`, json: `${outputDir}/${today}.json`, checks: checks.length, candidates: uniqueCandidates.length, errors: errors.length, verifiedJobsAdded: 0 }, null, 2));
