import fs from "node:fs";

const base = process.cwd();
const size = Number(process.argv[2] || 20);
const jobsPath = `${base}/data/jobs.json`;
const jobs = JSON.parse(fs.readFileSync(jobsPath, "utf8"));
const pending = jobs.filter(j => (j["Mención inclusión en oferta"] || "No verificado") === "No verificado");
const normRe = [
  ["Ley 21.015", /21\.?\s?015|ley\s*21\.?015/i],
  ["Ley 21.690", /21\.?\s?690|ley\s*21\.?690/i],
  ["Ley 21.275", /21\.?\s?275|ley\s*21\.?275/i],
];
const mentionRe = /inclusi[oó]n laboral|vacante inclusiva|persona(?:s)? con discapacidad|pcd\b|discapacidad|ajustes razonables|ley de inclusi[oó]n|selecci[oó]n inclusiva/i;
const blockedRe = /captcha|access denied|forbidden|just a moment|enable javascript|checking your browser|cloudflare|incapsula|request blocked/i;
const notFoundRe = /oferta (no )?(disponible|encontrada|ya no existe|expirada|cerrada)|no encontramos esta oferta|p(á|a)gina no encontrada|404|this job is no longer available|job not found/i;

const skipDomains = new Set(["hiringcafe.com","www.chiletrabajos.cl","chiletrabajos.cl","portal.chiletrabajos.cl","cl.computrabajo.com","sclconsultores.pandape.computrabajo.com","duoclaboral.cl","www.laborum.cl","trabajando.cl"]);
const now = new Date().toISOString().slice(0,10);
let reviewed=0, markedNo=0, markedYes=0, skipped=0, errors=0;
const log=[];

async function fetchText(url){
  const ctrl = new AbortController();
  const t = setTimeout(()=>ctrl.abort(), 15000);
  try{
    const res = await fetch(url,{signal:ctrl.signal, headers:{"user-agent":"Mozilla/5.0 (compatible; empleo-tracker-plus/manual-review)","accept":"text/html,application/json;q=0.9,*/*;q=0.8"}});
    const text = await res.text();
    return {ok:res.ok, status:res.status, text};
  } finally { clearTimeout(t); }
}

for (const job of pending){
  if (reviewed + errors >= size) break;
  const url = String(job["Link original"]||"");
  let domain=""; try{ domain=new URL(url).hostname; } catch {}
  if (skipDomains.has(domain)){
    skipped++; log.push({n:job["Nº fila"], url, domain, result:"skip_dominio_manual_o_bloqueado"}); continue;
  }
  try{
    const r = await fetchText(url);
    const text = (r.text||"").slice(0,300000);
    const head = text.slice(0,8000);
    if (!r.ok || blockedRe.test(head)){
      errors++; 
      const note = ` Revisión inclusión lote ${now}: no revisable (${!r.ok ? 'http_'+r.status : 'bloqueo/js/captcha'}); queda No verificado.`;
      if (!String(job["Notas"]||"").includes(note)) job["Notas"] = String(job["Notas"]||"") + note;
      log.push({n:job["Nº fila"], url, domain, result:"blocked_or_http_"+r.status}); continue;
    }
    if (notFoundRe.test(head) && text.length < 4000){
      errors++;
      const note = ` Revisión inclusión lote ${now}: página/oferta no encontrada o no disponible (no es cierre confirmado); queda No verificado para revisión manual.`;
      if (!String(job["Notas"]||"").includes(note)) job["Notas"] = String(job["Notas"]||"") + note;
      log.push({n:job["Nº fila"], url, domain, result:"not_found_or_unavailable_needs_manual_review"}); continue;
    }
    const found = normRe.filter(([_,rx])=>rx.test(text)).map(([n])=>n);
    const mention = found.length>0 || mentionRe.test(text);
    if (mention){
      job["Mención inclusión en oferta"]="Sí";
      job["Norma/ley mencionada"]= found.length? found.join("; ") : "Otra (mención inclusiva sin ley específica)";
      markedYes++;
      log.push({n:job["Nº fila"], url, domain, result:"mencion_si", norms:job["Norma/ley mencionada"]});
    } else {
      job["Mención inclusión en oferta"]="No";
      job["Norma/ley mencionada"]="No mencionada";
      markedNo++;
      log.push({n:job["Nº fila"], url, domain, result:"revisada_sin_mencion"});
    }
    job["Última revisión"] = now;
    job["Notas"] = String(job["Notas"]||"") + ` Revisión inclusión lote ${now}: ${mention ? "mención detectada" : "sin mención detectada en publicación accesible"}.`;
    reviewed++;
    await new Promise(r=>setTimeout(r,800));
  } catch(e){
    errors++; log.push({n:job["Nº fila"], url, domain, result:"error", error:String(e.message||e)});
  }
}

fs.writeFileSync(jobsPath, JSON.stringify(jobs,null,2)+"\n","utf8");
fs.writeFileSync(`${base}/data/jobs.js`, "window.EMPLEO_JOBS = " + JSON.stringify(jobs,null,2) + ";\n", "utf8");
const report = {date:now,batchSize:size,pendingBefore:pending.length,reviewed,markedYes,markedNo,skipped,errors,pendingAfter:jobs.filter(j=>(j["Mención inclusión en oferta"]||"No verificado")==="No verificado").length,log};
const out = `${base}/reports/inclusion-review-batch-${now}.json`;
fs.mkdirSync(`${base}/reports`, {recursive:true});
fs.writeFileSync(out, JSON.stringify(report,null,2)+"\n","utf8");
console.log(JSON.stringify({out, ...report, log:undefined},null,2));
