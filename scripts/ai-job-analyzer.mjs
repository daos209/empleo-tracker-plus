import fs from "node:fs";
import path from "node:path";

function loadEnv(filePath) {
  if (!fs.existsSync(filePath)) return;
  const content = fs.readFileSync(filePath, "utf8");
  for (const rawLine of content.split(/\r?\n/)) {
    const line = rawLine.trim();
    if (!line || line.startsWith("#")) continue;
    const idx = line.indexOf("=");
    if (idx === -1) continue;
    const key = line.slice(0, idx).trim();
    let value = line.slice(idx + 1).trim();
    if ((value.startsWith('"') && value.endsWith('"')) || (value.startsWith("'") && value.endsWith("'"))) {
      value = value.slice(1, -1);
    }
    if (!(key in process.env)) process.env[key] = value;
  }
}

function parseArgs(argv) {
  const args = { text: "", file: "", url: "", json: false, out: "", envFile: "" };
  for (let i = 0; i < argv.length; i++) {
    const a = argv[i];
    if (a === "--text") args.text = argv[++i] || "";
    else if (a === "--file") args.file = argv[++i] || "";
    else if (a === "--url") args.url = argv[++i] || "";
    else if (a === "--json") args.json = true;
    else if (a === "--out") args.out = argv[++i] || "";
    else if (a === "--env-file") args.envFile = argv[++i] || "";
    else if (a === "--help" || a === "-h") args.help = true;
  }
  return args;
}

function usage() {
  console.log(`Uso:
  node scripts/ai-job-analyzer.mjs --text "texto de la oferta"
  node scripts/ai-job-analyzer.mjs --file ruta/oferta.txt
  node scripts/ai-job-analyzer.mjs --url "https://..." --text "pega aquí el texto si la URL no se puede leer"

Opciones:
  --json            Imprime JSON crudo
  --out ruta.md     Guarda resultado en archivo (recomendado: tmp/)
  --env-file ruta   Carga variables desde un archivo env específico
  --help            Muestra ayuda

Variables (.env / .env.local / --env-file):
  AI_API_KEY   (obligatoria)
  AI_MODEL     (opcional, default: gemini-2.5-flash)
  AI_API_MODE  (opcional: generateContent | interactions)

Nunca commitear secretos.`);
}

async function readStdin() {
  if (process.stdin.isTTY) return "";
  const chunks = [];
  for await (const chunk of process.stdin) chunks.push(chunk);
  return Buffer.concat(chunks).toString("utf8").trim();
}

function htmlToText(html) {
  return html
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<noscript[\s\S]*?<\/noscript>/gi, " ")
    .replace(/<br\s*\/?>/gi, "\n")
    .replace(/<\/(p|div|li|h1|h2|h3|h4|h5|h6|tr|section|article)>/gi, "\n")
    .replace(/<li[^>]*>/gi, "- ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\r/g, "")
    .split("\n")
    .map(s => s.replace(/\s+/g, " ").trim())
    .filter(Boolean)
    .join("\n")
    .slice(0, 20000);
}

async function fetchUrlText(url) {
  const res = await fetch(url, {
    headers: {
      "User-Agent": "Mozilla/5.0 (compatible; EmpleoTrackerPlus/1.0; local analysis)",
      "Accept": "text/html,application/xhtml+xml,application/json;q=0.9,*/*;q=0.8"
    }
  });
  const ct = (res.headers.get("content-type") || "").toLowerCase();
  const body = await res.text();
  if (!res.ok) {
    throw new Error(`No se pudo leer URL (${res.status}). Si la página bloquea/usa JS, pega el texto con --text o --file.`);
  }
  if (ct.includes("application/json")) {
    return body.slice(0, 20000);
  }
  const text = htmlToText(body);
  if (!text || text.length < 80) {
    throw new Error("La URL respondió pero no se pudo extraer texto útil (posible JS/bloqueo). Usa --text o --file.");
  }
  return text;
}

function buildPrompt({ text, url }) {
  return `Eres un asistente de búsqueda laboral para Chile. Analiza la oferta con criterio conservador y NO inventes datos.
Devuelve SOLO JSON válido (sin markdown) con esta forma exacta:
{
  "resumen": "string",
  "requisitos_clave": ["string"],
  "calce": "Alto|Medio|Bajo|No evaluado",
  "motivos": ["string"],
  "riesgos": ["string"],
  "preguntas_para_confirmar": ["string"],
  "sueldo": "monto o No verificado",
  "modalidad": "remoto|hibrido|presencial|No verificado",
  "ubicacion": "string o No verificado",
  "tipo_contrato": "string o No verificado"
}

Contexto del candidato (usar solo para evaluar calce):
- Analista Programador Computacional titulado (Duoc UC, 2025), base en desarrollo backend/soporte TI/QA junior.
- Stack: Laravel/PHP/MySQL, APIs REST, Git/GitFlow, Postman, Cypress E2E, JS/TS/React básico, Python nociones, AWS nociones.
- Experiencia: práctica backend 360h (MultiStockSync) + soporte TI independiente desde 2016.
- Ubicación: Chimbarongo, O'Higgins. Prefiere remoto Chile u O'Higgins presencial/híbrido viable. Puede evaluar Santiago híbrido solo si sueldo/condiciones lo justifican.
- No prácticas. Prioriza contrato dependiente/plazo fijo/indefinido sobre honorarios/boleta.

Oferta (URL: ${url || "No verificada"}):
${text}`;
}

async function main() {
  const args = parseArgs(process.argv.slice(2));
  if (args.help) return usage();

  // Carga .env base y luego .env.local (override local). --env-file tiene prioridad final.
  loadEnv(path.resolve(process.cwd(), ".env"));
  loadEnv(path.resolve(process.cwd(), ".env.local"));
  if (args.envFile) loadEnv(path.resolve(process.cwd(), args.envFile));

  const apiKey = process.env.AI_API_KEY;
  const model = process.env.AI_MODEL || "gemini-2.5-flash";
  const apiMode = (process.env.AI_API_MODE || "generateContent").trim(); // generateContent | interactions
  if (!apiKey || apiKey === "PEGA_AQUI_TU_NUEVA_KEY") {
    console.error("Falta AI_API_KEY en .env local (o sigue el placeholder). No compartas la key en el chat.");
    process.exit(1);
  }

  let text = args.text || "";
  if (args.file) {
    text = fs.readFileSync(path.resolve(args.file), "utf8");
  }
  if (!text) text = await readStdin();
  if (!text && args.url) {
    console.error("Intentando obtener texto desde URL (puede fallar en páginas con JS/bloqueo)...");
    try {
      text = await fetchUrlText(args.url);
    } catch (e) {
      console.error(e?.message || String(e));
      process.exit(1);
    }
  }
  if (!text) {
    usage();
    process.exit(1);
  }

  const prompt = buildPrompt({ text, url: args.url });
  let endpoint;
  let body;
  if (apiMode === "interactions") {
    endpoint = "https://generativelanguage.googleapis.com/v1beta/interactions";
    body = { model, input: prompt };
  } else {
    endpoint = `https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`;
    body = {
      contents: [{ role: "user", parts: [{ text: prompt }] }],
      generationConfig: { temperature: 0.2, responseMimeType: "application/json" }
    };
  }

  const res = await fetch(endpoint, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": apiKey },
    body: JSON.stringify(body)
  });

  const raw = await res.text();
  if (!res.ok) {
    console.error(`Error API (${res.status}): ${raw.slice(0, 800)}`);
    process.exit(1);
  }

  let data;
  try { data = JSON.parse(raw); } catch {
    console.error("La API no devolvió JSON parseable.");
    console.error(raw.slice(0, 1000));
    process.exit(1);
  }

  // generateContent shape
  let textOut = (data?.candidates?.[0]?.content?.parts || []).map(p => p.text || "").join("").trim();
  // interactions shape (best-effort)
  if (!textOut) {
    if (typeof data?.output === "string") textOut = data.output.trim();
    if (!textOut && Array.isArray(data?.outputs)) {
      textOut = data.outputs.map(o => typeof o === "string" ? o : (o?.text || o?.content || "")).join("").trim();
    }
    if (!textOut && Array.isArray(data?.steps)) {
      for (const step of data.steps) {
        if (Array.isArray(step?.content)) {
          for (const c of step.content) {
            if (typeof c?.text === "string" && c.text.trim()) textOut += c.text;
          }
        }
        if (typeof step?.text === "string" && step.text.trim()) textOut += step.text;
      }
      textOut = textOut.trim();
    }
    if (!textOut && typeof data?.result === "string") textOut = data.result.trim();
    if (!textOut && typeof data?.text === "string") textOut = data.text.trim();
  }
  if (!textOut) {
    console.error("Respuesta vacía del modelo.");
    console.error(JSON.stringify(data).slice(0, 1000));
    process.exit(1);
  }

  let parsed;
  try { parsed = JSON.parse(textOut); } catch {
    // model may wrap JSON; try to extract object
    const m = textOut.match(/\{[\s\S]*\}/);
    if (m) {
      try { parsed = JSON.parse(m[0]); } catch {}
    }
    if (!parsed) {
      console.log(textOut);
      process.exit(0);
    }
  }

  const output = args.json ? JSON.stringify(parsed, null, 2) : [
    `# Análisis IA (local)`,
    ``,
    `- Modelo: ${model}`,
    `- URL: ${args.url || "No verificada"}`,
    `- Calce: ${parsed.calce || "No evaluado"}`,
    `- Sueldo: ${parsed.sueldo || "No verificado"}`,
    `- Modalidad: ${parsed.modalidad || "No verificado"}`,
    `- Ubicación: ${parsed.ubicacion || "No verificado"}`,
    `- Contrato: ${parsed.tipo_contrato || "No verificado"}`,
    ``,
    `## Resumen`,
    parsed.resumen || "No verificado",
    ``,
    `## Requisitos clave`,
    ...(Array.isArray(parsed.requisitos_clave) && parsed.requisitos_clave.length ? parsed.requisitos_clave.map(x => `- ${x}`) : ["- No verificado"]),
    ``,
    `## Motivos`,
    ...(Array.isArray(parsed.motivos) && parsed.motivos.length ? parsed.motivos.map(x => `- ${x}`) : ["- No verificado"]),
    ``,
    `## Riesgos`,
    ...(Array.isArray(parsed.riesgos) && parsed.riesgos.length ? parsed.riesgos.map(x => `- ${x}`) : ["- No verificado"]),
    ``,
    `## Preguntas para confirmar`,
    ...(Array.isArray(parsed.preguntas_para_confirmar) && parsed.preguntas_para_confirmar.length ? parsed.preguntas_para_confirmar.map(x => `- ${x}`) : ["- No verificado"]),
    ``,
    `> Salida IA: revisar antes de usar. No usar para postulación automática.`
  ].join("\n");

  if (args.out) {
    const outPath = path.resolve(args.out);
    fs.mkdirSync(path.dirname(outPath), { recursive: true });
    fs.writeFileSync(outPath, output, "utf8");
    console.log(`Guardado en: ${outPath}`);
  } else {
    console.log(output);
  }
}

main().catch((err) => {
  console.error(err?.message || String(err));
  process.exit(1);
});




