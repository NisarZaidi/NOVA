import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..');
const targets = ['dist', 'electron/dist', 'server.js'];

for (const relative of targets) {
  const absolute = path.join(root, relative);
  fs.rmSync(absolute, { recursive: true, force: true });
}

console.log('Cleaned build artifacts.');
