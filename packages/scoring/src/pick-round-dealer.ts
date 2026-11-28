export const DEFAULT_LOSER_DEALER_WEIGHT = 1.1;

export function pickRoundDealer(
  players: readonly string[],
  rng: () => number,
  options?: { favoredPlayer?: string; loserWeight?: number },
): string {
  if (players.length === 0) throw new Error('no_players');
  const loserWeight = options?.loserWeight ?? DEFAULT_LOSER_DEALER_WEIGHT;
  const favored = options?.favoredPlayer;
  const weights = players.map((p) => (favored && p === favored ? loserWeight : 1));
  const total = weights.reduce((sum, w) => sum + w, 0);
  let roll = rng() * total;
  for (let i = 0; i < players.length; i++) {
    roll -= weights[i]!;
    if (roll <= 0) return players[i]!;
  }
  return players[players.length - 1]!;
}

export type RoundHand = {
  round: number;
  tableIndex: number;
  deltas: Record<string, number>;
};

/** Lowest sum of hand deltas at this table during the round (mazie punkti). */
export function loserAtTableInRound(
  hands: readonly RoundHand[],
  round: number,
  tableIndex: number,
  players: readonly string[],
): string | undefined {
  if (players.length === 0) return undefined;
  const totals: Record<string, number> = {};
  for (const p of players) totals[p] = 0;
  for (const h of hands) {
    if (h.round !== round || h.tableIndex !== tableIndex) continue;
    for (const p of players) totals[p] = (totals[p] ?? 0) + (h.deltas[p] ?? 0);
  }
  let worst = players[0]!;
  let worstVal = totals[worst] ?? 0;
  for (const p of players) {
    const v = totals[p] ?? 0;
    if (v < worstVal || (v === worstVal && p.localeCompare(worst) < 0)) {
      worst = p;
      worstVal = v;
    }
  }
  return worst;
}

/** One loser per table for the round (by table-local totals, not overall ranking). */
export function tableRoundLoserPlayers(
  hands: readonly RoundHand[],
  round: number,
  tables: readonly { players: readonly string[] }[],
): Set<string> {
  const out = new Set<string>();
  tables.forEach((t, tableIndex) => {
    const loser = loserAtTableInRound(hands, round, tableIndex, t.players);
    if (loser) out.add(loser);
  });
  return out;
}

export function roundTotalForPlayer(hands: readonly RoundHand[], round: number, player: string): number {
  let sum = 0;
  for (const h of hands) {
    if (h.round !== round) continue;
    sum += h.deltas[player] ?? 0;
  }
  return sum;
}

/** Dealer bias target after re-seat: table loser(s) from the round that ended. */
export function favoredDealerAmongTableMates(
  players: readonly string[],
  tableRoundLosers: ReadonlySet<string>,
  hands: readonly RoundHand[],
  round: number,
): string | undefined {
  const candidates = players.filter((p) => tableRoundLosers.has(p));
  if (candidates.length === 1) return candidates[0];
  if (candidates.length > 1) {
    let worst = candidates[0]!;
    let worstTotal = roundTotalForPlayer(hands, round, worst);
    for (const p of candidates.slice(1)) {
      const t = roundTotalForPlayer(hands, round, p);
      if (t < worstTotal || (t === worstTotal && p.localeCompare(worst) < 0)) {
        worst = p;
        worstTotal = t;
      }
    }
    return worst;
  }
  return undefined;
}