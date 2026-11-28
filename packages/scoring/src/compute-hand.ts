import type { GameType, RulesConfig } from './presets';

export interface HandRecord {
  deltas: Record<string, number>;
  /** Pule pool adjustment flag from legacy (negative when main wins with pool). */
  puleFlag?: number;
}

export interface ComputeHandInput {
  players: readonly string[];
  /** Required when players.length === 4 (dealer sits out but stays in `players`). */
  dealerIndex: number;
  game: GameType;
  outcomeIndex?: number;
  mainPlayer?: string;
  customPoints?: Record<string, number>;
  rules: RulesConfig;
  /** Sum of prior `puleFlag` on this table (P rule mode). */
  pulePool?: number;
}

export type ComputeHandResult =
  | { ok: true; record: HandRecord }
  | { ok: false; error: string };

function activePlayers(players: readonly string[], dealerIndex: number): string[] {
  if (players.length === 4) {
    if (dealerIndex < 0 || dealerIndex > 3) return [];
    return players.filter((_, i) => i !== dealerIndex);
  }
  return [...players];
}

/** Deltas must sum to ~0 for standard games (within float tolerance). */
export function computeHandDeltas(input: ComputeHandInput): ComputeHandResult {
  const { players, dealerIndex, game, rules } = input;
  const n = players.length;

  if (n < 2 || n > 4) return { ok: false, error: 'invalid_player_count' };
  if (new Set(players).size !== n) return { ok: false, error: 'duplicate_player' };

  if (n === 4 && (dealerIndex < 0 || dealerIndex >= 4)) {
    return { ok: false, error: 'invalid_dealer' };
  }

  if (game === 'Custom') {
    const custom = input.customPoints;
    if (!custom) return { ok: false, error: 'missing_custom_points' };
    const deltas: Record<string, number> = {};
    for (const p of players) {
      const v = custom[p];
      if (v === undefined || !Number.isFinite(v)) {
        return { ok: false, error: 'invalid_custom_points' };
      }
      deltas[p] = v;
    }
    return { ok: true, record: { deltas } };
  }

  if (game === 'Pule') {
    const deltas: Record<string, number> = {};
    for (const p of players) deltas[p] = -1;
    return { ok: true, record: { deltas, puleFlag: 1 } };
  }

  const outcomes = rules.games[game];
  if (!outcomes) return { ok: false, error: 'unknown_game' };

  const outcomeIndex = input.outcomeIndex;
  if (outcomeIndex === undefined || outcomeIndex < 0 || outcomeIndex >= outcomes.length) {
    return { ok: false, error: 'invalid_outcome' };
  }

  const main = input.mainPlayer;
  if (!main) return { ok: false, error: 'missing_main' };

  const active = activePlayers(players, dealerIndex);
  if (!active.includes(main)) return { ok: false, error: 'main_not_active' };

  const v = outcomes[outcomeIndex]![1];
  const opp = rules.opp;
  const deltas: Record<string, number> = {};
  for (const p of players) {
    deltas[p] = p === main ? v * opp * (n - 1) : -v * opp;
  }

  let puleFlag: number | undefined;
  if (rules.mode === 'P' && game === 'Lielais' && (input.pulePool ?? 0) > 0) {
    deltas[main]! += v > 0 ? n : -n;
    puleFlag = v > 0 ? -1 : 1;
  }

  return { ok: true, record: { deltas, puleFlag } };
}

export function deltasSumNearlyZero(deltas: Record<string, number>, tolerance = 1e-6): boolean {
  const sum = Object.values(deltas).reduce((a, b) => a + b, 0);
  return Math.abs(sum) <= tolerance;
}