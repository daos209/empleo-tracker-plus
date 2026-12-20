import fs from "node:fs";

const base = process.cwd();
const candidatesPath = `${base}/data/candidates.json`;
const promotablesPath = `${base}/reports/promotables.json`;
if (!fs.existsSync(promotablesPath)) {
  console.log("auto-triage: no existe reports/promotables.json, omitiendo");
  process.exit(0);
}
const data = JSON.parse(fs.readFileSync(candidatesPath, "utf8"));
const promo = JSON.parse(fs.readFileSync(promotablesPath, "utf8"));
const items = Array.isArray(promo.items) ? promo.items : [];
const byUrl = new Map((data.candidates || []).map(c => [String(c["Link original"] || "").trim(), c]));
const today = new Date().toISOString().slice(0, 10);
let changed = 0;
const touched = [];

for (const it of items) {
  if (it.verificacion !== "no_encontrada_o_cerrada") continue;
  const c = byUrl.get(String(it.url || "").trim());
  if (!c) continue;
  const reviewed = String(c.EstadoRevision || "").trim();
  const promoted = String(c.PromovidoAVacanteId || "").trim();
  if (reviewed || promoted) continue;
  c.VerificacionEstado = "No encontrada";
  c.VerificacionFecha = today;
  c.VerificacionNota = `${today} Auto-triage (cola B/promotables): URL no encontrada o cerrada por verificación HTTP. Sin promoción.`;
  c.EstadoRevision = "descartado_cerrada";
  c.FechaRevision = today;
  c.NotaRevision = `Descartado ${today} (auto-triage): URL no encontrada/cerrada en verificación automática de cola B; evidencia HTTP, sin bypass.`;
  changed++;
  touched.push(it.url);
}

if (changed > 0) {
  data.candidateCount = (data.candidates || []).length;
  fs.writeFileSync(candidatesPath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

fs.writeFileSync(`${base}/reports/auto-triage-latest.json`, JSON.stringify({
  generatedAt: today,
  changed,
  touched,
  rule: "only_no_encontrada_o_cerrada_marked_as_descartado_cerrada",
}, null, 2) + "\n", "utf8");

console.log(`auto-triage: changed=${changed}`);
