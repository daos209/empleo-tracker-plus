import fs from "node:fs";

const base = process.cwd();
const candidatesPath = `${base}/data/candidates.json`;
const raw = JSON.parse(fs.readFileSync(candidatesPath, "utf8"));
const data = Array.isArray(raw) ? { candidates: raw } : raw;
const arr = Array.isArray(data.candidates) ? data.candidates : [];
const mark = process.argv.includes("--mark");
const today = new Date().toISOString().slice(0, 10);

const norm = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "").replace(/\s+/g, " ").trim();

function canonicalUrl(input) {
  const s = String(input || "").trim();
  if (!s) return "";
  try {
    const u = new URL(s);
    u.hash = "";
    const drop = new Set(["utm_source","utm_medium","utm_campaign","utm_term","utm_content","fbclid","gclid","ref","source","igshid","mc_cid","mc_eid"]);
    for (const k of [...u.searchParams.keys()]) {
      const lk = k.toLowerCase();
      if (lk.startsWith("utm_") || drop.has(lk)) u.searchParams.delete(k);
    }
    const host = u.hostname.toLowerCase();
    const path = u.pathname.replace(/\/+$/, "") || "/";
    const qs = u.searchParams.toString();
    return `${u.protocol}//${host}${path}${qs ? `?${qs}` : ""}`;
  } catch {
    return s.replace(/#.*$/, "").replace(/\/+$/, "");
  }
}

function fuzzyKey(c) {
  const empresa = norm(c.Empresa);
  const cargo = norm(c.Cargo);
  const ubic = norm(c["Ubicación"] || c.Ubicacion);
  const mod = norm(c.Modalidad);
  if (!empresa || !cargo || empresa === "no verificado" || cargo === "no verificado") return "";
  return `${empresa}||${cargo}||${ubic}||${mod}`;
}

const byCanon = new Map();
const byFuzzy = new Map();
for (const c of arr) {
  const can = canonicalUrl(c["Link original"] || c.Link || "");
  if (can) {
    if (!byCanon.has(can)) byCanon.set(can, []);
    byCanon.get(can).push(c);
  }
  const fk = fuzzyKey(c);
  if (fk) {
    if (!byFuzzy.has(fk)) byFuzzy.set(fk, []);
    byFuzzy.get(fk).push(c);
  }
}

const canonGroups = [...byCanon.entries()].filter(([, v]) => v.length > 1).map(([k, v]) => ({ key: k, count: v.length, items: v.map(c => ({ cargo: c.Cargo, empresa: c.Empresa, url: c["Link original"], estadoRevision: c.EstadoRevision || "", promovido: c.PromovidoAVacanteId || "" })) }));
const fuzzyGroups = [...byFuzzy.entries()].filter(([, v]) => v.length > 1).map(([k, v]) => ({ key: k, count: v.length, items: v.map(c => ({ cargo: c.Cargo, empresa: c.Empresa, ubicacion: c["Ubicación"] || c.Ubicacion, url: c["Link original"], estadoRevision: c.EstadoRevision || "", promovido: c.PromovidoAVacanteId || "" })) }));

let marked = 0;
if (mark) {
  for (const [, group] of byCanon.entries()) {
    if (group.length < 2) continue;
    // keep first promoted/reviewed? prefer one with PromovidoAVacanteId, else first with EstadoRevision, else first
    const sorted = [...group].sort((a,b) => (String(b.PromovidoAVacanteId||"").length - String(a.PromovidoAVacanteId||"").length) || (String(b.EstadoRevision||"").length - String(a.EstadoRevision||"").length));
    const keeper = sorted[0];
    for (const c of sorted.slice(1)) {
      if (String(c.PromovidoAVacanteId || "").trim()) continue;
      if (String(c.EstadoRevision || "").trim()) continue; // don't overwrite existing review
      c.EstadoRevision = "duplicado_posible";
      c.FechaRevision = today;
      c.VerificacionEstado = "Duplicado";
      c.VerificacionFecha = today;
      c.VerificacionNota = `${today} Dedupe: URL canónica duplicada de otro candidato (se conserva registro como evidencia).`;
      c.NotaRevision = `Duplicado ${today} (dedupe): misma URL canónica que "${String(keeper.Cargo||"")}" / "${String(keeper.Empresa||"")}". Se conserva evidencia; no se borra.`;
      marked++;
    }
  }
  if (marked > 0) {
    data.candidateCount = arr.length;
    fs.writeFileSync(candidatesPath, JSON.stringify(data, null, 2) + "\n", "utf8");
  }
}

const report = {
  generatedAt: today,
  mode: mark ? "report_and_mark_canonical_url_duplicates" : "report_only",
  totalCandidates: arr.length,
  canonicalDuplicateGroups: canonGroups.length,
  canonicalDuplicateItems: canonGroups.reduce((a,g)=>a+g.count,0),
  fuzzyDuplicateGroups: fuzzyGroups.length,
  fuzzyDuplicateItems: fuzzyGroups.reduce((a,g)=>a+g.count,0),
  marked,
  note: "No borra candidatos. --mark solo marca duplicados por URL canónica cuando el duplicado no tiene revisión/promoción previa.",
  canonicalGroups: canonGroups.slice(0, 200),
  fuzzyGroups: fuzzyGroups.slice(0, 100),
};
fs.mkdirSync(`${base}/reports`, { recursive: true });
fs.writeFileSync(`${base}/reports/dedupe-candidates.json`, JSON.stringify(report, null, 2) + "\n", "utf8");
const md = [
  "# Dedupe candidatos",
  "",
  `Fecha: ${today}`,
  `Modo: ${report.mode}`,
  `Candidatos: ${arr.length}`,
  `Grupos duplicados URL canónica: ${canonGroups.length} (${report.canonicalDuplicateItems} items)`,
  `Grupos duplicados fuzzy (empresa+cargo+ubicación+modalidad): ${fuzzyGroups.length} (${report.fuzzyDuplicateItems} items)`,
  `Marcados: ${marked}`,
  "",
  "## URL canónica (muestra)",
  ...canonGroups.slice(0,30).flatMap(g => [`- ${g.count}x ${g.key}`, ...g.items.slice(0,4).map(i=>`  - ${i.cargo} | ${i.empresa} | ${i.estadoRevision || 'pendiente'} | ${i.url}`)]),
  "",
  "## Fuzzy (muestra)",
  ...fuzzyGroups.slice(0,20).flatMap(g => [`- ${g.count}x ${g.key}`, ...g.items.slice(0,4).map(i=>`  - ${i.cargo} | ${i.empresa} | ${i.ubicacion || ''} | ${i.estadoRevision || 'pendiente'}`)]),
  "",
  "## Nota",
  "- No se borra nada. `--mark` solo marca duplicados claros por URL canónica sin revisión previa.",
];
fs.writeFileSync(`${base}/reports/dedupe-candidates.md`, md.join("\n"), "utf8");
console.log(`dedupe: canonGroups=${canonGroups.length} fuzzyGroups=${fuzzyGroups.length} marked=${marked} mode=${report.mode}`);
