import fs from 'node:fs';

const jobs = JSON.parse(fs.readFileSync('data/jobs.json', 'utf8'));
const data = JSON.parse(fs.readFileSync('data/candidates.json', 'utf8'));
const candidates = Array.isArray(data) ? data : (data.candidates || []);

const jobByUrl = new Map();
for (const j of jobs) {
  for (const k of ['Link original', 'Fuente URL']) {
    const u = String(j?.[k] || '').trim().toLowerCase();
    if (u) jobByUrl.set(u, j.id);
  }
}

const today = new Date().toISOString().slice(0, 10);
let changed = 0;
for (const c of candidates) {
  const url = String(c?.['Link original'] || c?.['Fuente URL'] || c?.URL || '').trim().toLowerCase();
  const jobId = url ? jobByUrl.get(url) : null;
  if (jobId && String(c.EstadoCandidato || '').toLowerCase() !== 'promovido') {
    c.EstadoCandidato = 'Promovido';
    c.PromovidoAVacanteId = jobId;
    c.PromovidoEl = c.PromovidoEl || today;
    changed++;
  }
}

if (Array.isArray(data)) fs.writeFileSync('data/candidates.json', JSON.stringify(candidates, null, 2) + '\n');
else { data.candidates = candidates; fs.writeFileSync('data/candidates.json', JSON.stringify(data, null, 2) + '\n'); }

console.log(`Promoted marked: ${changed}`);
