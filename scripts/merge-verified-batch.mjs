import fs from "node:fs";
import path from "node:path";
import { blankJobDraft } from "./lib/candidate-job-schema.mjs";
import { urlKeys } from "./lib/url-normalize.mjs";

// Reforma de ingreso verificado (2026-12-22):
// - data/jobs.json sigue siendo el unico tracker canonico de vacantes verificadas.
// - data/verified-intake/*.json contiene lotes ordenados por fecha/fuente, con evidencia por item.
// - Dry-run por defecto. --apply solo escribe si el lote tiene approved:true y evidenceReviewed:true,
//   cada item tiene evidencia y pasa validaciones/dedupe. No hace commit/push ni contacta/postula.
const base = process.cwd();
const args = process.argv.slice(2);
const apply = args.includes("--apply");
const today = new Date().toISOString().slice(0, 10);

function argValue(name) {
  const i = args.indexOf(name);
  return i >= 0 ? String(args[i + 1] || "") : "";
}

const inputArg = argValue("--input");
const positional = [];
for (let i = 0; i < args.length; i++) {
  const a = args[i];
  if (a === "--input") { i++; continue; }
  if (a.startsWith("--")) continue;
  positional.push(a);
}
const inputDir = path.join(base, "data", "verified-intake");
let inputPaths = inputArg ? [inputArg] : positional;
if (!inputPaths.length && fs.existsSync(inputDir)) {
  inputPaths = fs.readdirSync(inputDir)
    .filter((f) => f.toLowerCase().endsWith(".json"))
    .sort()
    .map((f) => path.join(inputDir, f));
}
if (!inputPaths.length) {
  console.error("merge-verified-batch: no hay lotes en data/verified-intake/ ni --input <archivo.json>");
  process.exit(1);
}

function readJson(file) {
  return JSON.parse(fs.readFileSync(file, "utf8").replace(/^\uFEFF/, ""));
}

const jobsPath = path.join(base, "data", "jobs.json");
const jobs = readJson(jobsPath);
if (!Array.isArray(jobs)) throw new Error("data/jobs.json debe ser un array");

const companiesPath = path.join(base, "data", "companies.json");
let companies = [];
if (fs.existsSync(companiesPath)) {
  const rawCompanies = readJson(companiesPath);
  companies = Array.isArray(rawCompanies) ? rawCompanies : (Array.isArray(rawCompanies?.companies) ? rawCompanies.companies : []);
}

const batches = [];
for (const rawPath of inputPaths) {
  const file = fs.existsSync(rawPath) ? rawPath : path.resolve(base, rawPath);
  if (!fs.existsSync(file)) {
    console.error(`merge-verified-batch: no existe input ${rawPath}`);
    process.exit(1);
  }
  const raw = readJson(file);
  const items = Array.isArray(raw) ? raw : (Array.isArray(raw?.items) ? raw.items : null);
  if (!Array.isArray(items)) {
    console.error(`merge-verified-batch: ${rawPath} debe ser array o tener items[]`);
    process.exit(1);
  }
  batches.push({ file, raw, items });
}

function isBatchApproved(raw) {
  return Array.isArray(raw) ? raw.every((item) => item?.approved === true) : raw?.approved === true;
}
function isBatchEvidenceReviewed(raw) {
  return Array.isArray(raw) ? raw.every((item) => item?.evidenceReviewed === true) : raw?.evidenceReviewed === true;
}

if (apply) {
  const blocked = batches.filter((b) => !isBatchApproved(b.raw) || !isBatchEvidenceReviewed(b.raw));
  if (blocked.length) {
    console.error("merge-verified-batch: --apply bloqueado; el lote requiere approved:true y evidenceReviewed:true.");
    for (const b of blocked) console.error(`- ${path.relative(base, b.file) || b.file}`);
    console.error("Dry-run no modifica datos. La aprobación explícita se registra en el lote antes de aplicar.");
    process.exit(1);
  }
}

const allowedEstado = ["Abierta", "Activa", "Por revisar", "Postulada", "En proceso", "Cerrada", "Expirada", "Descartada"];
const allowedMatch = ["Alto", "Medio", "Bajo", "No evaluado"];
const allowedRanking = ["A", "B", "C", "D", "E"];
const allowedFamily = ["TI", "Adyacente", "No TI", "No evaluado"];
const allowedLey = ["Sí", "No", "No verificado", "No aplica"];
const allowedMencion = ["Sí", "No", "No verificado"];
const allowedNorma = new Set(["No mencionada", "No verificado", "Ley 21.015", "Ley 21.690", "Ley 21.275", "Otra", "Otra (mención inclusiva sin ley específica)"]);

function normText(value) {
  return String(value ?? "").normalize("NFD").replace(/[\u0300-\u036f]/g, "").toLowerCase().replace(/[^a-z0-9]+/g, " ").trim();
}
function tokenize(value) {
  return new Set(normText(value).split(" ").filter((t) => t.length > 2));
}
function jaccard(a, b) {
  if (!a.size || !b.size) return 0;
  let inter = 0;
  for (const t of a) if (b.has(t)) inter++;
  return inter / (a.size + b.size - inter);
}

const companyByName = new Map();
for (const c of companies) {
  const key = normText(c?.Empresa || c?.["Empresa"]);
  if (key && !companyByName.has(key)) companyByName.set(key, c);
}

const existingUrlMap = new Map();
const plannedUrlMap = new Map();
function indexUrls(map, url, job) {
  for (const key of urlKeys(url)) if (key && !map.has(key)) map.set(key, job);
}
for (const job of jobs) indexUrls(existingUrlMap, job?.["Link original"] || job?.url || "", job);

const duplicatePool = jobs.map((job) => ({
  ref: job,
  empresaNorm: normText(job.Empresa),
  cargoNorm: normText(job.Cargo),
  cargoTokens: tokenize(job.Cargo)
}));
function findPossibleDuplicates(empresa, cargo) {
  const empresaNorm = normText(empresa);
  const cargoNorm = normText(cargo);
  const cargoTokens = tokenize(cargo);
  if (!empresaNorm || !cargoNorm) return [];
  return duplicatePool
    .filter((x) => x.empresaNorm === empresaNorm && (x.cargoNorm === cargoNorm || jaccard(cargoTokens, x.cargoTokens) >= 0.75))
    .slice(0, 5)
    .map((x) => ({
      id: x.ref.id ?? null,
      "Nº fila": x.ref["Nº fila"] ?? null,
      Cargo: x.ref.Cargo,
      Estado: x.ref.Estado,
      Link: x.ref["Link original"]
    }));
}

let nextId = Math.max(0, ...jobs.map((j) => Number(j.id) || 0)) + 1;
let nextFila = Math.max(0, ...jobs.map((j) => Number(j["Nº fila"]) || 0)) + 1;

const results = [];
const plannedAdds = [];
const batchSummaries = [];

for (const batch of batches) {
  const { raw, file, items } = batch;
  const batchId = (!Array.isArray(raw) && String(raw.batchId || "").trim()) || path.basename(file, ".json");
  const reviewedAt = (!Array.isArray(raw) && String(raw.reviewedAt || raw.fecha || "").trim()) || today;
  const batchApproved = isBatchApproved(raw);
  const batchEvidenceReviewed = isBatchEvidenceReviewed(raw);
  const summary = {
    batchId,
    inputPath: (path.relative(base, file) || file).split(path.sep).join("/"),
    batchApproved,
    approved: batchApproved,
    evidenceReviewed: batchEvidenceReviewed,
    total: items.length,
    ready: 0,
    applied: 0,
    skipped: 0
  };

  for (let idx = 0; idx < items.length; idx++) {
    const item = items[idx] || {};
    let draftRaw = item.draftJob || item.job;
    if (!draftRaw) {
      const { evidence, evidenceReviewed, approved, ...rest } = item;
      draftRaw = rest;
    }
    const evidence = item.evidence || (!Array.isArray(raw) ? raw.evidence : null) || null;
    const cargo = String(draftRaw.Cargo || "").trim();
    const empresa = String(draftRaw.Empresa || "").trim();
    const url = String(draftRaw["Link original"] || "").trim();
    const fuente = String(draftRaw.Fuente || "").trim();
    const estado = draftRaw.Estado ?? "Activa";
    const reasons = [];

    if (!(item.evidenceReviewed === true || batchEvidenceReviewed)) reasons.push("missing_evidenceReviewed_true");
    if (!evidence || !String(evidence.summary || "").trim() || !String(evidence.url || "").trim()) reasons.push("missing_evidence_summary_or_url");
    if (!cargo || cargo === "No verificado") reasons.push("missing_cargo");
    if (!empresa || empresa === "No verificado") reasons.push("missing_empresa");
    if (!url || url === "No verificado") reasons.push("missing_link_original");
    else if (!/^https?:\/\//i.test(url)) reasons.push("invalid_link_original");
    if (!fuente || fuente === "No verificado") reasons.push("missing_fuente");
    if (!allowedEstado.includes(estado)) reasons.push("invalid_estado");

    if (!allowedMatch.includes(draftRaw["Match con perfil"])) reasons.push("missing_or_invalid_match");
    if (!allowedRanking.includes(draftRaw.Ranking)) reasons.push("missing_or_invalid_ranking");
    if (!allowedFamily.includes(draftRaw["Familia de cargo"])) reasons.push("missing_or_invalid_familia");
    const pct = draftRaw["Porcentaje ingreso"];
    if (typeof pct !== "number" || !Number.isFinite(pct) || pct < 0 || pct > 100) reasons.push("missing_or_invalid_porcentaje");
    if (draftRaw["Ley inclusión"] !== undefined && !allowedLey.includes(draftRaw["Ley inclusión"])) reasons.push("invalid_ley_inclusion");
    if (draftRaw["Mención inclusión en oferta"] !== undefined && !allowedMencion.includes(draftRaw["Mención inclusión en oferta"])) reasons.push("invalid_mencion_inclusion");
    if (draftRaw["Norma/ley mencionada"] !== undefined) {
      const parts = String(draftRaw["Norma/ley mencionada"]).split(";").map((x) => x.trim()).filter(Boolean);
      if (parts.some((p) => !allowedNorma.has(p) && !p.startsWith("Otra"))) reasons.push("invalid_norma_ley");
    }

    const keys = urlKeys(url);
    const evidenceKeys = evidence?.url ? urlKeys(evidence.url) : [];
    if (keys.length && evidenceKeys.length && !evidenceKeys.some((k) => keys.includes(k))) reasons.push("evidence_url_mismatch");
    const dupExisting = keys.map((k) => existingUrlMap.get(k)).find(Boolean);
    const dupPlanned = keys.map((k) => plannedUrlMap.get(k)).find(Boolean);
    if (dupExisting) reasons.push(`duplicate_url_existing_job_${dupExisting.id ?? dupExisting["Nº fila"] ?? "?"}`);
    else if (dupPlanned) reasons.push(`duplicate_url_in_batch_or_planned_${dupPlanned.id ?? dupPlanned["Nº fila"] ?? "?"}`);

    if (reasons.length) {
      results.push({ batchId, itemIndex: idx, status: "skipped", cargo, empresa, url, reasons });
      summary.skipped++;
      continue;
    }

    const baseDraft = blankJobDraft({
      today,
      cargo,
      empresa,
      ubicacion: draftRaw["Ubicación"] ?? draftRaw.Ubicacion,
      modalidad: draftRaw.Modalidad,
      fuente,
      url,
      fechaPublicacion: draftRaw["Fecha publicación"] ?? draftRaw["Fecha publicacion"]
    });
    baseDraft.Notas = "";
    baseDraft["Fuente URL"] = url;

    const merged = { ...baseDraft, ...draftRaw };
    merged.id = nextId++;
    merged["Nº fila"] = nextFila++;
    merged["Última revisión"] = today;

    const company = companyByName.get(normText(empresa));
    if (!merged["Nº empresa"] || merged["Nº empresa"] === "No verificado") {
      merged["Nº empresa"] = company ? company["Nº empresa"] : "No verificado";
    }
    if ((!merged.Marca || merged.Marca === "No verificado") && company && company.Marca) merged.Marca = company.Marca;
    merged.Origen = String(draftRaw.Origen || `Lote verificado ${batchId}`);
    merged["Lote verificado"] = batchId;
    merged["Evidencia revisada el"] = String(evidence.checkedAt || reviewedAt);
    if (!merged["Próximo paso"] || merged["Próximo paso"] === "No verificado") {
      merged["Próximo paso"] = "Revisar y decidir postulación manual; sin envío automático.";
    }

    const evidenceSummary = String(evidence.summary || "").replace(/\s+/g, " ").trim();
    const noteBase = draftRaw.Notas && draftRaw.Notas !== "No verificado" && !/^Borrador generado desde promotables/.test(String(draftRaw.Notas))
      ? String(draftRaw.Notas).trim()
      : "";
    merged.Notas = [
      noteBase,
      `Evidencia revisada ${String(evidence.checkedAt || reviewedAt)}: ${evidenceSummary}`,
      `Lote verificado ${batchId}; no implica postulación ni contacto automático.`
    ].filter(Boolean).join(" | ");

    const warnings = [];
    if (!batchApproved) warnings.push("pending_batch_approved_true");
    const possibleDuplicates = findPossibleDuplicates(empresa, cargo);
    if (possibleDuplicates.length) warnings.push("possible_duplicate_company_cargo");

    for (const key of keys) if (key && !plannedUrlMap.has(key)) plannedUrlMap.set(key, merged);
    duplicatePool.push({
      ref: merged,
      empresaNorm: normText(merged.Empresa),
      cargoNorm: normText(merged.Cargo),
      cargoTokens: tokenize(merged.Cargo)
    });
    plannedAdds.push({ batchId, merged });
    results.push({
      batchId,
      itemIndex: idx,
      status: apply ? "applied" : "ready",
      id: merged.id,
      fila: merged["Nº fila"],
      cargo,
      empresa,
      url,
      warnings,
      possibleDuplicates
    });
    if (apply) summary.applied++; else summary.ready++;
  }
  batchSummaries.push(summary);
}

const report = {
  generatedAt: new Date().toISOString(),
  mode: apply ? "apply" : "dry-run",
  totalInput: results.length,
  ready: results.filter((r) => r.status === "ready").length,
  applied: results.filter((r) => r.status === "applied").length,
  skipped: results.filter((r) => r.status === "skipped").length,
  firstNewId: plannedAdds.length ? Math.min(...plannedAdds.map((x) => Number(x.merged.id))) : nextId,
  firstNewFila: plannedAdds.length ? Math.min(...plannedAdds.map((x) => Number(x.merged["Nº fila"]))) : nextFila,
  batches: batchSummaries,
  results
};

if (apply && plannedAdds.length) {
  jobs.push(...plannedAdds.map((x) => x.merged));
  fs.writeFileSync(jobsPath, JSON.stringify(jobs, null, 2) + "\n", "utf8");
}

fs.mkdirSync(path.join(base, "reports"), { recursive: true });
fs.writeFileSync(path.join(base, "reports", "verified-merge-latest.json"), JSON.stringify(report, null, 2) + "\n", "utf8");

console.log(`merge-verified-batch: mode=${report.mode} lotes=${batches.length} input=${report.totalInput} ready=${report.ready} applied=${report.applied} skipped=${report.skipped}`);
for (const b of batchSummaries) {
  console.log(`- ${b.batchId}: approved=${b.approved} evidenceReviewed=${b.evidenceReviewed} ready=${b.ready} applied=${b.applied} skipped=${b.skipped}`);
}
if (!apply) {
  console.log("dry-run: no se escribió data/jobs.json (usa --apply solo con aprobación explícita y lote approved:true).");
}
