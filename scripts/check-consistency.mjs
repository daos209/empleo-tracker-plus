import fs from 'node:fs';
import path from 'node:path';

const problems = [];
const root = process.cwd();
const mustExist = [
  'AGENTS.md',
  'docs/PLAN-DE-AVANCE.md',
  'docs/REGISTRO-ERRORES.md',
  'reports/url-patterns/README.md',
  'reports/url-patterns.md'
];
for (const f of mustExist) {
  if (!fs.existsSync(path.join(root,f))) problems.push(`Falta archivo: ${f}`);
}

const idx = fs.existsSync('reports/url-patterns/README.md') ? fs.readFileSync('reports/url-patterns/README.md','utf8') : '';
const links = [...idx.matchAll(/\(([^)]+\.md)\)/g)].map(m=>m[1]);
for (const rel of links) {
  const p = path.join('reports/url-patterns', rel);
  if (!fs.existsSync(p)) problems.push(`Índice url-patterns apunta a archivo inexistente: ${p}`);
}

for (const f of ['AGENTS.md','.opencode/agents/investigador.md','.opencode/agents/coordinador.md','.opencode/agents/programador.md']) {
  if (fs.existsSync(f)) {
    const t = fs.readFileSync(f,'utf8');
    if (!t.includes('reports/url-patterns/README.md') && !t.includes('url-patterns/')) {
      problems.push(`Falta referencia a url-patterns en ${f}`);
    }
  }
}

// Patrón huérfano: archivo .md en reports/url-patterns no enlazado en README
const patternDir = path.join(root, 'reports', 'url-patterns');
if (fs.existsSync(patternDir)) {
  const files = fs.readdirSync(patternDir).filter((n) => n.toLowerCase().endsWith('.md') && n.toLowerCase() !== 'readme.md');
  for (const name of files) {
    const rel = `./${name}`;
    const rel2 = name;
    if (!idx.includes(rel) && !idx.includes(`(${rel2})`) && !idx.includes(`(./${rel2})`)) {
      problems.push(`Patrón url-patterns sin enlace en README: ${name}`);
    }
  }
}

if (problems.length) {
  console.error('CONSISTENCY: FAIL');
  for (const p of problems) console.error('- ' + p);
  process.exit(1);
}
console.log('CONSISTENCY: OK');
