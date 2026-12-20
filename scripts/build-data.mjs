import fs from 'node:fs';
import crypto from 'node:crypto';

const base = process.cwd();
const readJson = (name) => JSON.parse(fs.readFileSync(`${base}/data/${name}.json`, 'utf8'));
const write = (name, globalName, value) => fs.writeFileSync(`${base}/data/${name}.js`, `window.${globalName} = ${JSON.stringify(value, null, 2)};\n`);

const updateIndexCacheBust = () => {
  const indexPath = `${base}/index.html`;
  let html = fs.readFileSync(indexPath, 'utf8');
  const assets = [
    'styles.css',
    'app.js',
    'data/jobs.js',
    'data/companies.js',
    'data/contacts.js',
    'data/candidates.js',
    'data/source-report.js',
    'data/status.js'
  ];
  const hash = crypto.createHash('sha1');
  for (const asset of assets) hash.update(fs.readFileSync(`${base}/${asset}`));
  const version = hash.digest('hex').slice(0, 10);
  for (const asset of assets) {
    const escaped = asset.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
    html = html.replace(new RegExp(`(${escaped})\\?v=[^"']+`, 'g'), `$1?v=${version}`);
  }
  fs.writeFileSync(indexPath, html);
  return version;
};

const jobs = readJson('jobs');
const companies = readJson('companies');
const contacts = readJson('contacts');
const candidateData = readJson('candidates');
const sourceReport = readJson('source-report');
const status = readJson('status');
write('jobs', 'EMPLEO_JOBS', jobs);
write('companies', 'EMPLEO_COMPANIES', companies);
write('contacts', 'EMPLEO_CONTACTS', contacts);
write('candidates', 'EMPLEO_CANDIDATES', candidateData);
write('source-report', 'EMPLEO_SOURCE_REPORT', sourceReport);
write('status', 'EMPLEO_STATUS', status);
const cacheVersion = updateIndexCacheBust();
const pendingCandidates = (candidateData.candidates || []).filter(c => {
  if (String(c?.EstadoCandidato || '').toLowerCase() === 'promovido') return false;
  const er = String(c?.EstadoRevision || '').toLowerCase();
  if (er.includes('descart') || er.includes('revisado') || er.includes('promov')) return false;
  return true;
}).length;
console.log(`${jobs.length} vacantes · ${companies.length} empresas · ${contacts.length} contactos · ${pendingCandidates} candidatos nuevos (${candidateData.candidates?.length || 0} historial) · ${sourceReport.sources?.length || 0} fuentes · ${status.percentage}% listo (cache v=${cacheVersion})`);
