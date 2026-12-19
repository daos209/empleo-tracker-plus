import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const candidatesPath = path.join(root, 'data/candidates.json');
const reportsDir = path.join(root, 'reports');
const outArg = process.argv.find(a=>a.startsWith('--out='))?.split('=')[1];
const limit = Number(process.argv.find(a=>a.startsWith('--limit='))?.split('=')[1] || 10);
const lot = process.argv.find(a=>a.startsWith('--lot='))?.split('=')[1] || 'A-auto';

function readJson(p){ return JSON.parse(fs.readFileSync(p,'utf8')); }
function norm(s){ return String(s||'').toLowerCase(); }
function score(x){
  const t = norm([x.Cargo,x.Categoria,x['Categoría'],x['Categor��a'],x.Tags].join(' '));
  const loc = norm([x.Modalidad,x.Ubicacion,x['Ubicación'],x['Ubicaci��n']].join(' '));
  let s=0;
  if (/soporte|help ?desk|mesa|service desk|technical support|it support|tic|sistemas/.test(t)) s+=5;
  if (/junior|jr|trainee|beca/.test(t)) s+=3;
  if (/analista|tecnico|técnico|informatic|developer|desarroll/.test(t)) s+=2;
  if (/remoto|remote|chile|rancagua|o'higgins|ohiggins/.test(loc)) s+=1;
  return s;
}

async function checkUrl(url){
  try {
    const r = await fetch(url, { redirect:'follow', headers:{'user-agent':'Mozilla/5.0'} });
    const text = await r.text();
    const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/\s+/g,' ').trim();
    return { ok:r.ok, status:r.status, title };
  } catch (e) {
    return { ok:false, status:'ERR', title:String(e?.message||e) };
  }
}

const data = readJson(candidatesPath);
const list = Array.isArray(data) ? data : (data.candidates || []);
const seen = new Set();
if (fs.existsSync(reportsDir)) {
  for (const f of fs.readdirSync(reportsDir)) {
    if (!/^v6-6b-lote.*\.md$/i.test(f)) continue;
    const txt = fs.readFileSync(path.join(reportsDir,f),'utf8');
    for (const m of txt.matchAll(/https?:\/\/[^\s|)]+/g)) seen.add(m[0]);
  }
}
const picked = list.filter(x=>x && x['Link original'] && !seen.has(x['Link original']))
  .sort((a,b)=>score(b)-score(a)).slice(0,limit);

const rows=[];
for (const c of picked) {
  const url = c['Link original'];
  const res = await checkUrl(url);
  rows.push({ cargo:c.Cargo||'No verificado', fuente:c.Fuente||'No verificado', url, estado: `${res.ok?'OK':'FAIL'} ${res.status}`, title: res.title || '' });
}

const date = new Date().toISOString().slice(0,10);
const out = outArg || path.join('reports', `v6-6b-lote-${lot}.md`);
const lines = [];
lines.push(`# V6-6b ${lot} (Investigador) - verificación inicial`);
lines.push('');
lines.push(`- Fecha: ${date}`);
lines.push('- Método: fetch HTTP público + título. Sin bypass/login/captcha. No promueve a jobs.json.');
lines.push('');
lines.push('| # | Cargo | Fuente | URL | Estado evidencia | Título |');
lines.push('|---|---|---|---|---|---|');
rows.forEach((r,i)=> lines.push(`| ${i+1} | ${r.cargo.replace(/\|/g,'/')} | ${r.fuente.replace(/\|/g,'/')} | ${r.url} | ${r.estado} | ${r.title.replace(/\|/g,'/').slice(0,80)} |`));
lines.push('');
fs.mkdirSync(path.dirname(path.join(root,out)), { recursive:true });
fs.writeFileSync(path.join(root,out), lines.join('\n') + '\n', 'utf8');
console.log(`Reporte: ${out}`);
console.log(`Seleccionados: ${rows.length}`);
