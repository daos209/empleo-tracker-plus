#!/usr/bin/env node
import fs from 'node:fs';
import path from 'node:path';

const ROOT = process.cwd();
const SEED_PATH = path.join(ROOT, 'data', 'source-backlog.json');
const OUT_DIR = path.join(ROOT, 'reports', 'source-backlog');
const OUT_JSON = path.join(OUT_DIR, 'source-backlog-latest.json');
const OUT_MD = path.join(OUT_DIR, 'source-backlog-latest.md');
const OUT_SNIPPET = path.join(OUT_DIR, 'plan-proposed-snippet.md');
const PLAN_PATH = path.join(ROOT, 'docs', 'PLAN-DE-AVANCE.md');
const START = '<!-- AUTO-SOURCE-BACKLOG:START -->';
const END = '<!-- AUTO-SOURCE-BACKLOG:END -->';

function nowIso() { return new Date().toISOString(); }

async function checkUrl(url) {
  const controller = new AbortController();
  const timeout = setTimeout(() => controller.abort(), 15000);
  try {
    const res = await fetch(url, {
      method: 'GET',
      redirect: 'follow',
      signal: controller.signal,
      headers: { 'user-agent': 'empleo-tracker-source-backlog/1.0 (+public-source-verification)' }
    });
    const contentType = res.headers.get('content-type') || '';
    const text = await res.text();
    const lower = text.toLowerCase();
    const blocked = res.status === 401 || res.status === 403 || res.status === 429 ||
      lower.includes('cf-challenge') || lower.includes('just a moment...') ||
      (lower.includes('captcha') && lower.includes('challenge')) ||
      lower.includes('access denied') && res.status !== 200;
    const hasJobsHint = /trabaj|empleo|vacante|concurso|postul|career|job|convocatoria|oferta/.test(lower);
    return {
      ok: res.ok,
      status: res.status,
      finalUrl: res.url,
      contentType,
      blocked,
      hasJobsHint,
      title: (text.match(/<title[^>]*>([^<]{1,120})/i) || [,''])[1].trim().replace(/\s+/g,' '),
      evidence: `HTTP ${res.status}; final=${res.url}; content-type=${contentType || 'n/a'}; jobsHint=${hasJobsHint}; blocked=${blocked}`
    };
  } catch (err) {
    return { ok:false, status:null, finalUrl:url, contentType:'', blocked:false, hasJobsHint:false, title:'', error:String(err && err.message || err), evidence:`error=${String(err && err.message || err)}` };
  } finally {
    clearTimeout(timeout);
  }
}

function decisionOf(r) {
  if (r.status === 403) return { decision: 'requiere_verificacion_asistida', reason: 'Fetch simple recibió 403/WAF; la fuente puede ser pública en navegador. Verificar con webfetch/browser asistido (sin bypass).' };
  if (r.blocked) return { decision: 'requiere_verificacion_asistida', reason: 'Bloqueo/captcha/JS o acceso restringido en fetch simple; requiere verificación asistida/browser (sin bypass).' };
  if (!r.ok) return { decision: 'no_verificable_automático', reason: 'No respondió OK por fetch público; revisar manualmente/asistido.' };
  if (r.hasJobsHint) return { decision: 'apta_condicionada_borrador', reason: 'Portal público accesible con señales de empleo/concursos; falta revisión humana de evidencia/calce antes de registrar Bn.' };
  return { decision: 'apta_condicionada_borrador', reason: 'Portal público accesible; falta confirmar sección de empleos/calce antes de registrar Bn.' };
}

function renderMd(report) {
  const lines = [];
  lines.push('# Source Backlog Check (V6-7b)');
  lines.push('');
  lines.push(`- Fecha: ${report.generatedAt}`);
  lines.push('- Modo: verificación pública automática (sin bypass/login/captcha).');
  lines.push('- Salida: borrador para revisión humana. No integra daily-search ni modifica jobs.json.');
  lines.push('');
  for (const item of report.items) {
    lines.push(`## ${item.id} - ${item.name}`);
    lines.push('');
    lines.push(`- URL: ${item.url}`);
    lines.push(`- Tipo: ${item.type}`);
    lines.push(`- Prioridad: ${item.priority}`);
    lines.push(`- Resultado: ${item.check.ok ? 'OK' : 'NO_OK'} (status=${item.check.status ?? 'n/a'})`);
    lines.push(`- URL final: ${item.check.finalUrl}`);
    if (item.check.title) lines.push(`- Título: ${item.check.title}`);
    lines.push(`- Evidencia: ${item.check.evidence}`);
    lines.push(`- Decisión sugerida: **${item.decision}**`);
    lines.push(`- Motivo: ${item.reason}`);
    lines.push(`- Nota semilla: ${item.notes}`);
    lines.push(`- Siguiente paso humano: revisar evidencia/calce y confirmar si se registra en \`docs/PLAN-DE-AVANCE.md\`.`);
    lines.push('');
  }
  return lines.join('\n');
}

function renderSnippet(report) {
  const lines = [];
  lines.push('## Borradores V6-7b (auto, pendientes confirmación humana)');
  lines.push('');
  lines.push(`Generado: ${report.generatedAt}`);
  lines.push('');
  lines.push('> Borrador automático. No integra daily-search ni modifica jobs.json. Requiere revisión humana y confirmación antes de registrar como Bn definitivo.');
  lines.push('');
  for (const item of report.items) {
    lines.push(`- **${item.id} (borrador)** ${item.name} — ${item.url} — evidencia: ${item.check.evidence} — decisión sugerida: ${item.decision} (${item.reason})`);
  }
  lines.push('');
  return lines.join('\n');
}

function updatePlanBlock(snippet) {
  if (!fs.existsSync(PLAN_PATH)) return false;
  let plan = fs.readFileSync(PLAN_PATH, 'utf8');
  const block = `${START}\n${snippet.trim()}\n${END}`;
  if (plan.includes(START) && plan.includes(END)) {
    const before = plan.slice(0, plan.indexOf(START));
    const after = plan.slice(plan.indexOf(END) + END.length);
    plan = before + block + after;
  } else {
    plan = plan.trimEnd() + '\n\n' + block + '\n';
  }
  fs.writeFileSync(PLAN_PATH, plan, 'utf8');
  return true;
}

async function main() {
  const seed = JSON.parse(fs.readFileSync(SEED_PATH, 'utf8'));
  const items = [];
  for (const entry of seed) {
    const check = await checkUrl(entry.url);
    const d = decisionOf(check);
    items.push({ ...entry, check, ...d });
  }
  const report = { generatedAt: nowIso(), count: items.length, items };
  fs.mkdirSync(OUT_DIR, { recursive: true });
  fs.writeFileSync(OUT_JSON, JSON.stringify(report, null, 2) + '\n', 'utf8');
  fs.writeFileSync(OUT_MD, renderMd(report), 'utf8');
  const snippet = renderSnippet(report);
  fs.writeFileSync(OUT_SNIPPET, snippet, 'utf8');
  updatePlanBlock(snippet);
  console.log(`source-backlog: ${items.length} checked -> ${path.relative(ROOT, OUT_MD)} (+plan snippet)`);
}

main().catch((err) => { console.error(err); process.exit(1); });
