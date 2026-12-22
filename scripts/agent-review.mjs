#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const OUT_DIR = path.join(ROOT, 'reports', 'agent-review');
const OUT_JSON = path.join(OUT_DIR, 'agent-review-latest.json');
const OUT_MD = path.join(OUT_DIR, 'agent-review-latest.md');

function read(p) { try { return fs.readFileSync(path.join(ROOT, p), 'utf8'); } catch { return null; } }
function exists(p) { return fs.existsSync(path.join(ROOT, p)); }
function readJson(p) {
  try { return JSON.parse(fs.readFileSync(path.join(ROOT, p), 'utf8')); } catch { return null; }
}
function countJsonArray(p) {
  const v = readJson(p);
  if (Array.isArray(v)) return v.length;
  if (v && Array.isArray(v.candidates)) return v.candidates.length;
  if (v && Array.isArray(v.items)) return v.items.length;
  return null;
}
function nowIso() { return new Date().toISOString(); }

function scanWorkflows() {
  const dir = path.join(ROOT, '.github', 'workflows');
  const files = exists('.github/workflows') ? fs.readdirSync(dir).filter(f => f.endsWith('.yml') || f.endsWith('.yaml')) : [];
  return files.map((file) => {
    const rel = `.github/workflows/${file}`;
    const txt = read(rel) || '';
    const issues = [];
    if (/actions\/checkout@v[1-6]\b|actions\/setup-node@v[1-6]\b/.test(txt)) issues.push('usa actions/checkout o setup-node Node 20/antiguo (actualizar a @v7, runtime Node 24)');
    if (/actions\/upload-artifact@v[1-6]\b|peter-evans\/create-pull-request@v[1-7]\b/.test(txt)) issues.push('usa upload-artifact/create-pull-request Node 20/antiguo (actualizar a @v7/@v8)');
    if (!/permissions:/m.test(txt)) issues.push('sin bloque permissions explícito');
    if (/schedule:/m.test(txt) && /push:/m.test(txt) && /branches:\s*\[\s*"?main"?\s*\]/m.test(txt)) issues.push('trigger push a main (revisar si genera ruido/loops)');
    if (/create-pull-request/m.test(txt) && !/add-paths:/m.test(txt)) issues.push('PR automático sin add-paths (revisar alcance)');
    return { file: rel, hasSchedule: /schedule:/m.test(txt), hasWorkflowDispatch: /workflow_dispatch:/m.test(txt), issues };
  });
}

function scanData() {
  const candidates = countJsonArray('data/candidates.json');
  const jobs = countJsonArray('data/jobs.json');
  const companies = countJsonArray('data/companies.json');
  const contacts = countJsonArray('data/contacts.json');
  let newCandidates = null;
  try {
    const v = readJson('data/candidates.json');
    const arr = Array.isArray(v) ? v : (v && Array.isArray(v.candidates) ? v.candidates : null);
    if (Array.isArray(arr)) newCandidates = arr.filter(c => !c.PromovidoAVacanteId && c.EstadoRevision !== 'promovido' && c.EstadoRevision !== 'revisado_no_promover' && c.EstadoRevision !== 'descartado_cerrada').length;
  } catch {}
  return { candidates, jobs, companies, contacts, newCandidates };
}

function scanScriptInterconnections() {
  const dir = path.join(ROOT, 'scripts');
  const files = exists('scripts') ? fs.readdirSync(dir).filter(f => f.endsWith('.mjs') || f.endsWith('.js')) : [];
  const targets = ['candidates.json','jobs.json','companies.json','contacts.json','PLAN-DE-AVANCE.md','promotables'];
  return files.map((file) => {
    const rel = `scripts/${file}`;
    const txt = read(rel) || '';
    const touches = targets.filter(t => txt.includes(t));
    const readsCandidates = /candidates\.json/.test(txt) && /readFileSync|readFile/.test(txt);
    const writesCandidates = /candidates\.json/.test(txt) && /writeFileSync|writeFile/.test(txt);
    const assumesArray = /JSON\.parse\([\s\S]{0,120}candidates\.json[\s\S]{0,120}\)/.test(txt) && !/Array\.isArray\(v\)|v\.candidates/.test(txt);
    const handlesObject = /Array\.isArray\(v\)|v\.candidates|data\.candidates/.test(txt);
    const issues = [];
    if (readsCandidates && assumesArray && !handlesObject) issues.push('posible supuesto de formato candidates=array (riesgo con {candidates:[...]})');
    if (writesCandidates) issues.push('escribe candidates.json (revisar preservación de campos de revisión/promoción)');
    return { file: rel, touches, readsCandidates, writesCandidates, issues };
  }).filter(x => x.touches.length > 0 || x.issues.length > 0);
}

function scanWorkflowInterconnections(workflows) {
  return workflows.map(w => {
    const txt = read(w.file) || '';
    const writesMain = /git push origin main|git push\s+origin\s+main|push:\s*\n\s*branches:\s*\[\s*"?main"?\s*\]/m.test(txt) || (/on:\s*[\s\S]*push:[\s\S]*branches:\s*\[\s*"?main"?\s*\]/m.test(txt) && /git commit/m.test(txt));
    const createsPR = /create-pull-request/.test(txt);
    const touchesCandidates = /candidates\.json|candidates\.js|build-data|auto-triage|daily-scan|promotables/.test(txt);
    const touchesPlan = /PLAN-DE-AVANCE|source-backlog/.test(txt);
    const issues = [...w.issues];
    if (writesMain && touchesCandidates) issues.push('escribe/pushea en main y toca candidates/reportes (riesgo de conflicto/sobrescritura)');
    if (createsPR && writesMain) issues.push('mezcla PR y push directo a main (revisar)');
    return { ...w, writesMain, createsPR, touchesCandidates, touchesPlan, issues };
  });
}

function buildRecommendations(workflows, data, interconnections) {
  const recs = [];
  if (workflows.some(w => w.issues.some(i => /Node 20\/antiguo|@v5/.test(i)))) recs.push('Actualizar actions a versiones con runtime Node 24: checkout@v7, setup-node@v7, upload-artifact@v7, create-pull-request@v8.');
  if (data.newCandidates != null && data.newCandidates > 0) recs.push(`Quedan ${data.newCandidates} candidatos "nuevos" por revisar; revisar PR auto/triage-candidates y/o correr triage manual por lotes.`);
  const riskyScripts = interconnections.scripts.filter(s => s.issues.length);
  if (riskyScripts.length) recs.push('Revisar scripts con riesgo de formato/interconexión en candidates.json: ' + riskyScripts.map(s=>s.file).join(', '));
  const riskyWfs = interconnections.workflows.filter(w => w.issues.some(i => i.includes('conflicto') || i.includes('push directo')));
  if (riskyWfs.length) recs.push('Revisar workflows con push directo/conflicto: ' + riskyWfs.map(w=>w.file).join(', '));
  if (!exists('data/source-backlog.json')) recs.push('Falta data/source-backlog.json para automatizar V6-7b.');
  if (!workflows.some(w => w.file.endsWith('source-backlog.yml'))) recs.push('Falta workflow source-backlog.yml para V6-7b.');
  if (!workflows.some(w => w.file.endsWith('auto-triage.yml'))) recs.push('Falta workflow auto-triage.yml para V6-12.');
  recs.push('Mantener regla: sin bypass/login/captcha, sin auto-promover a jobs.json, sin auto-merge; PRs como punto de revisión.');
  return recs;
}

function coordinationMap() {
  return [
    { role: 'Coordinador/reglas', files: ['AGENTS.md', '.opencode/agents/*'], mode: 'define flujo y límites; no ejecuta scraping' },
    { role: 'Descubrimiento', files: ['.github/workflows/daily-scan.yml','scripts/daily-scan.mjs','.github/workflows/source-backlog.yml','scripts/source-backlog-check.mjs'], mode: 'genera PR/reportes; sin push directo a main; sin bypass' },
    { role: 'Triage/cola', files: ['.github/workflows/auto-triage.yml','scripts/auto-triage-candidates.mjs','.github/workflows/promotables-queue.yml','scripts/build-promotables.mjs'], mode: 'PR/artefactos; no promueve a jobs.json' },
    { role: 'Revisor', files: ['.github/workflows/agent-review.yml','scripts/agent-review.mjs'], mode: 'detecta errores/conflictos/interconexiones; PR' },
    { role: 'Calidad', files: ['.github/workflows/ci.yml','scripts/qa-gate.mjs','scripts/validate-data.mjs'], mode: 'gate antes de merge/push' },
    { role: 'Humano', files: ['merge PR / git push / confirmación'], mode: 'aceptación final; promoción a jobs.json solo con evidencia' },
  ];
}

function renderMd(report) {
  const lines = [];
  lines.push('# Agent Review');
  lines.push('');
  lines.push(`- Fecha: ${report.generatedAt}`);
  lines.push('- Modo: revisión estática del repo (sin secretos, sin API externa).');
  lines.push('');
  lines.push('## Datos');
  lines.push('');
  lines.push(`- Vacantes: ${report.data.jobs ?? 'n/a'}`);
  lines.push(`- Empresas: ${report.data.companies ?? 'n/a'}`);
  lines.push(`- Contactos: ${report.data.contacts ?? 'n/a'}`);
  lines.push(`- Candidatos historial: ${report.data.candidates ?? 'n/a'}`);
  lines.push(`- Candidatos "nuevos" (estimado): ${report.data.newCandidates ?? 'n/a'}`);
  lines.push('');
  lines.push('## Workflows');
  lines.push('');
  for (const w of report.workflows) {
    lines.push(`- ${w.file} (schedule=${w.hasSchedule}, manual=${w.hasWorkflowDispatch}, PR=${w.createsPR}, pushMain=${w.writesMain})`);
    if (w.issues.length === 0) lines.push('  - sin hallazgos estáticos');
    else for (const i of w.issues) lines.push(`  - ⚠ ${i}`);
  }
  lines.push('');
  lines.push('## Interconexión scripts ↔ datos');
  lines.push('');
  for (const s of report.interconnections.scripts) {
    const flags = [];
    if (s.readsCandidates) flags.push('lee candidates');
    if (s.writesCandidates) flags.push('escribe candidates');
    lines.push(`- ${s.file}${flags.length ? ` [${flags.join(', ')}]` : ''}`);
    for (const i of s.issues) lines.push(`  - ⚠ ${i}`);
  }
  lines.push('');
  lines.push('## Recomendaciones');
  lines.push('');
  for (const r of report.recommendations) lines.push(`- ${r}`);
  lines.push('');
  lines.push('## Mapa de coordinación (interconectado)');
  lines.push('');
  for (const c of report.coordination) {
    lines.push(`- **${c.role}**: ${c.files.join(', ')}`);
    lines.push(`  - modo: ${c.mode}`);
  }
  lines.push('');
  lines.push('## Dónde ver mejoras');
  lines.push('');
  lines.push('- GitHub Actions: runs y artifacts.');
  lines.push('- GitHub Pull requests: `auto/daily-scan`, `auto/triage-candidates`, `auto/source-backlog`, `auto/agent-review`.');
  lines.push('- Este reporte: `reports/agent-review/agent-review-latest.md`.');
  lines.push('');
  return lines.join('\n');
}

function main() {
  const workflows = scanWorkflowInterconnections(scanWorkflows());
  const data = scanData();
  const interconnections = { workflows, scripts: scanScriptInterconnections() };
  const recommendations = buildRecommendations(workflows, data, interconnections);
  const coordination = coordinationMap();
  const report = { generatedAt: nowIso(), data, workflows, interconnections, coordination, recommendations };
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2) + '\n', 'utf8');
  fs.writeFileSync(OUT_MD, renderMd(report), 'utf8');
  console.log(`agent-review: workflows=${workflows.length} scripts=${interconnections.scripts.length} newCandidates=${data.newCandidates ?? 'n/a'}`);
}

main();
