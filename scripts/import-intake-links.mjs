import fs from "node:fs";

const base = process.cwd();
const input = process.argv[2];
if (!input) {
  console.error("Uso: node scripts/import-intake-links.mjs <archivo.txt|archivo.json>");
  process.exit(2);
}
const raw = fs.readFileSync(input, "utf8").trim();
let items = [];
if (input.endsWith('.json')) {
  const j = JSON.parse(raw);
  items = Array.isArray(j) ? j : (j.links || []);
} else {
  items = raw.split(/\r?\n/).map(l => l.trim()).filter(Boolean).map(line => {
    const url = (line.match(/https?:\/\/\S+/) || [])[0] || '';
    return { url, cargo: line.replace(url,'').replace(/\s*[|;\-]\s*$/,'').trim() || 'No verificado' };
  });
}
const norm = u => { try { const x=new URL(u); x.hash=''; return x.toString().replace(/\/$/,''); } catch { return (u||'').trim(); } };
const intakePath = `${base}/data/intake-links.json`;
const intake = fs.existsSync(intakePath) ? JSON.parse(fs.readFileSync(intakePath,'utf8')) : {note:"Links manuales para scan (sin PII).",links:[]};
const existing = new Set((intake.links||[]).map(x=>norm(x.url||x.link||'')));
let added=0;
for(const it of items){
  const url = norm(it.url || it.link || '');
  if(!/^https?:\/\//.test(url) || existing.has(url)) continue;
  intake.links.push({
    url,
    cargo: it.cargo || it.Cargo || 'No verificado',
    empresa: it.empresa || it.Empresa || 'No verificado',
    fuente: it.fuente || it.Fuente || 'Intake manual',
    ubicacion: it.ubicacion || it['Ubicación'] || 'No verificado',
    modalidad: it.modalidad || it.Modalidad || 'No verificado',
    categoria: it.categoria || it['Categoría'] || 'No verificado',
    resumen: it.resumen || it.Notas || ''
  });
  existing.add(url); added++;
}
fs.writeFileSync(intakePath, JSON.stringify(intake,null,2)+'\n','utf8');
console.log(JSON.stringify({added,total:intake.links.length,file:'data/intake-links.json'},null,2));
