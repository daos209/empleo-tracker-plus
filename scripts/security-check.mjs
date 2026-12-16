import { execSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";

function sh(cmd) {
  return execSync(cmd, { encoding: "utf8", stdio: ["ignore", "pipe", "pipe"] }).trim();
}

function list(cmd) {
  try {
    const out = sh(cmd);
    return out ? out.split(/\r?\n/).filter(Boolean) : [];
  } catch {
    return [];
  }
}

const mode = process.argv.includes("--staged") ? "staged" : "tracked";
const files = mode === "staged"
  ? list("git diff --cached --name-only --diff-filter=ACMR")
  : list("git ls-files");

const allowPathRules = [
  /(^|\/)\.gitkeep$/i,
  /(^|\/)\.env\.example$/i,
  /(^|\/)CV_TEMPLATE\.md$/i,
  /(^|\/)docs\/PLANTILLAS-CV\.md$/i,
];

const forbiddenPathRules = [
  { re: /(^|\/)\.env($|\.)/i, reason: "archivo .env (secreto/config local)" },
  { re: /(^|\/).+\.key$/i, reason: "llave privada" },
  { re: /(^|\/).+\.pem$/i, reason: "certificado/llave" },
  { re: /(^|\/)secrets?\//i, reason: "carpeta de secretos" },
  { re: /(^|\/)tmp\//i, reason: "archivo temporal" },
  { re: /(^|\/)drafts\//i, reason: "borrador local" },
  { re: /(^|\/)backups\//i, reason: "backup local" },
  { re: /\.(eml|msg)$/i, reason: "correo/exportación local" },
  { re: /(^|\/)cv(?!_TEMPLATE).*?\.(pdf|docx|md|txt)$/i, reason: "posible CV/documento personal" },
  { re: /(^|\/)reports\/daily\/.+\.(json|md|log)$/i, reason: "reporte local diario" },
];

const secretContentRules = [
  { re: /AQ\.[A-Za-z0-9_\-]{20,}/g, reason: "posible API key Google AI Studio" },
  { re: /AIza[0-9A-Za-z\-_]{20,}/g, reason: "posible API key Google" },
  { re: /-----BEGIN (RSA |EC |OPENSSH )?PRIVATE KEY-----/g, reason: "clave privada" },
  { re: /\b(ghp|github_pat)_[A-Za-z0-9_]{20,}\b/g, reason: "token GitHub" },
  { re: /\b(xox[baprs]-[A-Za-z0-9-]{10,})\b/g, reason: "token Slack" },
  { re: /\bAKIA[0-9A-Z]{16}\b/g, reason: "AWS access key" },
  { re: /\bAI_API_KEY\s*=\s*(?!\s*$)(?!TU_NUEVA_KEY\b)(?!PEGA_AQUI_TU_NUEVA_KEY\b)(?!<tu[_-]?key>\b)(?!your[_-]?key\b)(?!changeme\b).+/g, reason: "valor de AI_API_KEY en archivo" },
];

const textExt = new Set([".md", ".txt", ".json", ".js", ".mjs", ".cjs", ".ts", ".tsx", ".css", ".html", ".yml", ".yaml", ".xml", ".svg", ".gitignore", ".env", ".example"]);

const findings = [];
for (const file of files) {
  if (allowPathRules.some((re) => re.test(file))) continue;
  for (const rule of forbiddenPathRules) {
    if (rule.re.test(file)) findings.push({ file, reason: rule.reason, type: "path" });
  }

  const full = path.resolve(file);
  if (!fs.existsSync(full)) continue;
  let stat;
  try { stat = fs.statSync(full); } catch { continue; }
  if (!stat.isFile() || stat.size > 1024 * 1024) continue; // skip big/binary-ish

  const ext = path.extname(file).toLowerCase();
  const base = path.basename(file).toLowerCase();
  const looksText = textExt.has(ext) || base === ".gitignore" || base.startsWith(".env");
  if (!looksText) continue;

  let content;
  try { content = fs.readFileSync(full, "utf8"); } catch { continue; }

  for (const rule of secretContentRules) {
    rule.re.lastIndex = 0;
    const m = content.match(rule.re);
    if (m) {
      // No imprimir el secreto; solo tipo y archivo.
      findings.push({ file, reason: rule.reason, type: "content" });
    }
  }
}

if (findings.length) {
  console.error(`SECURITY CHECK FAILED (${mode})`);
  for (const f of findings) {
    console.error(`- [${f.type}] ${f.file}: ${f.reason}`);
  }
  console.error("\nRevisa antes de commitear/pushear. No subas secretos ni datos personales.");
  process.exit(1);
}

console.log(`SECURITY CHECK OK (${mode}) - ${files.length} archivos revisados.`);


