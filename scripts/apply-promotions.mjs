import fs from "node:fs";
import { blankJobDraft } from "./lib/candidate-job-schema.mjs";
import { normalizeUrl as normalizeUrlKey, urlKeys } from "./lib/url-normalize.mjs";

const base = process.cwd();
const args = process.argv.slice(2);
function arg(name, def = "") {
  const i = args.indexOf(name);
  if (i === -1) return def;
  return args[i + 1] ?? def;
}
const inputPath = arg("--input", "reports/promote-drafts/approved.json");
const apply = args.includes("--apply");
const today = new Date().toISOString().slice(0, 10);

function canonicalUrl(input) {
  return normalizeUrlKey(input);
}

if (!fs.existsSync(inputPath)) {
  console.error(`apply-promotions: falta input ${inputPath}`);
  process.exit(1);
}
const approvedRaw = JSON.parse(fs.readFileSync(inputPath, "utf8").replace(/^\uFEFF/, ""));
const items = Array.isArray(approvedRaw) ? approvedRaw : (Array.isArray(approvedRaw.items) ? approvedRaw.items : (Array.isArray(approvedRaw.drafts) ? approvedRaw.drafts : []));
const jobs = JSON.parse(fs.readFileSync(`${base}/data/jobs.json`, "utf8").replace(/^\uFEFF/, ""));
if (!Array.isArray(jobs)) throw new Error("jobs.json debe ser array");

// Candidatos (opcional): al aplicar una promoción desde Nuevos hallazgos se marca el
// candidato de origen como Promovido con trazabilidad, sin borrar historial.
const candPath = `${base}/data/candidates.json`;
let candidateRaw = null;
let candidateList = [];
if (fs.existsSync(candPath)) {
  candidateRaw = JSON.parse(fs.readFileSync(candPath, "utf8").replace(/^\uFEFF/, ""));
  candidateList = Array.isArray(candidateRaw) ? candidateRaw : (Array.isArray(candidateRaw?.candidates) ? candidateRaw.candidates : []);
}
function findCandidateIndexByUrl(url) {
  const keys = urlKeys(url);
  if (!keys.length) return -1;
  return candidateList.findIndex((c) => {
    const ckeys = [...urlKeys(c?.["Link original"]), ...urlKeys(c?.url), ...urlKeys(c?.link)];
    return ckeys.some((k) => keys.includes(k));
  });
}

const existingByUrl = new Map();
for (const j of jobs) {
  const cu = canonicalUrl(j["Link original"] || j.url || "");
  if (cu) existingByUrl.set(cu, j);
}
let nextId = Math.max(0, ...jobs.map(j => Number(j.id) || 0)) + 1;
let nextFila = Math.max(0, ...jobs.map(j => Number(j["Nº fila"]) || 0)) + 1;

const results = [];
const toAdd = [];
const pendingMarks = [];
for (const item of items) {
  const draft = item.draftJob || item;
  const approved = item.approved === true;
  const evidenceReviewed = item.evidenceReviewed === true;
  const cargo = String(draft.Cargo || "").trim();
  const empresa = String(draft.Empresa || "").trim();
  const url = String(draft["Link original"] || "").trim();
  const fuente = String(draft.Fuente || "").trim();
  const cu = canonicalUrl(url);
  const reasons = [];
  if (!approved) reasons.push("missing_approved_true");
  if (!evidenceReviewed) reasons.push("missing_evidenceReviewed_true");
  if (!cargo || cargo === "No verificado") reasons.push("missing_cargo");
  if (!empresa || empresa === "No verificado") reasons.push("missing_empresa");
  if (!url || url === "No verificado") reasons.push("missing_link_original");
  if (!fuente || fuente === "No verificado") reasons.push("missing_fuente");
  const keys = urlKeys(url);
  const dupExisting = keys.map(k=>existingByUrl.get(k)).find(Boolean);
  if (dupExisting) reasons.push(`duplicate_url_existing_job_${dupExisting.id || "?"}`);
  if (keys.length && toAdd.some(x => urlKeys(x["Link original"]).some(k=>keys.includes(k)))) reasons.push("duplicate_url_in_input");

  if (reasons.length) {
    results.push({ status: "skipped", cargo, empresa, url, reasons });
    continue;
  }

  const baseDraft = blankJobDraft({ today, cargo, empresa, ubicacion: draft["Ubicación"] || draft.Ubicacion, modalidad: draft.Modalidad, fuente, url, fechaPublicacion: draft["Fecha publicación"] || draft["Fecha publicacion"] });
  const merged = { ...baseDraft, ...draft };
  merged.id = nextId++;
  merged["Nº fila"] = nextFila++;
  merged["Última revisión"] = today;
  merged.Notas = String(merged.Notas || "").trim() || `Promovido desde borrador aprobado (${today}) con evidencia revisada.`;
  const candidateSourceUrl = String(item.sourceCandidateUrl || draft?.PromovidoDesdeCandidato?.link || url || "").trim();
  const candidateIdx = candidateSourceUrl ? findCandidateIndexByUrl(candidateSourceUrl) : -1;
  toAdd.push(merged);
  pendingMarks.push({ merged, candidateIdx });
  existingByUrl.set(cu, merged);
  results.push({ status: apply ? "applied" : "ready", id: merged.id, cargo, empresa, url, candidateIdx });
}

const marked = [];
if (apply) {
  for (const { merged, candidateIdx } of pendingMarks) {
    if (candidateIdx < 0) continue;
    const c = candidateList[candidateIdx];
    if (!c) continue;
    const already = String(c.EstadoCandidato || "").toLowerCase() === "promovido" && String(c.PromovidoAVacanteId ?? "") === String(merged.id);
    c.EstadoCandidato = "Promovido";
    c.PromovidoAVacanteId = merged.id;
    c.PromovidoEl = c.PromovidoEl || today;
    marked.push({ candidateIndex: candidateIdx, jobId: merged.id, cargo: c.Cargo, empresa: c.Empresa, alreadyPromoted: already });
  }
  if (toAdd.length > 0) {
    jobs.push(...toAdd);
    fs.writeFileSync(`${base}/data/jobs.json`, JSON.stringify(jobs, null, 2) + "\n", "utf8");
  }
  if (marked.some((m) => !m.alreadyPromoted)) {
    if (Array.isArray(candidateRaw)) fs.writeFileSync(candPath, JSON.stringify(candidateList, null, 2) + "\n", "utf8");
    else if (candidateRaw) { candidateRaw.candidates = candidateList; fs.writeFileSync(candPath, JSON.stringify(candidateRaw, null, 2) + "\n", "utf8"); }
  }
}

const report = {
  generatedAt: new Date().toISOString(),
  mode: apply ? "apply" : "dry-run",
  inputPath,
  totalInput: items.length,
  ready: results.filter(r => r.status === "ready").length,
  applied: results.filter(r => r.status === "applied").length,
  skipped: results.filter(r => r.status === "skipped").length,
  wouldMarkCandidates: pendingMarks.filter((x) => x.candidateIdx >= 0).length,
  candidatesMarked: marked.length,
  candidateMarks: marked,
  results: results.map(({ candidateIdx, ...rest }) => ({ ...rest, sourceCandidateMatched: candidateIdx >= 0 })),
  note: "No auto-promueve. --apply solo escribe si cada item tiene approved:true y evidenceReviewed:true y pasa validaciones. Con --apply, marca como Promovido al candidato de origen (sourceCandidateUrl) sin borrar historial."
};
fs.mkdirSync(`${base}/reports`, { recursive: true });
fs.writeFileSync(`${base}/reports/apply-promotions-latest.json`, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`apply-promotions: mode=${report.mode} input=${items.length} ready=${report.ready} applied=${report.applied} skipped=${report.skipped}`);
if (!apply) console.log("dry-run: no se escribió data/jobs.json (usa --apply solo con confirmación).");
