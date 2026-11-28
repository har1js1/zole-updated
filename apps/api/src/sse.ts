type SseClient = {
  write: (chunk: string) => void;
  close: () => void;
};

const rooms = new Map<string, Set<SseClient>>();

export function subscribe(tournamentId: string, client: SseClient): () => void {
  let set = rooms.get(tournamentId);
  if (!set) {
    set = new Set();
    rooms.set(tournamentId, set);
  }
  set.add(client);
  return () => {
    set!.delete(client);
    if (set!.size === 0) rooms.delete(tournamentId);
  };
}

export function publish(tournamentId: string, data: unknown): void {
  const set = rooms.get(tournamentId);
  if (!set?.size) return;
  const payload = `data: ${JSON.stringify(data)}\n\n`;
  for (const c of set) {
    try {
      c.write(payload);
    } catch {
      c.close();
      set.delete(c);
    }
  }
}