import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const base = process.cwd();
const readJson = (path) => JSON.parse(fs.readFileSync(`${base}/${path}`, 'utf8'));

function matchesSourceName(item, name) {
  const actual = String(item?.name || '');
  return actual === name || actual.startsWith(`${name} /`) || actual.startsWith(`${name} ��`) || actual.startsWith(`${name} (`);
}

function classifyAccess(source, status) {
  const scan = String(source.scan || 'http').toLowerCase();
  const url = String(source.url || '').toLowerCase();
  const name = String(source.name || '').toLowerCase();
  if (name.includes('linkedin')) return { accessMode: 'manual_only', action: 'No automatizar (ToS/anti-bot/login; solo URL manual)' };
  if (status === 'rendering' || scan === 'duoc' || scan === 'render') return { accessMode: 'js_render', action: 'Manual o extractor con navegador ya permitido; no evadir anti-bot' };
  if (status === 'error') return { accessMode: 'blocked_or_unstable', action: 'Revisar manualmente; no evadir 403/CAPTCHA/login' };
  if (scan === 'manual' || scan === 'none' || source.enabled === false) return { accessMode: 'manual', action: 'Revisión manual por link (bloqueo/JS/login/inestable o deshabilitada).' };
  if (['getonboard','remotive','jobicy','remoteok','arbeitnow','himalayas','api'].includes(scan) || url.includes('/api') || url.endsWith('.json')) {
    return { accessMode: 'api_publica', action: 'Automatizable (API pública, con rate limit)' };
  }
  if (scan === 'rss' || url.includes('rss') || url.includes('feed')) return { accessMode: 'rss_publico', action: 'Automatizable (RSS público, con rate limit)' };
  return { accessMode: 'html_publico', action: 'Automatizable con cuidado (HTML público, rate limit; si aparece 403/CAPTCHA/login pasar a manual)' };
}

export function buildSourceReport({ sources, candidates, checks = [], errors = [], renderingChecks = [], date = null, generatedAt = null }) {
  const sourceList = Array.isArray(sources) ? sources : [];
  const candidateList = Array.isArray(candidates) ? candidates : [];
  const rows = sourceList.map((source) => {
    const name = source.name;
    const sourceChecks = checks.filter((item) => matchesSourceName(item, name));
    const sourceErrors = errors.filter((item) => matchesSourceName(item, name));
    const sourceRendering = renderingChecks.filter((item) => matchesSourceName(item, name));
    const sourceCandidates = candidateList.filter((candidate) => {
      const actual = String(candidate.Fuente || '');
      return actual === name || actual.startsWith(`${name} ��`) || actual.startsWith(`${name} (`);
    });
    const blocked = sourceErrors.filter((item) => /blocked|not_found|DNS|TLS|http_|captcha|rendering/i.test(String(item.status || item.error || ''))).length;
    const status = sourceErrors.length ? 'error' : sourceRendering.length ? 'rendering' : sourceChecks.length ? 'ok' : 'not_checked';
    const access = classifyAccess(source, status);
    return {
      name,
      url: source.url || '',
      scan: source.scan || 'http',
      candidates: sourceCandidates.length,
      checks: sourceChecks.length,
      errors: sourceErrors.length,
      blocked,
      rendering: sourceRendering.length,
      lastRun: date,
      lastOk: status === 'ok' ? date : null,
      lastError: status === 'error' ? (String(sourceErrors[0]?.status || sourceErrors[0]?.error || 'error')) : null,
      lastCount: sourceCandidates.length,
      status,
      ...access
    };
  });
  const summary = {
    total: rows.length,
    withCandidates: rows.filter((row) => row.candidates > 0).length,
    withErrors: rows.filter((row) => row.errors > 0).length,
    blocked: rows.filter((row) => row.blocked > 0).length,
    rendering: rows.filter((row) => row.rendering > 0).length,
    byAccessMode: rows.reduce((acc, row) => { acc[row.accessMode] = (acc[row.accessMode] || 0) + 1; return acc; }, {})
  };
  return {
    generatedAt: generatedAt || new Date().toISOString(),
    date,
    candidateCount: candidateList.length,
    summary,
    sources: rows
  };
}

export function sourceReportFromFiles() {
  const sources = readJson('data/sources.json');
  const candidateData = readJson('data/candidates.json');
  const dir = `${base}/reports/daily`;
  let latest = {};
  try {
    const files = fs.readdirSync(dir).filter((file) => file.endsWith('.json')).sort();
    if (files.length) latest = readJson(`reports/daily/${files[files.length - 1]}`);
  } catch {}
  return buildSourceReport({
    sources,
    candidates: candidateData.candidates || [],
    checks: latest.checks || [],
    errors: latest.rejectedOrBlocked || [],
    renderingChecks: latest.renderingChecks || [],
    date: candidateData.date || latest.date || null,
    generatedAt: candidateData.generatedAt || latest.generatedAt || null
  });
}

if (import.meta.url === pathToFileURL(process.argv[1] || '').href) {
  const report = sourceReportFromFiles();
  fs.writeFileSync(`${base}/data/source-report.json`, JSON.stringify(report, null, 2) + '\n');
  fs.writeFileSync(`${base}/data/source-report.js`, 'window.EMPLEO_SOURCE_REPORT = ' + JSON.stringify(report, null, 2) + ';\n');
  console.log(JSON.stringify({ file: 'data/source-report.json', date: report.date, sources: report.sources.length, candidates: report.candidateCount, errors: report.summary.withErrors, byAccessMode: report.summary.byAccessMode }, null, 2));
}
