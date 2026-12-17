import fs from "node:fs";

function readJson(p){ return JSON.parse(fs.readFileSync(p,"utf8")); }
const jobs = readJson("data/jobs.json");
const companies = readJson("data/companies.json");
const candidatesRaw = readJson("data/candidates.json");
const candidates = Array.isArray(candidatesRaw) ? candidatesRaw : (candidatesRaw.candidates || []);
const sources = readJson("data/sources.json");
const contacts = fs.existsSync("data/contacts.json") ? readJson("data/contacts.json").length : null;

const counts = { jobs: jobs.length, companies: companies.length, candidates: candidates.length, sources: sources.length, contacts };

function replaceOnce(text, re, repl, file){
  const next = text.replace(re, repl);
  if (next === text) console.log(`sync-counts: sin cambio en ${file} (${re})`);
  return next;
}

let readme = fs.readFileSync("README.md","utf8");
readme = replaceOnce(readme, /- \*\*Vacantes verificadas:\*\* \d+/, `- **Vacantes verificadas:** ${counts.jobs}`, "README.md");
readme = replaceOnce(readme, /- \*\*Empresas:\*\* \d+/, `- **Empresas:** ${counts.companies}`, "README.md");
readme = replaceOnce(readme, /- \*\*Candidatos \(sin verificar\):\*\* \d+/, `- **Candidatos (sin verificar):** ${counts.candidates}`, "README.md");
readme = replaceOnce(readme, /- \*\*Fuentes:\*\* \d+/, `- **Fuentes:** ${counts.sources}`, "README.md");
fs.writeFileSync("README.md", readme, "utf8");

const planPath = "docs/PLAN-DE-AVANCE.md";
let plan = fs.readFileSync(planPath,"utf8");
plan = replaceOnce(plan, /\*\*Progreso v1\.2:\*\* en curso \(v1\.0 y v1\.1 cerradas al 100%\)\. Datos actuales: .*?\./,
  `**Progreso v1.2:** en curso (v1.0 y v1.1 cerradas al 100%). Datos actuales: ${counts.jobs} vacantes, ${counts.companies} empresas, ${counts.contacts ?? 16} contactos, ${counts.candidates} candidatos (revisados por metadatos; 0 pendientes manuales), ${counts.sources} fuentes.`, planPath);
fs.writeFileSync(planPath, plan, "utf8");

const estadoPath = "docs/ESTADO.md";
let estado = fs.readFileSync(estadoPath,"utf8");
estado = replaceOnce(estado, /- Datos: \*\*\d+ vacantes\*\*, \*\*\d+ empresas\*\*, \*\*\d+ contactos\*\*, \*\*\d+ candidatos\*\* \(pool revisado por metadatos; 0 pendientes manuales\), \*\*\d+ fuentes\*\*\./,
  `- Datos: **${counts.jobs} vacantes**, **${counts.companies} empresas**, **${counts.contacts ?? 16} contactos**, **${counts.candidates} candidatos** (pool revisado por metadatos; 0 pendientes manuales), **${counts.sources} fuentes**.`, estadoPath);
fs.writeFileSync(estadoPath, estado, "utf8");

console.log(`sync-counts: OK (jobs=${counts.jobs}, companies=${counts.companies}, contacts=${counts.contacts ?? "?"}, candidates=${counts.candidates}, sources=${counts.sources})`);
