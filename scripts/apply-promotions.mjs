import fs from "node:fs";
import { blankJobDraft } from "./lib/candidate-job-schema.mjs";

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

if (!fs.existsSync(inputPath)) {
  console.error(`apply-promotions: falta input ${inputPath}`);
  process.exit(1);
}
const approvedRaw = JSON.parse(fs.readFileSync(inputPath, "utf8").replace(/^\uFEFF/, ""));
const items = Array.isArray(approvedRaw) ? approvedRaw : (Array.isArray(approvedRaw.items) ? approvedRaw.items : (Array.isArray(approvedRaw.drafts) ? approvedRaw.drafts : []));
const jobs = JSON.parse(fs.readFileSync(`${base}/data/jobs.json`, "utf8").replace(/^\uFEFF/, ""));
if (!Array.isArray(jobs)) throw new Error("jobs.json debe ser array");

const existingByUrl = new Map();
for (const j of jobs) {
  const cu = canonicalUrl(j["Link original"] || j.url || "");
  if (cu) existingByUrl.set(cu, j);
}
let nextId = Math.max(0, ...jobs.map(j => Number(j.id) || 0)) + 1;
let nextFila = Math.max(0, ...jobs.map(j => Number(j["Nº fila"]) || 0)) + 1;

const results = [];
const toAdd = [];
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
  if (cu && existingByUrl.has(cu)) reasons.push(`duplicate_url_existing_job_${existingByUrl.get(cu).id || "?"}`);
  if (cu && toAdd.some(x => canonicalUrl(x["Link original"]) === cu)) reasons.push("duplicate_url_in_input");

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
  toAdd.push(merged);
  existingByUrl.set(cu, merged);
  results.push({ status: apply ? "applied" : "ready", id: merged.id, cargo, empresa, url });
}

if (apply && toAdd.length > 0) {
  jobs.push(...toAdd);
  fs.writeFileSync(`${base}/data/jobs.json`, JSON.stringify(jobs, null, 2) + "\n", "utf8");
}

const report = {
  generatedAt: new Date().toISOString(),
  mode: apply ? "apply" : "dry-run",
  inputPath,
  totalInput: items.length,
  ready: results.filter(r => r.status === "ready").length,
  applied: results.filter(r => r.status === "applied").length,
  skipped: results.filter(r => r.status === "skipped").length,
  results,
  note: "No auto-promueve. --apply solo escribe si cada item tiene approved:true y evidenceReviewed:true y pasa validaciones."
};
fs.mkdirSync(`${base}/reports`, { recursive: true });
fs.writeFileSync(`${base}/reports/apply-promotions-latest.json`, JSON.stringify(report, null, 2) + "\n", "utf8");
console.log(`apply-promotions: mode=${report.mode} input=${items.length} ready=${report.ready} applied=${report.applied} skipped=${report.skipped}`);
if (!apply) console.log("dry-run: no se escribió data/jobs.json (usa --apply solo con confirmación).");
