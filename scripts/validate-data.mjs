import fs from "node:fs";

function readJson(p) { return JSON.parse(fs.readFileSync(p, "utf8")); }
function isStr(v) { return typeof v === "string"; }
function isNonEmptyStr(v) { return isStr(v) && v.trim().length > 0; }
function isNum(v) { return typeof v === "number" && Number.isFinite(v); }

const errors = [];
const warns = [];
function err(file, where, msg) { errors.push(`${file} ${where}: ${msg}`); }
function warn(file, where, msg) { warns.push(`${file} ${where}: ${msg}`); }
function checkEnum(file, where, v, allowed, severity="error") {
  if (!allowed.includes(v)) (severity==="warn"?warn:err)(file, where, `valor no estándar "${v}" (esperado: ${allowed.join(", ")})`);
}

// Jobs
const jobs = readJson("data/jobs.json");
if (!Array.isArray(jobs)) err("data/jobs.json", "$", "debe ser array");
const jobIds = new Set();
const allowedMatch = ["Alto", "Medio", "Bajo", "No evaluado"];
const allowedRanking = ["A", "B", "C", "D", "E"];
const allowedFamily = ["TI", "Adyacente", "No TI", "No evaluado"];
for (const [i, j] of (Array.isArray(jobs)?jobs:[]).entries()) {
  const where = `[#${i} Nº${j?.["Nº fila"] ?? "?"}]`;
  if (!isNum(j?.["Nº fila"])) err("data/jobs.json", where, "Nº fila numérico requerido");
  else if (jobIds.has(j["Nº fila"])) err("data/jobs.json", where, "Nº fila duplicado");
  else jobIds.add(j["Nº fila"]);
  for (const k of ["Empresa", "Cargo", "Link original", "Estado", "Última revisión"]) {
    if (!isNonEmptyStr(j?.[k])) err("data/jobs.json", where, `${k} requerido`);
  }
  if (isStr(j?.["Link original"]) && !/^https?:\/\//.test(j["Link original"])) err("data/jobs.json", where, "Link original debe ser http(s)");
  if (isNonEmptyStr(j?.["Match con perfil"])) checkEnum("data/jobs.json", where + ".Match con perfil", j["Match con perfil"], allowedMatch, "warn");
  if (isNonEmptyStr(j?.["Ranking"])) checkEnum("data/jobs.json", where + ".Ranking", j["Ranking"], allowedRanking, "warn");
  if (isNonEmptyStr(j?.["Familia de cargo"])) checkEnum("data/jobs.json", where + ".Familia de cargo", j["Familia de cargo"], allowedFamily, "warn");
  if ("Porcentaje ingreso" in j && j["Porcentaje ingreso"] !== "" && j["Porcentaje ingreso"] !== null) {
    if (!isNum(j["Porcentaje ingreso"]) || j["Porcentaje ingreso"] < 0 || j["Porcentaje ingreso"] > 100) err("data/jobs.json", where, "Porcentaje ingreso debe ser 0-100");
  }
  if (isNonEmptyStr(j?.["Ley inclusión"]) && !["Sí", "No", "No verificado"].includes(j["Ley inclusión"])) warn("data/jobs.json", where, `Ley inclusión no estándar "${j["Ley inclusión"]}"`);
  if (isNonEmptyStr(j?.["Mención inclusión en oferta"]) && !["Sí","No","No verificado"].includes(j["Mención inclusión en oferta"])) warn("data/jobs.json", where, `Mención inclusión en oferta no estándar "${j["Mención inclusión en oferta"]}"`);
  if (isNonEmptyStr(j?.["Norma/ley mencionada"])) {
    const parts = j["Norma/ley mencionada"].split(";").map(x=>x.trim()).filter(Boolean);
    const ok = new Set(["No mencionada","No verificado","Ley 21.015","Ley 21.690","Ley 21.275","Otra","Otra (mención inclusiva sin ley específica)"]);
    for (const p of parts) if (!ok.has(p) && !p.startsWith("Otra")) warn("data/jobs.json", where, `Norma/ley mencionada no estándar "${p}"`);
  }
}

// Companies
const companies = readJson("data/companies.json");
if (!Array.isArray(companies)) err("data/companies.json", "$", "debe ser array");
const companyIds = new Set();
for (const [i, c] of (Array.isArray(companies)?companies:[]).entries()) {
  const n = c?.["Nº empresa"] ?? c?.["Nº"] ?? c?.n;
  const where = `[#${i} Nº${n ?? "?"}]`;
  if (!isNum(n)) err("data/companies.json", where, "Nº empresa numérico requerido");
  else if (companyIds.has(n)) err("data/companies.json", where, "Nº empresa duplicado");
  else companyIds.add(n);
  if (!isNonEmptyStr(c?.["Empresa"])) err("data/companies.json", where, "Empresa requerida");
  for (const k of ["Página empleo", "Página empresa", "Web / bolsa", "Fuente URL"]) {
    const v = c?.[k];
    if (isNonEmptyStr(v) && !/^https?:\/\//.test(v) && v !== "No verificado") warn("data/companies.json", where, `${k} no es URL http(s)`);
  }
}

// Candidates (object wrapper)
const candidatesRaw = readJson("data/candidates.json");
const candidates = Array.isArray(candidatesRaw) ? candidatesRaw : candidatesRaw?.candidates;
if (!Array.isArray(candidates)) err("data/candidates.json", "$", "debe tener array candidates");
const allowedReview = new Set(["pendiente_revision_manual","revisado_sin_calce_prioritario","descartado_no_calce","descartado_cerrada","descartado_ubicacion","descartado_seniority","descartado_practica","agregado_a_vacantes","Pendiente","Descartado","Verificado","", undefined, null]);
for (const [i, c] of (Array.isArray(candidates)?candidates:[]).entries()) {
  const where = `[#${i}]`;
  const url = c?.url || c?.["Link original"] || c?.link;
  const title = c?.title || c?.Cargo || c?.cargo;
  const company = c?.company || c?.Empresa || c?.empresa;
  if (!isNonEmptyStr(url)) err("data/candidates.json", where, "url/Link original requerido");
  if (!isNonEmptyStr(title)) warn("data/candidates.json", where, "title/Cargo faltante");
  if (!isNonEmptyStr(company)) warn("data/candidates.json", where, "company/Empresa faltante");
  if (isStr(url) && !/^https?:\/\//.test(url)) err("data/candidates.json", where, "url debe ser http(s)");
  const review = c?.EstadoRevision ?? c?.VerificacionEstado;
  if (review && !allowedReview.has(review)) warn("data/candidates.json", where, `EstadoRevision/VerificacionEstado no estándar "${review}"`);
}
if (!Array.isArray(candidatesRaw) && isNum(candidatesRaw?.candidateCount) && Array.isArray(candidates) && candidatesRaw.candidateCount !== candidates.length) {
  err("data/candidates.json", "$", `candidateCount (${candidatesRaw.candidateCount}) no coincide con candidates.length (${candidates.length})`);
}

// Sources
const sources = readJson("data/sources.json");
if (!Array.isArray(sources)) err("data/sources.json", "$", "debe ser array");
for (const [i, s] of (Array.isArray(sources)?sources:[]).entries()) {
  const where = `[#${i} ${s?.name ?? s?.id ?? "?"}]`;
  if (!isNonEmptyStr(s?.name) && !isNonEmptyStr(s?.id)) err("data/sources.json", where, "name o id requerido");
  if (!isNonEmptyStr(s?.url)) err("data/sources.json", where, "url requerida");
  if (isStr(s?.url) && !/^https?:\/\//.test(s.url)) err("data/sources.json", where, "url debe ser http(s)");
  if ("enabled" in s && typeof s.enabled !== "boolean") warn("data/sources.json", where, "enabled no boolean");
  if ("scan" in s && !(typeof s.scan === "boolean" || typeof s.scan === "string")) err("data/sources.json", where, "scan debe ser boolean o string");
}

if (warns.length) {
  console.warn(`VALIDACIÓN DATOS: ${warns.length} advertencia(s)`);
  for (const w of warns.slice(0, 30)) console.warn("- " + w);
  if (warns.length > 30) console.warn(`... y ${warns.length - 30} más`);
}
if (errors.length) {
  console.error(`VALIDACIÓN DATOS: FALLÓ (${errors.length} errores)`);
  for (const e of errors.slice(0, 200)) console.error("- " + e);
  if (errors.length > 200) console.error(`... y ${errors.length - 200} más`);
  process.exit(1);
}
console.log(`VALIDACIÓN DATOS: OK (jobs=${jobs.length}, companies=${companies.length}, candidates=${candidates.length}, sources=${sources.length})`);
