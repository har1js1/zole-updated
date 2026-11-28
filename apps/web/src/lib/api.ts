const base = import.meta.env.VITE_API_URL ?? '';

async function json<T>(path: string, init?: RequestInit): Promise<T> {
  const res = await fetch(`${base}${path}`, {
    ...init,
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(init?.headers ?? {}),
    },
  });
  if (!res.ok) {
    const body = await res.json().catch(() => ({}));
    throw new Error((body as { error?: string }).error ?? `http_${res.status}`);
  }
  return res.json() as Promise<T>;
}

export type TournamentListItem = { slug: string; name: string };

export function listTournaments() {
  return json<TournamentListItem[]>('/api/v1/tournaments');
}

export type PlayerStatisticRow = {
  place: number;
  name: string;
  lp: number;
  sm: number;
  tournamentName: string;
  tournamentSlug: string;
  round: number;
};

export function fetchPlayerStatistics() {
  return json<{ players: PlayerStatisticRow[] }>('/api/v1/statistics/players');
}

export function joinTournament(slug: string, code: string) {
  return json<{ slug: string; role: string }>('/api/v1/join', {
    method: 'POST',
    body: JSON.stringify({ slug, code }),
  });
}

export type CreateTournamentBody = {
  name: string;
  players: string[];
  joinCode: string;
  hostCode: string;
  placementPoints: [number, number, number, number];
  roundEnd: {
    handsLimitEnabled: boolean;
    handsPerTable: number;
    timeLimitEnabled: boolean;
    timeMinutes?: number;
  };
  maxRounds: number | null;
  rulesPreset: 'MG';
};

export function createTournament(body: CreateTournamentBody) {
  return json<{ slug: string }>('/api/v1/tournaments', {
    method: 'POST',
    body: JSON.stringify(body),
  });
}

export type LeaderboardRow = { place: number; name: string; lp: number; sm: number };

export type TournamentView = {
  slug: string;
  name: string;
  round: number;
  tables: { name: string; players: string[]; dealerName?: string }[];
  hands: unknown[];
  leaderboard: { ranking: LeaderboardRow[] };
  viewerRole?: 'player' | 'host';
};

export function nextRound(slug: string) {
  return json<{ ok: boolean; round: number }>(`/api/v1/tournaments/${slug}/next-round`, { method: 'POST' });
}

export function fetchTournament(slug: string) {
  return json<TournamentView>(`/api/v1/tournaments/${slug}`);
}

export function postHand(
  slug: string,
  body: {
    tableIndex: number;
    dealerIndex: number;
    game: string;
    outcomeIndex?: number;
    mainPlayer?: string;
    customPoints?: Record<string, number>;
    idempotencyKey?: string;
  },
) {
  return json<{ ok: boolean }>(`/api/v1/tournaments/${slug}/hands`, {
    method: 'POST',
    body: JSON.stringify(body),
  });
}