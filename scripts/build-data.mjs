import fs from 'node:fs';

const base = process.cwd();
const readJson = (name) => JSON.parse(fs.readFileSync(`${base}/data/${name}.json`, 'utf8'));
const write = (name, globalName, value) => fs.writeFileSync(`${base}/data/${name}.js`, `window.${globalName} = ${JSON.stringify(value, null, 2)};\n`);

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
console.log(`${jobs.length} vacantes · ${companies.length} empresas · ${contacts.length} contactos · ${candidateData.candidates?.length || 0} candidatos · ${sourceReport.sources?.length || 0} fuentes · ${status.percentage}% listo`);
