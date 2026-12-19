import fs from 'node:fs';
import path from 'node:path';

const root = process.cwd();
const jobs = JSON.parse(fs.readFileSync(path.join(root,'data/jobs.json'),'utf8'));
const limit = Number((process.argv.find(a=>a.startsWith('--limit='))||'').split('=')[1] || 20);
const outArg = (process.argv.find(a=>a.startsWith('--out='))||'').split('=')[1];

function norm(s){ return String(s||'').toLowerCase(); }
function isNo(v){ return norm(v) === 'no verificado' || norm(v).startsWith('no verificado'); }
function isOpen(j){ return !j.Cerrada && !j.Expirada && norm(j.Estado) !== 'cerrada' && norm(j.Estado) !== 'expirada' && norm(j.Estado) !== 'descartada'; }
function isPriority(j){
  const rank = norm(j.Ranking);
  const fam = norm(j['Familia de cargo']);
  const loc = norm(j['Ubicación'] || j.Ubicacion);
  const cargo = norm(j.Cargo);
  const mod = norm(j.Modalidad);
  return rank==='a' || rank==='b' || loc.includes("o'higgins") || loc.includes('ohiggins') || loc.includes('rancagua') || fam==='ti' || /soporte|help ?desk|junior|sistemas|inform/.test(cargo) || /remoto|hibrido|híbrido/.test(mod);
}
function modalityBoost(j){
  const mod = norm(j.Modalidad);
  const loc = norm(j['Ubicación'] || j.Ubicacion);
  let b=0;
  if (/remoto/.test(mod)) b+=2;
  if (/hibrido|híbrido/.test(mod)) b+=1;
  if (loc.includes("o'higgins") || loc.includes('ohiggins') || loc.includes('rancagua') || loc.includes('chimbarongo') || loc.includes('curico') || loc.includes('curicó')) b+=2;
  return b;
}
function companyHints(j, all){
  const name = norm(j.Empresa);
  const raw = String(j.Empresa||'').trim().toLowerCase();
  const generic = !name || name==='no verificado' || raw==='confidencial' || raw==='empresa confidencial' || raw.includes('confidencial');
  if(generic) return 'empresa_confidencial_o_no_visible: no cruzar por nombre';
  const others = all.filter(x=>x!==j && norm(x.Empresa)===name);
  if(!others.length) return '';
  const mods = [...new Set(others.map(x=>String(x.Modalidad||'').trim()).filter(x=>x && !isNo(x)))];
  const links = others.length;
  return `dup_empresa=${links}${mods.length?`;modalidad_en_otros=${mods.slice(0,2).join('/')}`:''}`;
}
const keyFields = ['Salario','Modalidad','Fecha publicación','Fecha expira','Tipo','Seniority','Requisitos'];

const rows = jobs.filter(isOpen).map(j=>{
  const missing = keyFields.filter(k=>isNo(j[k]));
  return {j, missing, score: (isPriority(j)?10:0) + modalityBoost(j) + missing.length};
}).filter(x=>x.missing.length>0).sort((a,b)=>b.score-a.score || (a.j['Nº fila']-b.j['Nº fila'])).slice(0,limit);

async function checkUrl(url){
  try {
    const r = await fetch(url, { redirect:'follow', headers:{'user-agent':'Mozilla/5.0'} });
    const text = await r.text();
    const title = (text.match(/<title[^>]*>([\s\S]*?)<\/title>/i)?.[1] || '').replace(/\s+/g,' ').trim();
    const body = norm(text.replace(/<[^>]+>/g,' '));
    const hints = [];
    if (/(\$|clp|usd|uf|sueldo|renta|salario)/.test(body)) hints.push('salario?');
    if (/(remoto|hibrido|híbrido|presencial)/.test(body)) hints.push('modalidad?');
    if (/(publicad|vigente|expira|cierra|deadline)/.test(body)) hints.push('fecha?');
    if (/(jornada completa|part[- ]?time|full[- ]?time|practica|práctica)/.test(body)) hints.push('tipo?');
    if (r.status===403 || r.status===401 || /captcha|cloudflare|just a moment/.test(body)) hints.push('bloqueo/login/captcha');
    return { ok:r.ok, status:r.status, title, hints: hints.join(', ') || 'sin señales claras' };
  } catch (e) {
    return { ok:false, status:'ERR', title:String(e?.message||e).slice(0,120), hints:'error red' };
  }
}

const date = new Date().toISOString().slice(0,10);
const out = outArg || path.join('reports', `review-noverificados-${date}.md`);
const lines = [];
lines.push(`# Revisión web de campos No verificado (priorizados)`);
lines.push('');
lines.push(`- Fecha: ${date}`);
lines.push(`- Criterio: vacantes abiertas, prioriza A/B/O'Higgins/TI-junior, campos clave = ${keyFields.join(', ')}`);
lines.push('- Método: HTTP público + título/señales simples. Sin bypass/login/captcha. No modifica jobs.json.');
lines.push('');
lines.push('| # | Nº | Cargo | Empresa | Ranking | Campos No verificado | URL | Estado | Señales | Título |');
lines.push('|---|---:|---|---|---|---|---|---|---|---|');
let i=0;
for (const {j, missing} of rows) {
  i++;
  const url = j['Link original'] || '';
  const res = url ? await checkUrl(url) : {ok:false,status:'SIN_URL',title:'',hints:'sin url'};
  const hint = [res.hints, companyHints(j,jobs)].filter(Boolean).join(' | ');
  lines.push(`| ${i} | ${j['Nº fila']||''} | ${String(j.Cargo||'').replace(/\|/g,'/')} | ${String(j.Empresa||'').replace(/\|/g,'/')} | ${j.Ranking||''} | ${missing.join('; ')} | ${url} | ${res.ok?'OK':'FAIL'} ${res.status} | ${hint.replace(/\|/g,'/')} | ${String(res.title||'').replace(/\|/g,'/').slice(0,80)} |`);
}
lines.push('');
lines.push(`Total revisadas: ${rows.length}`);
fs.mkdirSync(path.dirname(path.join(root,out)), {recursive:true});
fs.writeFileSync(path.join(root,out), lines.join('\n') + '\n', 'utf8');
console.log(`Reporte: ${out}`);
console.log(`Total: ${rows.length}`);
