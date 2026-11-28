/**
 * Export Cursor agent JSONL transcript to Markdown (user/assistant text only).
 * Usage: node scripts/export-cursor-chat.mjs <input.jsonl> <output.md>
 */
import { readFileSync, writeFileSync } from 'node:fs';

const [input, output] = process.argv.slice(2);
if (!input || !output) {
  console.error('Usage: node scripts/export-cursor-chat.mjs <input.jsonl> <output.md>');
  process.exit(1);
}

const lines = readFileSync(input, 'utf8').split(/\r?\n/).filter((l) => l.trim());
const parts = ['# Cursor agent chat export\n', `Source: \`${input}\`\n`, `Exported: ${new Date().toISOString()}\n`];

for (const line of lines) {
  let row;
  try {
    row = JSON.parse(line);
  } catch {
    continue;
  }
  if (row.role !== 'user' && row.role !== 'assistant') continue;
  const texts =
    row.message?.content
      ?.filter((c) => c.type === 'text' && typeof c.text === 'string')
      .map((c) => c.text) ?? [];
  if (texts.length === 0) continue;
  const body = texts.join('\n\n').replace(/<\/?timestamp[^>]*>/g, '').trim();
  if (!body) continue;
  const heading = row.role === 'user' ? '## User' : '## Assistant';
  parts.push(`${heading}\n\n${body}\n\n---\n`);
}

writeFileSync(output, parts.join('\n'), 'utf8');
console.log(`Wrote ${output} (${parts.length} sections)`);