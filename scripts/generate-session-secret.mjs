import { randomBytes } from 'node:crypto';
import { existsSync, readFileSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';

const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const placeholder = 'change-me-to-a-long-random-string';
const secret = randomBytes(48).toString('base64url');

const printOnly = process.argv.includes('--print');

if (printOnly) {
  console.log(secret);
  process.exit(0);
}

const envPath = join(root, '.env');
if (!existsSync(envPath)) {
  console.error('No .env file. Copy .env.example to .env first.');
  process.exit(1);
}

let content = readFileSync(envPath, 'utf8');
if (content.includes(`SESSION_SECRET=${placeholder}`)) {
  content = content.replace(`SESSION_SECRET=${placeholder}`, `SESSION_SECRET=${secret}`);
} else if (/^SESSION_SECRET=.*$/m.test(content)) {
  content = content.replace(/^SESSION_SECRET=.*$/m, `SESSION_SECRET=${secret}`);
} else {
  content = content.trimEnd() + `\nSESSION_SECRET=${secret}\n`;
}

writeFileSync(envPath, content, 'utf8');
console.log('SESSION_SECRET updated in .env');