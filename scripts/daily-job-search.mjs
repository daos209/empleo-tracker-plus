import fs from "node:fs";
import path from "node:path";

const root = process.cwd();
const configPath = path.join(root, "data", "search-profile.json");
const config = JSON.parse(fs.readFileSync(configPath, "utf8"));

function norm(s) {
  return String(s || "")
    .toLowerCase()
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "");
}

function includesAny(text, words) {
  const t = norm(text);
  return (words || []).some((w) => t.includes(norm(w)));
}

async function fetchJson(url) {
  const res = await fetch(url, { headers: { "Accept": "application/json", "User-Agent": "EmpleoTrackerPlus/1.0 (daily job search)" } });
  if (!res.ok) throw new Error(`HTTP ${res.status} ${url}`);
  return res.json();
}

function canonicalUrl(url) {
  try {
    const u = new URL(String(url || "").trim());
    u.hash = "";
    u.search = "";
    return u.toString().replace(/\/$/, "");
  } catch {
    return String(url || "").trim();
  }
}

function mapGetOnBrd(item) {
  const a = item?.attributes || {};
  const companyRaw = a?.company?.data?.attributes?.name ?? a?.company_name ?? a?.company ?? item?.company?.name ?? "No verificado";
  const company = typeof companyRaw === "string" ? companyRaw : (companyRaw?.name || companyRaw?.data?.attributes?.name || "No verificado");
  const title = a?.title || "No verificado";
  const remote = a?.remote === true || a?.remote_modality === "fully_remote" || norm(a?.remote_modality).includes("remote");
  const modality = remote ? "Remoto" : (a?.remote_modality || a?.modality || "No verificado");
  const loc = [a?.city, a?.country].filter(Boolean).join(", ") || (remote ? "Remoto" : "No verificado");
  const rawUrl = a?.public_url || a?.url || (item?.id ? `https://www.getonbrd.com/jobs/${item.id}` : (a?.slug ? `https://www.getonbrd.com/jobs/${a.slug}` : "No verificado"));
  const url = canonicalUrl(rawUrl);
  const rawDate = a?.published_at || a?.created_at || "";
  const date = typeof rawDate === "number" ? new Date(rawDate * 1000).toISOString().slice(0,10) : String(rawDate || "");
  const desc = a?.description || a?.functions || "";
  const tags = Array.isArray(a?.tags?.data) ? a.tags.data.map(t => t?.attributes?.name).filter(Boolean) : (a?.tags || []);
  return { source: "GetOnBrd", title, company, modality, location: loc, url, date, description: desc, tags };
}

function score(job) {
  const text = [job.title, job.company, job.modality, job.location, job.description, ...(job.tags || [])].join(" ");
  const f = config.filters;
  const roleHit = includesAny(text, f.roles);
  const techHit = includesAny(text, f.techKeywords);
  const levelHit = includesAny(text, f.levels);
  const locationHit = includesAny(text, f.locationPriority);
  const remoteHit = includesAny(text, ["remoto", "remote", "teletrabajo"]);
  const excluded = includesAny(text, f.excludeKeywords) || includesAny(text, f.excludeLocationKeywords);
  let score = 0;
  if (roleHit) score += 3;
  if (techHit) score += 2;
  if (levelHit) score += 1;
  if (remoteHit) score += 2;
  if (locationHit) score += 2;
  if (excluded) score -= 4;
  let fit = "Bajo";
  if (score >= 7) fit = "Alto";
  else if (score >= 4) fit = "Medio";
  if (excluded) fit = "Bajo";
  return { score, fit, roleHit, techHit, levelHit, remoteHit, locationHit, excluded };
}

async function verifyUrl(url) {
  if (!url || url === "No verificado") return "No verificado";
  try {
    const controller = new AbortController();
    const t = setTimeout(() => controller.abort(), 8000);
    let res = await fetch(url, { method: "HEAD", redirect: "follow", signal: controller.signal, headers: { "User-Agent": "EmpleoTrackerPlus/1.0 (daily job search)" } });
    if ([405,403,401].includes(res.status)) {
      res = await fetch(url, { method: "GET", redirect: "follow", signal: controller.signal, headers: { "User-Agent": "EmpleoTrackerPlus/1.0 (daily job search)" } });
    }
    clearTimeout(t);
    return res.ok ? `OK (${res.status})` : `HTTP ${res.status}`;
  } catch (e) {
    return `Error (${e?.name || "fetch"})`;
  }
}

async function main() {
  const results = [];
  const errors = [];
  for (const src of (config.sources || []).filter(s => s.enabled)) {
    try {
      if (src.type === "getonbrd_api") {
        const data = await fetchJson(src.url);
        const items = Array.isArray(data?.data) ? data.data : [];
        for (const item of items) results.push(mapGetOnBrd(item));
      }
    } catch (e) {
      errors.push(`${src.type} ${src.url}: ${e?.message || e}`);
    }
  }

  const seen = new Set();
  const enriched = [];
  for (const job of results) {
    const urlKey = norm(job.url && job.url !== "No verificado" ? job.url : "");
    const companyTitleKey = norm(`${job.company}|${job.title}`);
    if ((urlKey && seen.has(`url:${urlKey}`)) || seen.has(`ct:${companyTitleKey}`)) continue;
    if (urlKey) seen.add(`url:${urlKey}`);
    seen.add(`ct:${companyTitleKey}`);
    const meta = score(job);
    enriched.push({ ...job, ...meta });
  }

  enriched.sort((a,b) => b.score - a.score || String(b.date).localeCompare(String(a.date)));
  const minScore = Number(config.output?.minScore ?? 2);
  const maxResults = Number(config.output?.maxResults ?? 100);
  const onlyVerified = config.output?.onlyVerified !== false;

  const candidates = enriched.filter(j => j.score >= minScore);
  const selected = [];
  const seenFinal = new Set();
  for (const j of candidates) {
    const key = norm(j.url && j.url !== "No verificado" ? j.url : `${j.company}|${j.title}`);
    if (seenFinal.has(key)) continue; // dedupe only
    const urlStatus = await verifyUrl(j.url);
    const isDead = /^HTTP (404|410| gone)$/i.test(urlStatus) || urlStatus.startsWith("HTTP 404") || urlStatus.startsWith("HTTP 410");
    // no omitir empleos: se marcan caídos/no verificados, pero se incluyen
    seenFinal.add(key);
    selected.push({ ...j, urlStatus, isDead });
    if (selected.length >= maxResults) break;
  }

  const now = new Date().toISOString();
  const lines = [];
  lines.push(`# Busqueda diaria de empleos (reporte)`);
  lines.push("");
  lines.push(`- Fecha: ${now}`);
  lines.push(`- Perfil: ${config.name}`);
  lines.push(`- Modo: ${config.output?.mode || "report_only_no_apply"}`);
  lines.push(`- Fuentes consultadas: ${(config.sources||[]).filter(s=>s.enabled).map(s=>s.type).join(", ") || "ninguna"}`);
  lines.push(`- Hallazgos evaluados: ${enriched.length}`);
  lines.push(`- Seleccionados (sin omitir; score>=${minScore}, verificados=${onlyVerified}): ${selected.length}`);
  lines.push("");
  lines.push(`> Nota: reporte automatico de busqueda. No postula ni contacta. No omite empleos: incluye caídos/no verificados marcados. LinkedIn/sitios bloqueados quedan para revision manual.`);
  lines.push("");
  if (errors.length) {
    lines.push("## Errores de fuente");
    for (const err of errors) lines.push(`- ${err}`);
    lines.push("");
  }
  lines.push("## Candidatos");
  if (!selected.length) {
    lines.push(`- Sin candidatos nuevos con score >= ${minScore} en esta ejecucion.`);
  } else {
    for (const j of selected) {
      lines.push(`- [${j.fit} | score ${j.score}] ${j.title} — ${j.company} (${j.modality} / ${j.location})`);
      lines.push(`  - Fecha: ${j.date || "No verificado"}`);
      lines.push(`  - URL verificada: ${j.urlStatus || "No verificado"}`);
      lines.push(`  - URL: ${j.url}`);
      lines.push(`  - Motivo: rol=${j.roleHit} tech=${j.techHit} remoto=${j.remoteHit} ubicacion=${j.locationHit} nivel=${j.levelHit}`);
    }
  }
  lines.push("");
  lines.push("## Fuentes manuales (por diseno)");
  for (const src of (config.sources||[]).filter(s => s.type === "manual_only")) {
    lines.push(`- ${src.name}: ${src.reason}`);
  }

  const out = path.join(root, config.output?.reportPath || "reports/daily/job-search-latest.md");
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, lines.join("\n") + "\n", "utf8");
  console.log(`Reporte generado: ${out}`);
  console.log(`Seleccionados: ${selected.length}`);
}

main().catch((e) => {
  console.error(e?.message || String(e));
  process.exit(1);
});
