import fs from "node:fs";

const base = process.cwd();
const candidatesPath = `${base}/data/candidates.json`;
const raw = JSON.parse(fs.readFileSync(candidatesPath, "utf8"));
const data = Array.isArray(raw) ? { candidates: raw } : raw;
const arr = Array.isArray(data.candidates) ? data.candidates : [];
const today = new Date().toISOString().slice(0, 10);
const limit = Math.max(1, Number(process.argv[2] || process.env.PROMOTABLES_LIMIT || 30));
const offset = Math.max(0, Number(process.argv[3] || process.env.PROMOTABLES_OFFSET || 0));
const timeoutMs = Math.max(3000, Number(process.env.PROMOTABLES_TIMEOUT_MS || 12000));
const concurrency = Math.max(1, Math.min(15, Number(process.env.PROMOTABLES_CONCURRENCY || 6)));
const cacheTtlHours = Math.max(1, Number(process.env.PROMOTABLES_CACHE_TTL_HOURS || 24));
const cachePath = `${base}/reports/promotables-http-cache.json`;

const norm = (v) => String(v || "").toLowerCase().trim();
const isRemote = (c) => {
  const m = norm(c["Modalidad"]);
  const l = norm(c["Ubicación"]);
  return m.includes("remoto") || l.includes("remote") || l.includes("worldwide") || l.includes("anywhere");
};
const isChile = (c) => {
  const l = norm(c["Ubicación"]);
  const m = norm(c["Modalidad"]);
  return l.includes("chile") || l === "cl" || l.includes("rancagua") || l.includes("curic") || l.includes("ohiggins") || l.includes("o'higgins") || m.includes("chile");
};

function score(c) {
  const text = norm([c["Cargo"], c["Empresa"], c["Categoría"], c["Tags"], c["Resumen"], c["Ubicación"], c["Modalidad"]].join(" "));
  let s = 0;
  if (/rancagua|chimbarongo|o'higgins|ohiggins|machali|san fernando|rengo|santa cruz|curic/.test(text)) s += 60;
  if (isChile(c)) s += 20;
  if (isRemote(c) && (/chile|latam|worldwide|anywhere|americas/.test(text))) s += 15;
  if (/\b(soporte|support|helpdesk|mesa de ayuda|service desk|analista de datos|data analyst|analista de procesos|jr|junior|trainee)\b/.test(text)) s += 30;
  if (/\b(ti|it support|technical support|sistemas|informatico|informática|desarrollador|developer|qa|devops|datos|data)\b/.test(text)) s += 10;
  if (/\b(senior|sr\.|lead|principal|staff|manager|director|architect|head|jefe|gerente)\b/.test(text)) s -= 25;
  if (/conductor|bodegu|aseo|cocin|garzon|vendedor|chofer|mecanico|pizzero|lavador|copero|tutor|socioeducativo|sociolaboral|psicolog|kinesiolog|prevencionista|enfermer/.test(text)) s -= 40;
  if (/mexico|brazil|brasil|argentina|colombia|peru|spain|india|poland|europe/.test(norm(c["Ubicación"])) && !/latam|americas|worldwide|anywhere/.test(norm(c["Ubicación"]))) s -= 20;
  return s;
}

function fitLabel(c, s) {
  const text = norm([c["Cargo"], c["Empresa"], c["Categoría"], c["Resumen"], c["Ubicación"]].join(" "));
  const senior = /\b(senior|sr\.|lead|principal|staff|manager|director|architect|head|jefe|gerente)\b/.test(text);
  const ti = /\b(soporte|support|helpdesk|mesa de ayuda|service desk|analista de datos|data analyst|analista de procesos|ti|it support|technical support|sistemas|informatico|informática|desarrollador|developer|qa|devops|datos|data|junior|jr|trainee)\b/.test(text);
  const locationOk = isChile(c) || /worldwide|anywhere|latam|americas/.test(norm(c["Ubicación"]));
  if (!locationOk) return { fit: "Bajo", reason: "ubicación no prioritaria/no Chile-compatible" };
  if (senior && !/\b(junior|jr)\b/.test(text)) return { fit: "Bajo", reason: "seniority alta para perfil junior" };
  if (s >= 45 && ti) return { fit: "Medio-Alto", reason: "prioridad ubicación/calce TI-junior" };
  if (s >= 25 && ti) return { fit: "Medio", reason: "calce TI/junior o ubicación compatible" };
  if (ti) return { fit: "Bajo-Medio", reason: "señal TI pero prioridad/calce parcial" };
  return { fit: "Bajo", reason: "sin señal clara de calce TI/junior" };
}

function blockedByPolicy(url) {
  try {
    const host = new URL(url).hostname.toLowerCase();
    if (host === "linkedin.com" || host.endsWith(".linkedin.com")) {
      return "LinkedIn: revisión manual-asistida por navegador (sin scraping/webfetch directo).";
    }
    return null;
  } catch {
    return null;
  }
}

function loadCache() {
  try {
    const c = JSON.parse(fs.readFileSync(cachePath, "utf8"));
    return c && typeof c === "object" && c.entries && typeof c.entries === "object" ? c : { entries: {} };
  } catch {
    return { entries: {} };
  }
}
function saveCache(cache) {
  fs.mkdirSync(`${base}/reports`, { recursive: true });
  fs.writeFileSync(cachePath, JSON.stringify(cache, null, 2) + "\n", "utf8");
}
function freshCacheEntry(entry) {
  if (!entry || !entry.checkedAt) return false;
  const ageMs = Date.now() - new Date(entry.checkedAt).getTime();
  return Number.isFinite(ageMs) && ageMs >= 0 && ageMs < cacheTtlHours * 3600 * 1000;
}

async function checkUrl(url, cache) {
  const out = { url, check: "no_verificada", httpStatus: null, finalUrl: null, note: "", cache: "miss" };
  if (!url || !/^https?:\/\//i.test(url)) {
    out.check = "sin_url_valida";
    out.note = "URL faltante o inválida";
    return out;
  }
  const policy = blockedByPolicy(url);
  if (policy) {
    out.check = "manual_politica_fuente";
    out.note = policy;
    out.cache = "policy";
    return out;
  }
  const cached = cache.entries[url];
  if (freshCacheEntry(cached)) {
    return { ...cached.value, url, cache: "hit" };
  }
  const controller = new AbortController();
  const t = setTimeout(() => controller.abort(), timeoutMs);
  try {
    const res = await fetch(url, {
      method: "GET",
      redirect: "follow",
      signal: controller.signal,
      headers: { "user-agent": "Mozilla/5.0 (compatible; empleo-tracker-promotables/1.0; +https://github.com/daos209/empleo-tracker-plus)" }
    });
    out.httpStatus = res.status;
    out.finalUrl = res.url || url;
    const ct = (res.headers.get("content-type") || "").toLowerCase();
    let body = "";
    if (ct.includes("text") || ct.includes("html") || ct.includes("json") || ct.includes("xml")) {
      body = (await res.text()).slice(0, 20000).toLowerCase();
    }
    const blocked = [403, 401, 429].includes(res.status) || /captcha|cloudflare|access denied|forbidden|just a moment|verify you are human|enable javascript/.test(body);
    const notFound = res.status === 404 || /no encontrada|not found|vacante no disponible|oferta no disponible|job not found|expired|expirada/.test(body);
    if (blocked) { out.check = "bloqueada_o_manual"; out.note = `Bloqueo/anti-bot/login/captcha o HTTP ${res.status}`; }
    else if (notFound) { out.check = "no_encontrada_o_cerrada"; out.note = `HTTP ${res.status} o señal de no disponible`; }
    else if (res.status >= 200 && res.status < 400) { out.check = "accesible_publica"; out.note = "Respuesta pública accesible (requiere revisión de contenido para promover)"; }
    else { out.check = "revision_manual"; out.note = `HTTP ${res.status}`; }
  } catch (e) {
    out.check = "error_revision_manual";
    out.note = `Error de red/timeout: ${String(e?.name || e).slice(0, 80)}`;
  } finally {
    clearTimeout(t);
  }
  cache.entries[url] = { checkedAt: new Date().toISOString(), value: { check: out.check, httpStatus: out.httpStatus, finalUrl: out.finalUrl, note: out.note } };
  return out;
}

async function mapLimit(items, n, fn) {
  const out = new Array(items.length);
  let i = 0;
  const workers = Array.from({ length: Math.min(n, items.length) }, async () => {
    while (i < items.length) {
      const idx = i++;
      out[idx] = await fn(items[idx], idx);
    }
  });
  await Promise.all(workers);
  return out;
}

const pool = arr.filter((c) => {
  if (c.promotedToJobId || c.PromovidoAVacanteId) return false;
  if (norm(c.EstadoCandidato).includes("promov")) return false;
  const er = norm(c["EstadoRevision"]);
  // Excluir ya revisados/descartados/promovidos para no repetir trabajo ya hecho.
  if (er) return false;
  return true;
}).map((c) => {
  const s = score(c);
  const { fit, reason } = fitLabel(c, s);
  return {
    cargo: c["Cargo"] || "No verificado",
    empresa: c["Empresa"] || "No verificado",
    ubicacion: c["Ubicación"] || "No verificado",
    modalidad: c["Modalidad"] || "No verificado",
    fuente: c["Fuente"] || "No verificado",
    url: c["Link original"] || "",
    fechaPublicacion: c["Fecha publicación"] || c["Publicado"] || "No verificado",
    estadoRevision: c["EstadoRevision"] || "",
    score: s,
    fitPreliminar: fit,
    motivoFit: reason,
  };
}).sort((a, b) => b.score - a.score || a.cargo.localeCompare(b.cargo));

const selected = pool.slice(offset, offset + limit);
const cache = loadCache();
let cacheHits = 0;
await mapLimit(selected, concurrency, async (item) => {
  const check = await checkUrl(item.url, cache);
  if (check.cache === "hit") cacheHits++;
  item.verificacion = check.check;
  item.httpStatus = check.httpStatus;
  item.finalUrl = check.finalUrl;
  item.notaVerificacion = check.note;
  item.cache = check.cache;
  item.promovibleSugerido = check.check === "accesible_publica" && ["Medio-Alto", "Medio"].includes(item.fitPreliminar);
  return item;
});
saveCache(cache);

const summary = {
  generatedAt: today,
  totalCandidates: arr.length,
  poolConsiderado: pool.length,
  offset,
  limit,
  concurrency,
  cacheTtlHours,
  cacheHits,
  revisadosEnLote: selected.length,
  promoviblesSugeridos: selected.filter(x=>x.promovibleSugerido).length,
  accesiblesPublicas: selected.filter(x=>x.verificacion==="accesible_publica").length,
  bloqueadasOManual: selected.filter(x=>["bloqueada_o_manual","manual_politica_fuente","revision_manual","error_revision_manual","no_verificada","sin_url_valida"].includes(x.verificacion)).length,
  noEncontradasOCerradas: selected.filter(x=>x.verificacion==="no_encontrada_o_cerrada").length,
  nota: "Sugerencia automática con evidencia HTTP básica. No promociona a jobs.json. Revisar contenido antes de promover."
};

fs.mkdirSync(`${base}/reports`, { recursive: true });
fs.writeFileSync(`${base}/reports/promotables.json`, JSON.stringify({ summary, items: selected }, null, 2) + "\n");
const md = [
  "# Cola de promovibles (B) - evidencia preliminar",
  "",
  `Fecha: ${today}`,
  `Lote revisado: ${selected.length} (de pool ${pool.length}, total candidatos ${arr.length})`,
  `Concurrencia: ${concurrency} | Cache hits: ${cacheHits} | TTL cache: ${cacheTtlHours}h`,
  "",
  "## Resumen",
  "",
  `- Promovibles sugeridos (accesible + fit medio): ${summary.promoviblesSugeridos}`,
  `- Accesibles públicas: ${summary.accesiblesPublicas}`,
  `- Bloqueadas/manual: ${summary.bloqueadasOManual}`,
  `- No encontradas/cerradas: ${summary.noEncontradasOCerradas}`,
  "",
  "## Candidatos (priorizados)",
  "",
  "| Fit | HTTP | Verificación | Cargo | Empresa | Ubicación | Fuente | Promovible sugerido | URL |",
  "|---|---:|---|---|---|---|---|---|---|",
  ...selected.map(x => `| ${x.fitPreliminar} | ${x.httpStatus ?? ""} | ${x.verificacion} | ${String(x.cargo).replace(/\|/g,"/")} | ${String(x.empresa).replace(/\|/g,"/")} | ${String(x.ubicacion).replace(/\|/g,"/")} | ${String(x.fuente).replace(/\|/g,"/")} | ${x.promovibleSugerido ? "Sí" : "No"} | ${x.url} |`),
  "",
  "## Nota",
  "- No se promovió nada a `data/jobs.json`.",
  "- Verificación HTTP básica (sin bypass/login/captcha).",
  "- Los casos bloqueados/manual requieren revisión manual-asistida.",
  "",
];
fs.writeFileSync(`${base}/reports/promotables.md`, md.join("\n"));
console.log(`promotables: ${JSON.stringify(summary)}`);
