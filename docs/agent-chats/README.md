# Agent chat exports

Snapshots of Cursor agent conversations for this repository (design decisions, UX iterations, implementation notes).

| File | Description |
|------|-------------|
| [2026-11-28-cursor-session.md](./2026-11-28-cursor-session.md) | Readable export (user + assistant text) |
| [2026-11-28-cursor-session.jsonl](./2026-11-28-cursor-session.jsonl) | Raw Cursor transcript |

Regenerate Markdown from JSONL:

```bash
node scripts/export-cursor-chat.mjs docs/agent-chats/2026-11-28-cursor-session.jsonl docs/agent-chats/2026-11-28-cursor-session.md
```