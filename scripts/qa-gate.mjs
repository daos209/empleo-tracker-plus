import { execSync } from 'node:child_process';

function run(cmd) {
  console.log(`\n$ ${cmd}`);
  execSync(cmd, { stdio: 'inherit', shell: true });
}

let ok = true;
for (const cmd of ['node scripts/check-consistency.mjs', 'npm test']) {
  try {
    run(cmd);
  } catch {
    ok = false;
    break;
  }
}

let status = '';
try {
  status = execSync('git status --short', { encoding: 'utf8', shell: true }).trim();
} catch {
  status = '(no se pudo leer git status)';
}

console.log('\n=== QA GATE ===');
console.log(ok ? 'Veredicto: Apto para push (pendiente aceptación explícita)' : 'Veredicto: No apto para push');
console.log('Archivos cambiados:');
console.log(status || '(ninguno)');
console.log('\nNota: este comando NO hace commit ni push.');
process.exit(ok ? 0 : 1);
