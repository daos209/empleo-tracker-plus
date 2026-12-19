import { spawn } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

const chrome = [
  process.env['ProgramFiles'] + '\\Google\\Chrome\\Application\\chrome.exe',
  process.env['ProgramFiles(x86)'] + '\\Google\\Chrome\\Application\\chrome.exe',
  process.env['LocalAppData'] + '\\Google\\Chrome\\Application\\chrome.exe',
].find(p => p && fs.existsSync(p));

if (!chrome) {
  console.error('No se encontró Chrome.');
  process.exit(1);
}

const url = process.argv[2] || 'http://localhost:4173/#nuevos';
const args = ['--new-window', '--auto-open-devtools-for-tabs', '--window-size=390,844', url];
const child = spawn(chrome, args, { detached: true, stdio: 'ignore' });
child.unref();
console.log(`Chrome abierto con DevTools móvil: ${url}`);
console.log('Tip: en DevTools usa Ctrl+Shift+M para toggle device toolbar.');
