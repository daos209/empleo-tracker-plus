import fs from 'node:fs';
import { pathToFileURL } from 'node:url';

const base = process.cwd();
const readJson = (path) => JSON.parse(fs.readFileSync(`${base}/${path}`, 'utf8'));

function matchesSourceName(item, name) {
  const actual = String(item?.name || '');
  return actual === name || actual.startsWith(`${name} /`) || actual.startsWith(`${name} ·`) || actual.startsWith(`${name} (`);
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
      return actual === name || actual.startsWith(`${name} ·`) || actual.startsWith(`${name} (`);
    });
    const blocked = sourceErrors.filter((item) => /blocked|not_found|DNS|TLS|http_|captcha|rendering/i.test(String(item.status || item.error || ''))).length;
    const status = sourceErrors.length ? 'error' : sourceRendering.length ? 'rendering' : sourceChecks.length ? 'ok' : 'not_checked';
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
      status
    };
  });
  const summary = {
    total: rows.length,
    withCandidates: rows.filter((row) => row.candidates > 0).length,
    withErrors: rows.filter((row) => row.errors > 0).length,
    blocked: rows.filter((row) => row.blocked > 0).length,
    rendering: rows.filter((row) => row.rendering > 0).length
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
  console.log(JSON.stringify({ file: 'data/source-report.json', date: report.date, sources: report.sources.length, candidates: report.candidateCount, errors: report.summary.withErrors }, null, 2));
}
