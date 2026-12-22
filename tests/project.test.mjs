import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';

const base = process.cwd();
const readJson = (path) => JSON.parse(readFileSync(`${base}/${path}`, 'utf8'));
const jobs = readJson('data/jobs.json');
const companies = readJson('data/companies.json');
const contacts = readJson('data/contacts.json');
const candidateData = readJson('data/candidates.json');
const readiness = readJson('data/status.json');
const closed = ['Cerrada', 'Expirada', 'Descartada'];

test('Vacantes verificadas, Nº fila contiguo, sin duplicar Link original', () => {
  assert.equal(jobs.length, 250);
  const nums = jobs.map((j) => j['Nº fila']).sort((a, b) => a - b);
  assert.deepEqual(nums, Array.from({ length: 250 }, (_, i) => i + 1));
  const links = jobs.map((j) => j['Link original']).filter((x) => x && x !== 'No verificado');
  assert.equal(new Set(links).size, links.length);
  for (const field of ['Cargo','Empresa','Estado','Modalidad','Ubicación','Turnos','Horas','Rotación','Seniority','Tipo','Salario','Fecha publicación','Fecha expira','Última revisión','Fuente','Link original','ID oferta','Postulantes','Requisitos','Keywords','CV versión','Próximo paso','Notas','Ajustes razonables','Ley inclusión','Licencia requerida','Match con perfil','Ranking','Familia de cargo','Porcentaje ingreso','Renta','Salud','Seguridad','Traslado','Alojamiento','Viajes','Empleador legal','Marca','Fuente URL','Nº empresa']) assert.ok(jobHasField(field), field);
});

function jobHasField(field) { return jobs.every((job) => Object.hasOwn(job, field)); }

test('Match, Ranking, Familia, Porcentaje válidos; no inventar; no auto re-ranking cerrada/expirada', () => {
  const match = ['Alto','Medio','Bajo','No evaluado'];
  const ranking = ['A','B','C','D','E'];
  const familia = ['TI','Adyacente','No TI','No evaluado'];
  for (const job of jobs) {
    assert.ok(match.includes(job['Match con perfil']), `Match ${job['Nº fila']}`);
    assert.ok(ranking.includes(job.Ranking), `Ranking ${job['Nº fila']}`);
    assert.ok(familia.includes(job['Familia de cargo']), `Familia ${job['Nº fila']}`);
    assert.equal(typeof job['Porcentaje ingreso'], 'number', `Porcentaje type ${job['Nº fila']}`);
    assert.ok(Number.isFinite(job['Porcentaje ingreso']) && job['Porcentaje ingreso'] >= 0 && job['Porcentaje ingreso'] <= 100, `Porcentaje ${job['Nº fila']}`);
    assert.ok(['Sí','No','No verificado','No aplica'].includes(job['Ley inclusión']));
    if (closed.includes(job.Estado) || job.Cerrada || job.Estado === 'Expirada' || job.Estado === 'Cerrada') { assert.equal(job.Ranking, 'E'); assert.equal(job['Porcentaje ingreso'], 0); }
    if (job.Estado === 'Expirada') assert.equal(job.Estado, 'Expirada');
    if (job.Estado === 'Cerrada') assert.equal(job.Cerrada, true);
    assert.ok(!/^(test|prueba|dummy)(\s|$)/i.test(job.Cargo || ''));
  }
});

test('474 empresas, N empresa contiguo 1-474', () => {
  assert.equal(companies.length, 474);
  const nums = companies.map((c) => c['Nº empresa']).sort((a, b) => a - b);
  assert.deepEqual(nums, Array.from({ length: 474 }, (_, i) => i + 1));
});

test('Contactos no autoenviados; canales inclusivos verificados con fuente y correo', () => {
  assert.ok(contacts.every((c) => c.ContactoEnviado !== true));
  const channels = contacts.filter((c) => c.TipoContacto === 'Canal inclusivo');
  assert.equal(channels.length, 9);
  const expected = new Map([
    ['Fundación Descúbreme', 'contacto@descubreme.cl'],
    ['Fundación Empleos Inclusivos', 'contacto@empleosinclusivos.com'],
    ['Fundación Neo Inclusión / Empleos Nexo', 'contacto@fundacionneoinclusion.cl'],
    ['Fundación Wazú', 'hola@fundacionwazu.cl'],
    ['Fundación Emplea', 'activacionlaboral@fundacionemplea.cl'],
    ['ExpoInclusión / Incluye Laboral', 'contacto@expoinclusion.cl'],
    ['OMIL Ñuñoa - Inclusión Laboral', 'omil@nunoa.cl'],
    ["Teletón O'Higgins (Instituto / ULAB)", 'ohiggins@teleton.cl'],
    ["Teletón Santiago (Instituto / ULAB)", 'santiago@teleton.cl']
  ]);
  for (const [name, email] of expected) {
    const channel = channels.find((c) => c.Empresa === name);
    assert.ok(channel, name);
    assert.equal(channel.Correo, email, name);
    assert.match(channel.FuenteURL, /^https:\/\//, name);
    assert.equal(channel.LeyInclusion, 'No verificado', name);
    assert.equal(channel.Match, 'No evaluado', name);
    assert.equal(channel.ContactoEnviado, false, name);
    assert.ok(!String(channel.ContactoRRHH).includes('@'), name);
    assert.ok(String(channel.Requisitos).length > 20, name);
    assert.ok(String(channel.UsoCorreo).length > 20, name);
  }
  assert.equal(new Set(channels.map((c) => c.Correo)).size, channels.length);
  const omil = channels.find((c) => c.Empresa === 'OMIL Ñuñoa - Inclusión Laboral');
  assert.doesNotMatch(omil.Requisitos, /cédula/i);
  assert.match(omil.Requisitos, /Bolsa Nacional de Empleo/);
  assert.equal(channels.find((c) => c.Empresa === 'Fundación Emplea').Región, 'No verificado');
  const fundation = channels.find((c) => c.Empresa === 'Fundación Descúbreme');
  assert.match(fundation.FuenteURL, /https:\/\/www\.descubreme\.cl\/quiero-trabajar\//);
});

test('Búsqueda amplia incluye ofertas sin etiqueta de inclusión', () => {
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const prompt = readFileSync(`${base}/automation/daily-update-prompt.txt`, 'utf8');
  const readme = readFileSync(`${base}/README.md`, 'utf8');
  const daily = readFileSync(`${base}/scripts/daily-scan.mjs`, 'utf8');
  assert.match(html, /Todas \(incluye sin etiqueta\)/);
  assert.match(html, /data-preset.*inclusion-unverified/);
  assert.match(html, /todas las ofertas y empresas/i);
  assert.match(html, /Ley inclusión=No verificado<\/strong> no excluye/);
  assert.match(app, /inclusion-unverified/);
  assert.match(prompt, /sin etiqueta o canal de inclusión/i);
  assert.match(prompt, /No usar inclusión como filtro obligatorio/i);
  assert.match(prompt, /sin añadir “inclusión” a la query/i);
  assert.match(prompt, /La ausencia de etiqueta no excluye/i);
  assert.match(readme, /aunque no declaren inclusión/i);
  assert.match(daily, /all_jobs_including_unlabeled/);
});

test('Candidatos diarios separados de vacantes y sin verificar', () => {
  assert.ok(Array.isArray(candidateData.candidates), 'candidates array');
  assert.equal(candidateData.searchScope, 'all_jobs_including_unlabeled');
  for (const candidate of candidateData.candidates) {
    for (const field of ['Cargo', 'Empresa', 'Fuente', 'Fuente URL', 'Link original', 'Estado', 'Ley inclusión', 'Match con perfil']) assert.ok(Object.hasOwn(candidate, field), field);
    assert.equal(candidate['Estado'], 'Candidato sin verificar');
    assert.equal(candidate['Ley inclusión'], 'No verificado');
    assert.equal(candidate['Match con perfil'], 'No evaluado');
    assert.equal(candidate.Ranking, 'No verificado');
    assert.equal(candidate['Porcentaje ingreso'], null);
    assert.ok(!/^(test|prueba|dummy)(\s|$)/i.test(candidate.Cargo || ''));
    assert.doesNotMatch(JSON.stringify(candidate), /daniel\.ordenes\.v01@gmail\.com|\+56\s*9\s*2004\s*7210/i);
    assert.doesNotMatch(JSON.stringify(candidate), /[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,}/i);
    assert.doesNotMatch(JSON.stringify(candidate), /\+\d{1,3}[\s.-]?\(?\d{2,4}\)?[\s.-]?\d{3,4}[\s.-]?\d{3,4}/);
  }
});

test('Nuevos hallazgos retirado de la UI; scan legado solo manual y sin auto-publicar', () => {
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const workflow = readFileSync(`${base}/.github/workflows/daily-scan.yml`, 'utf8');
  for (const id of ['candidate-stats', 'refresh-candidates', 'run-live-search', 'run-full-search', 'candidate-search', 'candidate-only-new', 'candidate-list', 'candidate-live-status']) {
    assert.doesNotMatch(html, new RegExp(`id="${id}"`), `la UI legada no debe incluir ${id}`);
  }
  assert.doesNotMatch(html, /Nuevos hallazgos|data-subtab="nuevos"|subtab-nuevos/i);
  assert.doesNotMatch(html, /data\/candidates\.js/);
  assert.match(workflow, /workflow_dispatch/);
  assert.doesNotMatch(workflow, /^\s*schedule:/m);
  assert.doesNotMatch(workflow, /cron:/);
  assert.match(workflow, /contents: write/);
  assert.match(workflow, /pull-requests: write/);
  assert.match(workflow, /create-pull-request/);
  assert.match(workflow, /data\/candidates\.json/);
  assert.doesNotMatch(workflow, /git push origin main/);
  assert.doesNotMatch(workflow, /deploy-pages/);
});

test('Actions vigentes, Node 24 y plan de cierre 100% documentado', () => {
  const daily = readFileSync(`${base}/.github/workflows/daily-scan.yml`, 'utf8');
  const pages = readFileSync(`${base}/.github/workflows/pages.yml`, 'utf8');
  for (const workflow of [daily, pages]) {
    assert.match(workflow, /actions\/checkout@v7/);
    assert.match(workflow, /actions\/setup-node@v7/);
    assert.match(workflow, /node-version:.*24/);
    assert.doesNotMatch(workflow, /actions\/checkout@v[456]|actions\/setup-node@v[456]/);
  }
  assert.match(pages, /actions\/configure-pages@v6/);
  assert.match(pages, /actions\/upload-pages-artifact@v5/);
  assert.match(pages, /actions\/deploy-pages@v5/);
  assert.match(daily, /create-pull-request@v8/);
  assert.match(daily, /actions\/upload-artifact@v7/);
  assert.ok(existsSync(`${base}/docs/PLAN-DE-AVANCE.md`));
  const plan = readFileSync(`${base}/docs/PLAN-DE-AVANCE.md`, 'utf8');
  const readme = readFileSync(`${base}/README.md`, 'utf8');
  assert.match(plan, /100 %/);
  assert.match(plan, /P0/);
  assert.match(plan, /Definition of Done/i);
  assert.match(plan, /bucle/i);
  assert.match(readme, /PLAN-DE-AVANCE\.md/);
});

test('README breve y documentación detallada separada', () => {
  const readme = readFileSync(`${base}/README.md`, 'utf8');
  assert.ok(readme.length < 8000, `README demasiado largo: ${readme.length}`);
  const docs = ['ESTADO.md', 'PLAN-V1.1.md', 'INSTALACION.md', 'GUIA-DE-USO.md', 'REGLAS-DE-DATOS.md', 'DATOS-Y-RESPALDO.md'];
  for (const doc of docs) {
    assert.ok(existsSync(`${base}/docs/${doc}`), doc);
    assert.match(readme, new RegExp(`docs/${doc.replace('.', '\\.')}`), doc);
  }
  assert.match(readme, /Documentación/);
  assert.match(readme, /PLAN-DE-AVANCE\.md/);
});

test('Panel de estado y listo para uso consistente', () => {
  const statusDoc = readFileSync(`${base}/docs/ESTADO.md`, 'utf8');
  const readme = readFileSync(`${base}/README.md`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const app = readFileSync(`${base}/app.js`, 'utf8');
  assert.equal(readiness.ready, true);
  assert.equal(readiness.percentage, 100);
  assert.equal(readiness.version, 'v1.1.0');
  assert.equal(readiness.p0, '6/6');
  assert.equal(readiness.tests, '19/19');
  assert.equal(readiness.previous.version, 'v1.0.0');
  assert.equal(readiness.previous.percentage, 100);
  assert.match(statusDoc, /Listo para uso.*100 %/);
  assert.match(statusDoc, /6 \/ 6 P0/);
  assert.match(statusDoc, /19\/19/);
  assert.match(statusDoc, /450/);
  assert.match(statusDoc, /v1\.0\.0/);
  assert.match(statusDoc, /PLAN-V1\.1\.md/);
  assert.match(readme, /Listo para uso.*100 %/);
  assert.match(readme, /docs\/ESTADO\.md/);
  assert.match(readme, /PLAN-V1\.1\.md/);
  assert.match(html, /id=\"readiness\"[^>]*hidden/, 'readiness hidden');
  assert.match(html, /data\/status\.js/);
  assert.match(app, /renderReadiness/);
  assert.match(app, /EMPLEO_STATUS/);
  assert.match(app, /status\.previous/);
  assert.ok(existsSync(`${base}/data/status.js`));
  assert.ok(existsSync(`${base}/docs/PLAN-V1.1.md`));
});

test('Filtros de vacantes guardados sin datos personales', () => {
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  for (const id of ['save-filters', 'filters-status']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(app, /FILTER_STORAGE_KEY/);
  assert.match(app, /FILTER_SELECT_IDS/);
  assert.match(app, /saveFilterState/);
  assert.match(app, /loadFilterState/);
  assert.match(app, /clearFilterState/);
  assert.doesNotMatch(app, /FILTER_SELECT_IDS\s*=\s*\[[^\]]*'search'/);
  assert.doesNotMatch(app, /FILTER_SELECT_IDS\s*=\s*\[[^\]]*'ubicacion'/);
});

test('Reporte de fuentes en su propio panel y sin exportación de candidatos en la UI', () => {
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const report = readJson('data/source-report.json');
  const sources = readJson('data/sources.json');
  for (const id of ['source-report', 'source-report-stats']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.doesNotMatch(html, /id="export-candidates"/);
  assert.match(app, /EMPLEO_SOURCE_REPORT/);
  assert.match(app, /function renderSourceReport/);
  assert.match(html, /data\/source-report\.js/);
  assert.ok(Array.isArray(report.sources) && report.sources.length > 0);
  assert.equal(report.sources.length, sources.length);
  for (const field of ['name', 'url', 'scan', 'candidates', 'checks', 'errors', 'blocked', 'rendering', 'lastRun', 'status']) assert.ok(Object.hasOwn(report.sources[0], field), field);
  assert.ok(report.summary && Number.isFinite(report.summary.total));
});

test('Accesibilidad y móvil: foco, teclado y tarjetas', () => {
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const css = readFileSync(`${base}/styles.css`, 'utf8');
  assert.match(html, /id="contenido" tabindex="-1"/);
  assert.match(html, /result-count[^>]*aria-live="polite"/);
  assert.match(app, /aria-current/);
  assert.match(app, /ArrowRight/);
  assert.match(app, /data-label="Cargo"/);
  assert.match(app, /data-label="Acciones"/);
  assert.match(css, /:focus-visible/);
  assert.match(css, /@media \(max-width:980px\)/);
  assert.match(css, /td::before/);
});

test('Búsqueda reutilizable por carrera u oficio para cada persona', () => {
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const readme = readFileSync(`${base}/README.md`, 'utf8');
  for (const id of ['perfil', 'profile-career', 'profile-keywords', 'profile-location', 'profile-modality', 'profile-save', 'profile-see-jobs', 'profile-clear', 'profile-status', 'career-examples']) assert.match(html, new RegExp(`id="${id}"`), id);
  assert.match(html, /cualquier carrera, oficio o cargo/i);
  assert.match(html, /no nombre, RUT, teléfono, correo/i);
  assert.match(app, /CAREER_EXAMPLES/);
  assert.match(app, /localStorage/);
  assert.match(app, /function updateProfileStatus/);
  assert.match(app, /function renderCareerExamples/);
  assert.match(app, /function profileTerms/);
  assert.match(readme, /carrera, oficio o cargo/i);
  assert.match(readme, /no se envía/i);
});

test('V7-1: borrador de correo neutral y ejemplos de perfiles variados', () => {
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  assert.match(app, /\[Tu perfil breve: formación, experiencia o habilidades relevantes para el cargo\]/);
  assert.match(app, /\[Tu disponibilidad: jornada, ubicación y modalidad \(presencial, híbrida o remota\)\]/);
  assert.doesNotMatch(app, /Soy Técnico en Computación|VI Región/);
  const examplesBlock = app.match(/const CAREER_EXAMPLES = \[([\s\S]*?)\n\];/)?.[1] || '';
  const labels = [...examplesBlock.matchAll(/label:\s*'([^']+)'/g)].map((m) => m[1]);
  assert.ok(labels.length >= 8, 'debe haber ejemplos de varias ocupaciones');
  for (const area of ['TI', 'Salud', 'Logística', 'Administración', 'Educación']) {
    assert.ok(labels.some((label) => label.includes(area)), `falta ejemplo de ${area}`);
  }
  assert.match(html, /placeholder="Ej: soporte TI, contador, enfermería, logística"/);
});

test('Sin información personal ni CV incluido; CV plantilla vacía', () => {
  const source = ['index.html','app.js','README.md','CV_TEMPLATE.md','data/jobs.json','data/companies.json','data/contacts.json','data/candidates.json'].map((f) => readFileSync(`${base}/${f}`, 'utf8')).join('\n');
  assert.doesNotMatch(source, /Daniel Alejandro Órdenes Véliz/i);
  assert.doesNotMatch(source, /daniel\.ordenes\.v01@gmail\.com/i);
  assert.doesNotMatch(source, /CV-Daniel-Ordenes-Analista-Programador\.docx/i);
  assert.doesNotMatch(source, /CV_Daniel_Ordenes\.docx/i);
  assert.doesNotMatch(source, /\+56\s*9\s*2004\s*7210/);
  const personalSource = ['index.html','app.js','README.md','CV_TEMPLATE.md','data/contacts.json'].map((f) => readFileSync(`${base}/${f}`, 'utf8')).join('\n');
  assert.doesNotMatch(personalSource, /Chimbarongo, O'Higgins, Chile/i);
  assert.ok(!existsSync(`${base}/public/cv/CV-Daniel-Ordenes-Analista-Programador.docx`));
  assert.ok(existsSync(`${base}/CV_TEMPLATE.md`));
});

test('Borradores masivos locales: .eml X-Unsent + mailto + CSV; no SMTP/auto-postular/contacto', () => {
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  for (const id of ['make-mailto','make-eml','make-csv-drafts','select-visible','clear-selected','attachment','reviewed']) assert.match(html, new RegExp(`id="${id}"`));
  assert.match(app, /X-Unsent: 1/);
  assert.match(app, /multipart\/mixed/);
  assert.match(app, /Content-Disposition: attachment/);
  assert.doesNotMatch(app, /nodemailer|smtp|sendMail|sendEmail|postularAutomaticamente|autoPostular/i);
  assert.match(html, /No auto-postular\. No contacto automático\./);
  assert.match(html, /No scraping LinkedIn\./);
});

test('Proyecto estático GitHub Pages + actualización diaria + no auto-postular', () => {
  assert.ok(existsSync(`${base}/.github/workflows/pages.yml`));
  assert.ok(existsSync(`${base}/.github/workflows/daily-scan.yml`));
  assert.ok(existsSync(`${base}/scripts/daily-scan.mjs`));
  assert.ok(existsSync(`${base}/scripts/schedule-daily.ps1`));
  const daily = readFileSync(`${base}/scripts/daily-scan.mjs`, 'utf8');
  assert.match(daily, /verifiedJobsAdded: 0/);
  assert.match(daily, /applicationsSent: 0/);
  assert.match(daily, /contactsSent: 0/);
  assert.match(daily, /matchRankingChanged: 0/);
  assert.doesNotMatch(daily, /notion-create-pages|notion-update-page.*Empleo Tracker/i);
});

test('Todos los IDs activos usados por app.js existen en index.html; UI legada retirada', () => {
  const app = readFileSync(`${base}/app.js`, 'utf8');
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const legacyRemovedIds = new Set([
    'candidate-profile-note', 'candidate-only-new', 'candidate-hide-seen', 'candidate-only-review',
    'candidate-dedupe-url', 'candidate-search', 'candidate-list', 'candidate-stats',
    'candidate-live-status', 'local-promotions-note', 'export-promoted-approved', 'clear-local-promotions'
  ]);
  const ids = [...new Set([...app.matchAll(/\$\('([^']+)'\)/g)].map((match) => match[1]))];
  assert.ok(ids.length > 0);
  for (const id of ids) {
    if (legacyRemovedIds.has(id)) assert.doesNotMatch(html, new RegExp(`id="${id}"`), `La UI legada no debe incluir id=${id}`);
    else assert.match(html, new RegExp(`id="${id}"`), `Falta id=${id}`);
  }
});

test('Generated JS data exists and no secrets', () => {
  for (const file of ['data/jobs.js','data/companies.js','data/contacts.js','data/candidates.js','data/source-report.js','data/status.js']) assert.ok(existsSync(`${base}/${file}`));
  const root = readdirSync(base);
  assert.ok(!root.some((f) => f === '.env' || (f.startsWith('.env.') && f !== '.env.example')));
  const source = readFileSync(`${base}/app.js`, 'utf8');
  assert.doesNotMatch(source, /Bearer\s+[A-Za-z0-9_-]+|ghp_[A-Za-z0-9]+|ntn_[A-Za-z0-9]+/);
});

test('Schema JSON: campos requeridos y enums válidos (V3-2)', () => {
  const jobKeys = ['id','Nº fila','Cargo','Empresa','Nº empresa','Empleador legal','Marca','Estado','Cerrada','Cerrada el','Motivo cierre','Modalidad','Ubicación','Turnos','Rotación','Horas','Noche','7x2','7x7','Faena','Seniority','Tipo','Salario','Renta','Salud','Seguridad','Traslado','Alojamiento','Viajes','Fecha publicación','Fecha expira','Última revisión','Fuente','Fuente URL','Link original','ID oferta','Postulantes','Requisitos','Keywords','CV versión','Próximo paso','Notas','Ajustes razonables','Ley inclusión','Licencia requerida','Movilidad','Movilidad propia','Movilidad propia requerida','Match con perfil','Ranking','Familia de cargo','Porcentaje ingreso','Carta personalizada','Postulada','Postulada el','En proceso','Notion URL','Mención inclusión en oferta','Norma/ley mencionada'];
  const estados = new Set(['Abierta','Por revisar','Cerrada','Expirada','Activa','Postulada','Lead nuevo','Descartada']);
  const match = new Set(['Alto','Medio','Bajo','No evaluado']);
  const ranking = new Set(['A','B','C','D','E']);
  const familia = new Set(['TI','Adyacente','No TI','No evaluado']);
  const ley = new Set(['Sí','No','No verificado','No aplica']);
  const mencion = new Set(['Sí','No','No verificado']);
  for (const job of jobs) {
    for (const k of jobKeys) assert.ok(Object.hasOwn(job, k), `job ${job['Nº fila']} missing ${k}`);
    assert.ok(Number.isInteger(job['Nº fila']) && job['Nº fila'] > 0);
    assert.ok(estados.has(job.Estado), `Estado inválido ${job['Nº fila']}: ${job.Estado}`);
    assert.ok(match.has(job['Match con perfil']), `Match inválido ${job['Nº fila']}`);
    assert.ok(ranking.has(job.Ranking), `Ranking inválido ${job['Nº fila']}`);
    assert.ok(familia.has(job['Familia de cargo']), `Familia inválida ${job['Nº fila']}`);
    assert.ok(ley.has(job['Ley inclusión']), `Ley inclusión inválida ${job['Nº fila']}`);
    assert.ok(mencion.has(job['Mención inclusión en oferta']), `Mención inválida ${job['Nº fila']}`);
    assert.equal(typeof job.Cerrada, 'boolean', `Cerrada bool ${job['Nº fila']}`);
    assert.equal(typeof job.Postulada, 'boolean', `Postulada bool ${job['Nº fila']}`);
    assert.equal(typeof job['En proceso'], 'boolean', `En proceso bool ${job['Nº fila']}`);
    assert.equal(typeof job['Porcentaje ingreso'], 'number');
  }
  const companyKeys = ['Nº empresa','Empresa'];
  for (const c of companies) {
    for (const k of companyKeys) assert.ok(Object.hasOwn(c, k), `company missing ${k}`);
    assert.equal(typeof c['Nº empresa'], 'number');
    assert.equal(typeof c.Empresa, 'string');
  }
  const contactKeys = ['Nº_empresa','Empresa','Correo','ContactoRRHH','WhatsApp','FuenteURL','Match','LeyInclusion','ContactoEnviado'];
  for (const c of contacts) for (const k of contactKeys) assert.ok(Object.hasOwn(c, k), `contact missing ${k}`);
  const candKeys = ['Cargo','Empresa','Fuente','Fuente URL','Link original','Ubicación','Modalidad','Tipo','Categoría','Tags','Resumen','Salario','Publicado','Estado','Ley inclusión','Match con perfil','Ranking','Porcentaje ingreso','Primera detección','Última detección','Notas','VerificacionEstado','VerificacionFecha','VerificacionNota'];
  for (const c of (candidateData.candidates || [])) for (const k of candKeys) assert.ok(Object.hasOwn(c, k), `candidate missing ${k}`);
  const src = readJson('data/sources.json');
  const sourceList = Array.isArray(src) ? src : (src.sources || []);
  for (const s2 of sourceList) {
    assert.equal(typeof s2.name, 'string', 'source.name string');
    assert.equal(typeof s2.url, 'string', 'source.url string');
  }
});

test('UI: no duplicar bloque "Otras fuentes inclusivas" en Fuentes', () => {
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const count = (html.match(/Otras fuentes inclusivas/g) || []).length;
  assert.equal(count, 1);
});

test('P0: daily-scan preserva campos de revision/promocion y workflow es PR-only', () => {
  const scan = readFileSync(`${base}/scripts/daily-scan.mjs`, 'utf8');
  for (const field of ['EstadoRevision','FechaRevision','NotaRevision','PromovidoAVacanteId','PromovidoEl']) {
    assert.match(scan, new RegExp(field), `daily-scan debe preservar ${field}`);
  }
  const wf = readFileSync(`${base}/.github/workflows/daily-scan.yml`, 'utf8');
  assert.match(wf, /pull-requests:\s*write/);
  assert.match(wf, /create-pull-request/);
  assert.doesNotMatch(wf, /git push origin main/);
  assert.doesNotMatch(wf, /deploy-pages/);
});


test('Lote 2/3: esquema compartido candidato-vacante y borradores seguros', async () => {
  const mod = await import('../scripts/lib/candidate-job-schema.mjs');
  assert.ok(Array.isArray(mod.JOB_CORE_FIELDS));
  assert.ok(mod.JOB_CORE_FIELDS.includes('Cargo'));
  assert.ok(mod.JOB_CORE_FIELDS.includes('Link original'));
  assert.ok(Array.isArray(mod.CANDIDATE_CORE_FIELDS));
  const draft = mod.blankJobDraft({ today: '2026-12-20', cargo: 'Dev Jr', empresa: 'ACME', ubicacion: 'Rancagua', modalidad: 'H?brido', fuente: 'Portal', url: 'https://example.com', fechaPublicacion: '2026-12-20' });
  assert.equal(draft.Cargo, 'Dev Jr');
  assert.equal(draft['Link original'], 'https://example.com');
  assert.equal(draft.Estado, 'Activa');
  const promote = readFileSync(`${base}/scripts/build-promote-drafts.mjs`, 'utf8');
  assert.match(promote, /candidate-job-schema\.mjs/);
  assert.match(promote, /no_promover_sin_revision_manual/);
  assert.doesNotMatch(promote, /writeFileSync\([^\n]*jobs\.json/);
});

test('Lote C: apply-promotions es dry-run por defecto y exige aprobacion+evidencia', () => {
  const s = readFileSync(`${base}/scripts/apply-promotions.mjs`, 'utf8');
  assert.match(s, /dry-run/);
  assert.match(s, /--apply/);
  assert.match(s, /approved === true/);
  assert.match(s, /evidenceReviewed === true/);
  assert.match(s, /duplicate_url_existing_job/);
  assert.doesNotMatch(s, /git push|create-pull-request/);
});

test('Lote B: candidate-pipeline workflow es PR-only y sin auto-promover', () => {
  const wf = readFileSync(`${base}/.github/workflows/candidate-pipeline.yml`, 'utf8');
  assert.match(wf, /pull-requests: write/);
  assert.match(wf, /create-pull-request/);
  assert.match(wf, /auto\/candidate-pipeline/);
  assert.match(wf, /build-promote-drafts\.mjs/);
  assert.doesNotMatch(wf, /git push origin main/);
  assert.doesNotMatch(wf, /add-paths:[\s\S]*data\/jobs\.json/);
  assert.doesNotMatch(wf, /apply-promotions/);
});

test('Mover rápido: Nuevos hallazgos -> Vacantes (local reversible + aprobado)', async () => {
  const mod = await import('../scripts/lib/candidate-job-schema.mjs');
  const cand = {
    Cargo: 'Soporte TI', Empresa: 'ACME', 'Ubicación': 'Rancagua', Modalidad: 'Híbrido', Tipo: 'Full-Time',
    Fuente: 'Portal', 'Fuente URL': 'https://example.com/api', 'Link original': 'https://example.com/job/1',
    Publicado: '2026-12-20', Ranking: 'No verificado', 'Porcentaje ingreso': 'No verificado',
    Tags: 'TI, Junior', Resumen: 'Resumen de prueba', 'Ley inclusión': 'No verificado', 'Norma/ley mencionada': 'No verificado'
  };
  const draft = mod.candidateToJobDraft(cand, { today: '2026-12-21', id: 'x', fila: 'L1' });
  assert.equal(draft.Cargo, 'Soporte TI');
  assert.equal(draft.Empresa, 'ACME');
  assert.equal(draft['Link original'], 'https://example.com/job/1');
  assert.equal(draft.Estado, 'Por revisar');
  assert.equal(draft.Ranking, 'E');
  assert.equal(draft['Porcentaje ingreso'], 0);
  assert.equal(draft.Cerrada, false);
  assert.match(draft.Notas, /Promovido desde Nuevos hallazgos/);
  assert.equal(draft.PromovidoDesdeCandidato.link, 'https://example.com/job/1');

  const app = readFileSync(`${base}/app.js`, 'utf8');
  assert.doesNotMatch(app, /renderMixedTable/);
  assert.match(app, /LOCAL_PROMOTIONS_KEY = 'empleo-tracker-local-promotions-v1'/);
  assert.match(app, /function removeLocalPromotion/);
  assert.match(app, /data-unpromote-job/);
  assert.match(app, /function contratoBadgeClass/);
  assert.match(app, /function expiryLabel/);
  assert.match(app, /function daysUntil/);

  const html = readFileSync(`${base}/index.html`, 'utf8');
  for (const id of ['export-promoted-approved', 'clear-local-promotions', 'local-promotions-note']) {
    assert.doesNotMatch(html, new RegExp(`id="${id}"`), `la promoción local legada no debe mostrarse: ${id}`);
  }
  assert.doesNotMatch(html, /Mover a Vacantes/);

  const apply = readFileSync(`${base}/scripts/apply-promotions.mjs`, 'utf8');
  assert.match(apply, /EstadoCandidato = "Promovido"/);
  assert.match(apply, /PromovidoAVacanteId = merged\.id/);
  assert.match(apply, /sourceCandidateUrl/);
  assert.match(apply, /if \(apply\)/);
});

test('Workflows: actions sobre Node 24, permisos PR y sin auto-merge', () => {
  const dir = `${base}/.github/workflows`;
  const files = readdirSync(dir).filter((f) => f.endsWith('.yml'));
  assert.ok(files.length >= 9);
  for (const file of files) {
    const txt = readFileSync(`${dir}/${file}`, 'utf8');
    assert.match(txt, /actions\/checkout@v7/, `${file}: checkout@v7`);
    assert.match(txt, /actions\/setup-node@v7/, `${file}: setup-node@v7`);
    assert.match(txt, /node-version:\s*["']?24["']?/, `${file}: Node 24`);
    assert.doesNotMatch(txt, /actions\/checkout@v[1-6]\b/, `${file}: checkout Node 20/antiguo`);
    assert.doesNotMatch(txt, /actions\/setup-node@v[1-6]\b/, `${file}: setup-node Node 20/antiguo`);
    assert.doesNotMatch(txt, /actions\/upload-artifact@v[1-6]\b/, `${file}: upload-artifact Node 20/antiguo`);
    assert.doesNotMatch(txt, /peter-evans\/create-pull-request@v[1-7]\b/, `${file}: create-pull-request Node 20/antiguo`);
    if (/peter-evans\/create-pull-request/.test(txt)) {
      assert.match(txt, /pull-requests:\s*write/, `${file}: requiere pull-requests: write`);
      assert.match(txt, /contents:\s*write/, `${file}: requiere contents: write`);
      assert.doesNotMatch(txt, /gh pr merge|--auto\b|enable-pull-request-automerge|auto-merge:\s*true/i, `${file}: sin auto-merge`);
    }
  }
  const candidateWf = readFileSync(`${dir}/candidate-pipeline.yml`, 'utf8');
  const autoTriageWf = readFileSync(`${dir}/auto-triage.yml`, 'utf8');
  assert.match(candidateWf, /create-pull-request@v8/);
  assert.match(autoTriageWf, /create-pull-request@v8/);
  const install = readFileSync(`${base}/docs/INSTALACION.md`, 'utf8');
  assert.match(install, /Allow GitHub Actions to create and approve pull requests/);
  assert.match(install, /can_approve_pull_request_reviews/);
  assert.match(install, /action_required/);
  const botCiPlan = readFileSync(`${base}/docs/PLAN-APROBACION-CI-PRS-BOT.md`, 'utf8');
  assert.match(botCiPlan, /action_required/);
  assert.match(botCiPlan, /actions\/runs\/RUN_ID\/approve/);
  assert.match(botCiPlan, /30 días/);
  const runbook = readFileSync(`${base}/docs/RUNBOOK-CANDIDATE-PIPELINE.md`, 'utf8');
  assert.match(runbook, /Aprobación de CI en PRs automáticos/);
  assert.match(runbook, /PLAN-APROBACION-CI-PRS-BOT\.md/);
});

test('Actions abiertas: perfil único y scan legado solo manual; CI valida verified-intake sin aplicar', () => {
  const dir = `${base}/.github/workflows`;
  const legacyManual = ['auto-triage.yml', 'candidate-pipeline.yml', 'promotables-queue.yml', 'daily-search.yml', 'daily-scan.yml'];
  for (const file of legacyManual) {
    const txt = readFileSync(`${dir}/${file}`, 'utf8');
    assert.match(txt, /workflow_dispatch:/, `${file}: debe poder ejecutarse manualmente`);
    assert.doesNotMatch(txt, /^\s*schedule:/m, `${file}: no debe programarse (perfil único o scan legado)`);
    assert.doesNotMatch(txt, /^\s*-\s*cron:/m, `${file}: no debe tener cron`);
  }
  const dailyScan = readFileSync(`${dir}/daily-scan.yml`, 'utf8');
  assert.match(dailyScan, /data\/candidates\.json/);
  assert.match(dailyScan, /create-pull-request/);
  assert.doesNotMatch(dailyScan, /data\/jobs\.json/);
  assert.doesNotMatch(dailyScan, /--apply/);
  const ci = readFileSync(`${dir}/ci.yml`, 'utf8');
  assert.match(ci, /merge-verified-batch\.mjs/);
  assert.doesNotMatch(ci, /--apply/);
  assert.match(ci, /npm test/);
});

test('UI: Contactos y Fuentes tienen panel propio; sin IDs duplicados ni Contactos fuera de main', () => {
  const html = readFileSync(`${base}/index.html`, 'utf8');
  const ids = [...html.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]);
  assert.equal(new Set(ids).size, ids.length, 'no debe haber IDs duplicados en index.html');
  const contactos = html.match(/<section id="contactos"[\s\S]*?<\/section>/)?.[0] || '';
  const diario = html.match(/<section id="diario"[\s\S]*?<\/section>/)?.[0] || '';
  assert.ok(contactos, 'debe existir la sección Contactos');
  assert.ok(diario, 'debe existir la sección Fuentes (id diario)');
  for (const id of ['contact-stats', 'contact-search', 'contact-filter', 'contacts', 'export-contacts', 'subject', 'message', 'make-mailto', 'make-eml', 'make-csv-drafts', 'draft-output', 'select-visible', 'clear-selected', 'attachment', 'reviewed']) {
    assert.match(contactos, new RegExp(`id="${id}"`), `Contactos debe contener ${id}`);
  }
  for (const id of ['source-report', 'source-report-stats']) assert.match(diario, new RegExp(`id="${id}"`), `Fuentes debe contener ${id}`);
  assert.match(diario, /Otras fuentes inclusivas/);
  assert.equal((html.match(/Otras fuentes inclusivas/g) || []).length, 1);
  assert.doesNotMatch(html, /<\/main>\s*<div id="contacts">/);
  assert.match(html, /data-tab="contactos"[^>]*>Contactos</);
  assert.match(html, /data-tab="diario"[^>]*>Fuentes</);
  const diarioTab = html.match(/<button[^>]*data-tab="diario"[^>]*>([^<]+)</)?.[1];
  assert.equal(diarioTab, 'Fuentes');
});

test('Reforma ingreso verificado: lote ordenado, dry-run, dedupe y candidates legado', () => {
  const s = readFileSync(`${base}/scripts/merge-verified-batch.mjs`, 'utf8');
  assert.match(s, /--apply/);
  assert.match(s, /approved === true/);
  assert.match(s, /evidenceReviewed === true/);
  assert.match(s, /duplicate_url_existing_job_/);
  assert.match(s, /duplicate_url_in_batch_or_planned_/);
  assert.match(s, /possible_duplicate_company_cargo/);
  assert.match(s, /dry-run/);
  assert.doesNotMatch(s, /git push|create-pull-request/);

  const batch = readJson('data/verified-intake/2026-12-22-ohiggins.json');
  assert.equal(batch.approved, true);
  assert.equal(batch.status, 'aprobado');
  assert.equal(batch.evidenceReviewed, true);
  assert.equal(batch.items.length, 6);
  assert.equal(new Set(batch.items.map((item) => item.draftJob['Link original'])).size, 6);
  for (const item of batch.items) {
    assert.equal(item.evidenceReviewed, true);
    assert.ok(item.evidence && item.evidence.url && item.evidence.checkedAt && item.evidence.summary);
    for (const field of ['Cargo', 'Empresa', 'Link original', 'Fuente', 'Estado', 'Match con perfil', 'Ranking', 'Familia de cargo', 'Porcentaje ingreso']) {
      assert.ok(Object.hasOwn(item.draftJob, field), `item sin ${field}`);
    }
    assert.ok(/^https:\/\//.test(item.draftJob['Link original']));
    assert.equal(item.evidence.url, item.draftJob['Link original']);
  }

  const jobs = readJson('data/jobs.json');
  assert.equal(jobs.length, 250);
  const batchJobs = jobs.filter((j) => j['Lote verificado'] === batch.batchId);
  assert.equal(batchJobs.length, 6);
  assert.deepEqual(batchJobs.map((j) => j['Nº fila']).sort((a, b) => a - b), [245, 246, 247, 248, 249, 250]);
  for (const item of batch.items) {
    assert.ok(jobs.some((j) => j['Link original'] === item.draftJob['Link original']), 'el lote aplicado debe estar en jobs');
  }
  const candidateRaw = readJson('data/candidates.json');
  assert.equal(candidateRaw.candidates.length, 452);

  const plan = readFileSync(`${base}/docs/PLAN-REFORMA-INGRESO-VERIFICADOS.md`, 'utf8');
  assert.match(plan, /data\/verified-intake/);
  assert.match(plan, /data\/candidates\.json/);
  assert.match(plan, /merge-verified-batch/);
  const adr = readFileSync(`${base}/docs/adr/0003-ingreso-verificado-unificado.md`, 'utf8');
  assert.match(adr, /data\/verified-intake/);
  const reglas = readFileSync(`${base}/docs/REGLAS-DE-DATOS.md`, 'utf8');
  assert.match(reglas, /Ingreso de vacantes verificadas/);
  const pkg = readJson('package.json');
  assert.equal(pkg.scripts['merge:verified'], 'node scripts/merge-verified-batch.mjs');
});
