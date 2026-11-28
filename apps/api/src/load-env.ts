import { existsSync, readFileSync } from 'node:fs';
import { dirname, join, resolve } from 'node:path';
import { fileURLToPath } from 'node:url';

function parseEnvFile(path: string): Record<string, string> {
  const out: Record<string, string> = {};
  for (const line of readFileSync(path, 'utf8').split('\n')) {
    const trimmed = line.trim();
    if (!trimmed || trimmed.startsWith('#')) continue;
    const eq = trimmed.indexOf('=');
    if (eq === -1) continue;
    const key = trimmed.slice(0, eq).trim();
    let val = trimmed.slice(eq + 1).trim();
    if (
      (val.startsWith('"') && val.endsWith('"')) ||
      (val.startsWith("'") && val.endsWith("'"))
    ) {
      val = val.slice(1, -1);
    }
    out[key] = val;
  }
  return out;
}

/** Load repo-root `.env` then `apps/api/.env` (does not override shell env). */
export function loadEnv(): void {
  const apiRoot = resolve(dirname(fileURLToPath(import.meta.url)), '..');
  const repoRoot = resolve(apiRoot, '../..');
  const merged: Record<string, string> = {};

  for (const p of [join(repoRoot, '.env'), join(apiRoot, '.env')]) {
    if (existsSync(p)) Object.assign(merged, parseEnvFile(p));
  }

  for (const [key, val] of Object.entries(merged)) {
    if (process.env[key] === undefined) process.env[key] = val;
  }
}