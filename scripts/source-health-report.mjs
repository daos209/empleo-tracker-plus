import fs from "node:fs";

const base = process.cwd();
const sr = JSON.parse(fs.readFileSync(`${base}/data/source-report.json`, "utf8"));
const sources = sr.sources || [];
const today = new Date().toISOString().slice(0, 10);
const rows = sources.map((s) => {
  const status = s.status;
  const mode = s.accessMode;
  let health = "ok";
  if (mode === "manual" || s.scan === false) health = "manual";
  else if (status === "error" || s.blocked) health = "bloqueado";
  else if (status === "rendering" || mode === "js_render" || mode === "blocked_or_unstable") health = mode === "js_render" ? "manual" : "bloqueado";
  return {
    name: s.name,
    url: s.url,
    health,
    status,
    accessMode: mode || null,
    lastOk: s.lastOk || null,
    lastError: s.lastError || null,
    lastCount: s.lastCount ?? null,
    action: s.action || null,
  };
});
const summary = rows.reduce((a, r) => ((a[r.health] = (a[r.health] || 0) + 1), a), {});
const out = { generatedAt: today, sourceReportDate: sr.date || null, summary, total: rows.length, rows };
fs.mkdirSync(`${base}/reports`, { recursive: true });
fs.writeFileSync(`${base}/reports/source-health.json`, JSON.stringify(out, null, 2) + "\n");
const lines = [
  "# Reporte salud de fuentes",
  "",
  `Fecha: ${today}`,
  `Fuente base: \`data/source-report.json\` (date: ${sr.date || "n/a"})`,
  "",
  "## Resumen",
  "",
  "| Estado | Cantidad |",
  "|---|---:|",
  ...["ok", "manual", "bloqueado"].filter((k) => summary[k]).map((k) => `| ${k} | ${summary[k]} |`),
  "",
  "## Detalle (manual/bloqueado)",
  "",
  "| Fuente | Salud | Modo | Último OK | Último error | Acción |",
  "|---|---|---|---|---|---|",
  ...rows.filter((r) => r.health !== "ok").map((r) => `| ${r.name} | ${r.health} | ${r.accessMode || ""} | ${r.lastOk || ""} | ${String(r.lastError || "").slice(0, 80)} | ${String(r.action || "").slice(0, 80)} |`),
  "",
  "## Nota",
  "- Clasificación derivada de `data/source-report.json` + modo de acceso (local, sin fetch).",
  "- `cambió`: revisar manualmente ante 0 resultados inesperados, cambio DOM/API, o bloqueo nuevo.",
  "- Sin scraping/bypass.",
  "",
];
fs.writeFileSync(`${base}/reports/source-health.md`, lines.join("\n"));
console.log(`source-health: ${JSON.stringify(summary)}`);
