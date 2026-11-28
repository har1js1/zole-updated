import { DEFAULT_PLACEMENT_POINTS } from './presets';

export interface HandForStandings {
  round: number;
  tableIndex: number;
  deltas: Record<string, number>;
}

export interface TableSeating {
  name: string;
  players: string[];
}

export interface RoundSnapshot {
  round: number;
  tables: TableSeating[];
}

export interface StandingsResult {
  /** Total lielie punkti */
  lp: Record<string, number>;
  /** Total mazie punkti (bilance) */
  sm: Record<string, number>;
  /** LP earned per round */
  perRound: Record<number, Record<string, number>>;
  /** Mazie punkti sum per round */
  smPerRound: Record<number, Record<string, number>>;
}

export function assignPlacementPoints(
  scores: { player: string; smallTotal: number }[],
  placementPoints: readonly number[] = DEFAULT_PLACEMENT_POINTS,
): Record<string, number> {
  const sorted = [...scores].sort((a, b) => b.smallTotal - a.smallTotal);
  const result: Record<string, number> = {};
  let i = 0;

  while (i < sorted.length) {
    let j = i + 1;
    while (j < sorted.length && Math.abs(sorted[j]!.smallTotal - sorted[i]!.smallTotal) < 1e-6) {
      j++;
    }
    const slice = placementPoints.slice(i, j);
    const avg = slice.length ? slice.reduce((a, x) => a + x, 0) / slice.length : 0;
    for (let k = i; k < j; k++) result[sorted[k]!.player] = avg;
    i = j;
  }

  return result;
}

export function computeStandings(
  allPlayers: string[],
  hands: HandForStandings[],
  currentRound: number,
  tablesByRound: (round: number) => TableSeating[],
  placementPoints: readonly number[] = DEFAULT_PLACEMENT_POINTS,
): StandingsResult {
  const lp: Record<string, number> = {};
  const sm: Record<string, number> = {};
  const perRound: Record<number, Record<string, number>> = {};
  const smPerRound: Record<number, Record<string, number>> = {};

  for (const p of allPlayers) {
    lp[p] = 0;
    sm[p] = 0;
  }

  for (let round = 1; round <= currentRound; round++) {
    perRound[round] = {};
    smPerRound[round] = {};
    for (const p of allPlayers) {
      perRound[round]![p] = 0;
      smPerRound[round]![p] = 0;
    }

    const tables = tablesByRound(round);
    for (let tableIndex = 0; tableIndex < tables.length; tableIndex++) {
      const table = tables[tableIndex]!;
      const tableHands = hands.filter((h) => h.round === round && h.tableIndex === tableIndex);

      const smallByPlayer: Record<string, number> = {};
      for (const p of table.players) smallByPlayer[p] = 0;

      for (const h of tableHands) {
        for (const p of table.players) {
          const d = h.deltas[p] ?? 0;
          smallByPlayer[p] = (smallByPlayer[p] ?? 0) + d;
          sm[p] = (sm[p] ?? 0) + d;
          smPerRound[round]![p] = (smPerRound[round]![p] ?? 0) + d;
        }
      }

      if (tableHands.length > 0) {
        const scored = table.players.map((player) => ({
          player,
          smallTotal: smallByPlayer[player] ?? 0,
        }));
        const placement = assignPlacementPoints(scored, placementPoints);
        for (const p of table.players) {
          const pts = placement[p] ?? 0;
          lp[p] = (lp[p] ?? 0) + pts;
          perRound[round]![p] = (perRound[round]![p] ?? 0) + pts;
        }
      }
    }
  }

  return { lp, sm, perRound, smPerRound };
}

/** Valid tournament layout: groups of 3 or 4, at least one group. */
export function layoutTableSizes(playerCount: number): number[] | null {
  if (playerCount < 3) return null;
  const fullThrees = Math.floor(playerCount / 3);
  const remainder = playerCount % 3;
  if (fullThrees < 1 || remainder > fullThrees) return null;
  return Array.from({ length: fullThrees }, (_, i) => (i < remainder ? 4 : 3));
}

export function seatPlayers(names: string[]): TableSeating[] | null {
  const layout = layoutTableSizes(names.length);
  if (!layout) return null;
  const tables: TableSeating[] = [];
  let offset = 0;
  for (let i = 0; i < layout.length; i++) {
    const size = layout[i]!;
    tables.push({
      name: `Galds ${i + 1}`,
      players: names.slice(offset, offset + size),
    });
    offset += size;
  }
  return tables;
}