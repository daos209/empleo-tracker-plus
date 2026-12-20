import fs from "node:fs";

const base = process.cwd();
const candidatesPath = `${base}/data/candidates.json`;
const promotablesPath = `${base}/reports/promotables.json`;
if (!fs.existsSync(promotablesPath)) {
  console.log("auto-triage: no existe reports/promotables.json, omitiendo");
  process.exit(0);
}
const raw = JSON.parse(fs.readFileSync(candidatesPath, "utf8"));
const data = Array.isArray(raw) ? { candidates: raw } : raw;
if (!Array.isArray(data.candidates)) data.candidates = [];
const promo = JSON.parse(fs.readFileSync(promotablesPath, "utf8"));
const items = Array.isArray(promo.items) ? promo.items : [];
const byUrl = new Map((data.candidates || []).map(c => [String(c["Link original"] || "").trim(), c]));
const today = new Date().toISOString().slice(0, 10);
let changed = 0;
const touched = [];

const norm = (v) => String(v || "").toLowerCase().normalize("NFD").replace(/[\u0300-\u036f]/g, "");
function isChile(c) {
  const t = norm([c["Ubicación"], c.Ubicacion, c["Modalidad"]].join(" "));
  return /chile|\bcl\b|rancagua|chimbarongo|o.?higgins|curico|santiago|valparaiso|concepcion|temuco|antofagasta|coquimbo|puerto montt/.test(t);
}
function isRemoteLatamWide(c) {
  const t = norm([c["Ubicación"], c.Ubicacion, c["Modalidad"]].join(" "));
  return /latam|latin america|americas|worldwide|anywhere|global|remote/.test(t) && !/only|solo|residencia obligatoria/.test(t);
}
function isOHiggins(c) {
  const t = norm([c["Ubicación"], c.Ubicacion, c.Resumen, c.Cargo].join(" "));
  return /rancagua|chimbarongo|o.?higgins|machali|san fernando|rengo|santa cruz|graneros|requinoa|peumo/.test(t);
}
function isObviousNonTI(c) {
  const t = norm([c.Cargo, c["Categoría"], c.Categoria, c.Tags, c.Resumen].join(" "));
  return /conductor|bodegu|aseo|cocin|garzon|vendedor|chofer|mecanico|pizzero|lavador|copero|tutor|socioeducativo|sociolaboral|psicolog|kinesiolog|prevencionista|enfermer|odontolog|veterinari|agronom|contador|accountant|abogad|medic[oa]|farmac|matrona|nutricion|fonoaudiolog|terapeuta|docente|profesor|parvul|gasfiter|electricista(?!.*software)|soldador|tornero|operario|jornal|cosecha|camion|peoneta|guardia de seguridad|auxiliar de aseo|reponedor|cajero|barista|mozo|panader|pasteler|peluquer|estetic/.test(t);
}
function hasTISignal(c) {
  const t = norm([c.Cargo, c["Categoría"], c.Categoria, c.Tags, c.Resumen].join(" "));
  return /\b(ti|it|soporte|support|helpdesk|mesa de ayuda|service desk|datos|data|analista|developer|desarrollador|software|programador|qa|devops|sre|cloud|infra|sistemas|informatica|tecnolog|ciberseguridad|security|network|redes|bi\b|sql|python|java|web|frontend|backend|full.?stack|automation|automatizacion|machine learning|ia\b|ai\b|microinformatic)\b/.test(t);
}
function isSenior(c) {
  const t = norm([c.Cargo, c.Resumen].join(" "));
  return /\b(senior|sr\.|lead|principal|staff|manager|director|architect|head|jefe|gerente|experto|expert|specialist iii|specialist iv|iii|iv|v)\b/.test(t) && !/\b(junior|jr|trainee|semi senior|semisenior|ssr)\b/.test(t);
}

function classify(c, item) {
  const ver = item.verificacion;
  const blocked = ver === "bloqueada_o_manual";
  const notFound = ver === "no_encontrada_o_cerrada";
  const chile = isChile(c);
  const remoteWide = isRemoteLatamWide(c);
  const oh = isOHiggins(c);
  const nonTI = isObviousNonTI(c);
  const ti = hasTISignal(c);
  const senior = isSenior(c);

  if (notFound) {
    return { estado: "descartado_cerrada", verif: "No encontrada", nota: `${today} Auto-triage (cola B/promotables): URL no encontrada o cerrada por verificación HTTP. Sin promoción.`, rev: `Descartado ${today} (auto-triage): URL no encontrada/cerrada en verificación automática de cola B; evidencia HTTP, sin bypass.` };
  }

  // Ambiguous: keep for human review
  if (oh && (ti || !nonTI)) return null;
  if (chile && ti && !senior) return null; // possible fit, needs review
  if (chile && ti && senior) {
    return { estado: "descartado_seniority", verif: blocked ? "No verificable" : "Verificado por metadata", nota: `${today} Auto-triage metadata: Chile TI pero seniority alta para perfil junior (evidencia: título/metadata). ${blocked ? "URL bloqueada/manual." : ""}`, rev: `Descartado ${today} (auto-triage): seniority alta/no junior para perfil Daniel; ${blocked ? "fuente bloqueada/manual, metadata usada como evidencia." : "metadata pública."}` };
  }

  if (nonTI) {
    return { estado: "descartado_no_calce", verif: blocked ? "No verificable" : "Verificado por metadata", nota: `${today} Auto-triage metadata: rubro no TI/no adyacente (${blocked ? "bloqueada/manual" : "accesible"}). Sin promoción.`, rev: `Descartado ${today} (auto-triage): no calce (rubro no TI). Evidencia: título/metadata${blocked ? "; URL bloqueada/manual" : ""}.` };
  }

  if (!chile && !remoteWide) {
    return { estado: "descartado_ubicacion", verif: blocked ? "No verificable" : "Verificado por metadata", nota: `${today} Auto-triage metadata: ubicación no Chile/no O'Higgins y no remoto LATAM/global compatible. ${blocked ? "URL bloqueada/manual." : ""}`, rev: `Descartado ${today} (auto-triage): ubicación fuera de alcance Chile/O'Higgins/remoto compatible. Evidencia: metadata${blocked ? "; URL bloqueada/manual" : ""}.` };
  }

  if (senior && !ti) {
    return { estado: "descartado_no_calce", verif: blocked ? "No verificable" : "Verificado por metadata", nota: `${today} Auto-triage metadata: rol senior/no TI y sin calce junior objetivo. ${blocked ? "URL bloqueada/manual." : ""}`, rev: `Descartado ${today} (auto-triage): senior/no TI, sin calce. Evidencia: metadata${blocked ? "; URL bloqueada/manual" : ""}.` };
  }

  if (senior && ti && !chile) {
    return { estado: "descartado_seniority", verif: blocked ? "No verificable" : "Verificado por metadata", nota: `${today} Auto-triage metadata: TI senior fuera de Chile/O'Higgins (remoto/LATAM no suficiente para senior). ${blocked ? "URL bloqueada/manual." : ""}`, rev: `Descartado ${today} (auto-triage): TI senior fuera de alcance prioritario (no Chile/O'Higgins). Evidencia: metadata${blocked ? "; URL bloqueada/manual" : ""}.` };
  }

  if (!ti && !chile) {
    return { estado: "descartado_no_calce", verif: blocked ? "No verificable" : "Verificado por metadata", nota: `${today} Auto-triage metadata: sin señal TI y fuera de Chile. ${blocked ? "URL bloqueada/manual." : ""}`, rev: `Descartado ${today} (auto-triage): sin señal TI y ubicación no prioritaria. Evidencia: metadata${blocked ? "; URL bloqueada/manual" : ""}.` };
  }

  // Ambiguous remaining: leave for human review
  return null;
}

for (const it of items) {
  const c = byUrl.get(String(it.url || "").trim());
  if (!c) continue;
  const reviewed = String(c.EstadoRevision || "").trim();
  const promoted = String(c.PromovidoAVacanteId || "").trim();
  if (reviewed || promoted) continue;
  const decision = classify(c, it);
  if (!decision) continue;
  c.VerificacionEstado = decision.verif;
  c.VerificacionFecha = today;
  c.VerificacionNota = decision.nota;
  c.EstadoRevision = decision.estado;
  c.FechaRevision = today;
  c.NotaRevision = decision.rev;
  changed++;
  touched.push({ url: it.url, estado: decision.estado, cargo: c.Cargo || '' });
}

if (changed > 0) {
  data.candidateCount = (data.candidates || []).length;
  fs.writeFileSync(candidatesPath, JSON.stringify(data, null, 2) + "\n", "utf8");
}

fs.writeFileSync(`${base}/reports/auto-triage-latest.json`, JSON.stringify({
  generatedAt: today,
  changed,
  totalInspected: items.length,
  rule: "conservative_metadata_triage_no_promote_no_ambiguous_ti_junior_chile",
  touched,
}, null, 2) + "\n", "utf8");

console.log(`auto-triage: inspected=${items.length} changed=${changed}`);
