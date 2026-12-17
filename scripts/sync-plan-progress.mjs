import fs from "node:fs";
const plan = "docs/PLAN-DE-AVANCE.md";
let s = fs.readFileSync(plan, "utf8");
const rows = [...s.matchAll(/^\| (V2-\d+) \| .* \| (\d+)% \|/gm)];
if (!rows.length) { console.log("No rows"); process.exit(0); }
const total = Math.round(rows.reduce((a,r)=>a+Number(r[2]),0)/rows.length);
const lines = rows.map(r=>`- ${r[1]}: ${r[2]}%`).join("\n");
const block = `<!-- PLAN_PROGRESS_START -->\n**Resumen automático v1.2:** ${total}% (${rows.length} ítems)\n${lines}\n<!-- PLAN_PROGRESS_END -->`;
if (s.includes("<!-- PLAN_PROGRESS_START -->")) s = s.replace(/<!-- PLAN_PROGRESS_START -->[\s\S]*?<!-- PLAN_PROGRESS_END -->/, block);
else s = s.replace("## Regla operativa: cómo detectar cierre/expiración de vacante", block + "\n\n## Regla operativa: cómo detectar cierre/expiración de vacante");
fs.writeFileSync(plan, s, "utf8");

const readmePath = "README.md";
let r = fs.readFileSync(readmePath, "utf8");
const rBlock = `<!-- README_PROGRESS_START -->\n**Progreso v1.2 (auto):** ${total}% (${rows.length} ítems V2). Detalle en [\`docs/PLAN-DE-AVANCE.md\`](docs/PLAN-DE-AVANCE.md).\n<!-- README_PROGRESS_END -->`;
if (r.includes("<!-- README_PROGRESS_START -->")) r = r.replace(/<!-- README_PROGRESS_START -->[\s\S]*?<!-- README_PROGRESS_END -->/, rBlock);
else r = r.replace("**Listo para uso: 100 %** (v1.1.0 cerrada; v1.2 en curso).", `**Listo para uso: 100 %** (v1.1.0 cerrada; v1.2 en curso).\n\n${rBlock}`);
fs.writeFileSync(readmePath, r, "utf8");
console.log("ok", total);
