import fs from "node:fs";
const p = `${process.cwd()}/data/jobs.json`;
const jobs = JSON.parse(fs.readFileSync(p, "utf8"));
let changes = 0;
for (const x of jobs) {
  const m = x.Modalidad || "";
  let m2 = m;
  if (m2 === "Híbrida") m2 = "Híbrido";
  if (m2.startsWith("Híbrida (")) m2 = "Híbrido (" + m2.slice("Híbrida (".length);
  if (m2 !== m) { x.Modalidad = m2; changes++; }

  const t = x.Tipo || "";
  const t2 = t.replace(/\bFull time\b/gi, "Full-time");
  if (t2 !== t) { x.Tipo = t2; changes++; }

  const u = x["Ubicación"] || "";
  const u2 = u.replace(/\s+/g, " ").trim();
  if (u2 !== u) { x["Ubicación"] = u2; changes++; }
}
fs.writeFileSync(p, JSON.stringify(jobs, null, 2) + "\n");
fs.writeFileSync(`${process.cwd()}/data/jobs.js`, `window.EMPLEO_JOBS = ${JSON.stringify(jobs, null, 2)};\n`);
console.log(`normalized changes: ${changes}`);
