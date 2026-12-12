import { mkdir, readFile, writeFile } from 'node:fs/promises';

const base = process.cwd();
const today = new Date().toISOString().slice(0, 10);
const out = `${base}/backups/${today}`;
await mkdir(out, { recursive: true });
const readJson = async (name) => JSON.parse(await readFile(`${base}/data/${name}.json`, 'utf8'));
const jobs = await readJson('jobs');
const companies = await readJson('companies');
const contacts = await readJson('contacts');
const candidateData = await readJson('candidates');
const sourceReport = await readJson('source-report');
const candidates = Array.isArray(candidateData) ? candidateData : (candidateData.candidates || []);
const unknown = 'No verificado';
const jobFields = ['Nº fila','Cargo','Empresa','Nº empresa','Empleador legal','Marca','Estado','Cerrada','Cerrada el','Motivo cierre','Modalidad','Ubicación','Turnos','Horas','Rotación','Seniority','Tipo','Salario','Renta','Fecha publicación','Fecha expira','Última revisión','Fuente','Fuente URL','Link original','ID oferta','Postulantes','Requisitos','Keywords','CV versión','Próximo paso','Notas','Ajustes razonables','Ley inclusión','Licencia requerida','Movilidad propia','Match con perfil','Ranking','Familia de cargo','Porcentaje ingreso','Salud','Seguridad','Traslado','Alojamiento','Viajes'];
const companyFields = Object.keys(companies[0] || {});
const contactFields = Object.keys(contacts[0] || {});
const candidateFields = ['Cargo','Empresa','Fuente','Fuente URL','Link original','Ubicación','Modalidad','Tipo','Salario','Publicado','Estado','Ley inclusión','Match con perfil','Ranking','Porcentaje ingreso','Primera detección','Última detección','Notas'];
const csvCell = (value) => `"${String(value ?? unknown).replace(/\r?\n/g, ' ').replace(/"/g, '""')}"`;
const csv = (fields, rows) => [fields, ...rows.map((row) => fields.map((field) => row[field] ?? unknown))].map((row) => row.map(csvCell).join(',')).join('\r\n');
const mdCell = (value) => String(value ?? unknown).replace(/\|/g, '\\|').replace(/\r?\n/g, ' ');
const markdown = `# Respaldo Empleo Tracker — ${today}\n\nVacantes verificadas: ${jobs.length}. Candidatos diarios sin verificar: ${candidates.length}. Sin inventar. Sin auto-postular. Sin contacto. No auto re-ranking. Cerrada/Expirada/Descartada Ranking=E Porcentaje=0.\n\n${jobFields.map((f) => `- ${f}`).join('\n')}\n\n| Nº | Cargo | Empresa | Match | Ranking | Pct | Familia | Estado | Modalidad | Ubicación | Salario | Ley inclusión | Link original |\n|---:|---|---|---|---|---:|---|---|---|---|---|---|---|\n${jobs.map((j) => `| ${mdCell(j['Nº fila'])} | ${mdCell(j.Cargo)} | ${mdCell(j.Empresa)} | ${mdCell(j['Match con perfil'])} | ${mdCell(j.Ranking)} | ${mdCell(j['Porcentaje ingreso'])} | ${mdCell(j['Familia de cargo'])} | ${mdCell(j.Estado)} | ${mdCell(j.Modalidad)} | ${mdCell(j.Ubicación)} | ${mdCell(j.Salario)} | ${mdCell(j['Ley inclusión'])} | ${mdCell(j['Link original'])} |`).join('\n')}\n\nCandidatos sin verificar: separados en candidates.json/candidates.csv; no son vacantes verificadas ni reciben match/ranking.\n`;

await Promise.all([
  writeFile(`${out}/jobs.json`, JSON.stringify(jobs, null, 2) + '\n'),
  writeFile(`${out}/companies.json`, JSON.stringify(companies, null, 2) + '\n'),
  writeFile(`${out}/contacts.json`, JSON.stringify(contacts, null, 2) + '\n'),
  writeFile(`${out}/candidates.json`, JSON.stringify(candidateData, null, 2) + '\n'),
  writeFile(`${out}/source-report.json`, JSON.stringify(sourceReport, null, 2) + '\n'),
  writeFile(`${out}/jobs.csv`, '\ufeff' + csv(jobFields, jobs)),
  writeFile(`${out}/companies.csv`, '\ufeff' + csv(companyFields, companies)),
  writeFile(`${out}/contacts.csv`, '\ufeff' + csv(contactFields, contacts)),
  writeFile(`${out}/candidates.csv`, '\ufeff' + csv(candidateFields, candidates)),
  writeFile(`${out}/jobs.md`, markdown),
  writeFile(`${out}/Final_Table.md`, markdown),
  writeFile(`${out}/Final_Table_Short.md`, markdown)
]);
console.log(out);
