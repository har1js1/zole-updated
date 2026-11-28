import { randomBytes } from 'node:crypto';
import { pickRoundDealer, type RoundHand } from '@zole/scoring';

function cryptoRng(): number {
  return randomBytes(4).readUInt32BE(0) / 0x100000000;
}

export function assignTableDealers(
  tables: { name: string; players: string[] }[],
  options?: {
    loserWeight?: number;
    favoredForTable?: (players: string[]) => string | undefined;
  },
): { name: string; players: string[]; dealerName: string }[] {
  const w = options?.loserWeight ?? 1.1;
  return tables.map((t) => {
    const favored = options?.favoredForTable?.(t.players);
    return {
      ...t,
      players: [...t.players],
      dealerName: pickRoundDealer(t.players, cryptoRng, { favoredPlayer: favored, loserWeight: w }),
    };
  });
}

export type { RoundHand };