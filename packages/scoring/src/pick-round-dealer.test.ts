import { describe, expect, it } from 'vitest';
import {
  favoredDealerAmongTableMates,
  loserAtTableInRound,
  pickRoundDealer,
  tableRoundLoserPlayers,
} from './pick-round-dealer';

describe('pickRoundDealer', () => {
  it('picks only player when one at table', () => {
    expect(pickRoundDealer(['Anna'], () => 0)).toBe('Anna');
  });

  it('uses uniform weights without favored player', () => {
    const picked = pickRoundDealer(['A', 'B', 'C'], () => 0.5);
    expect(['A', 'B', 'C']).toContain(picked);
  });

  it('weights favored player higher on average', () => {
    const counts = { A: 0, B: 0, C: 0 };
    for (let i = 0; i < 5000; i++) {
      const d = pickRoundDealer(['A', 'B', 'C'], () => Math.random(), { favoredPlayer: 'C', loserWeight: 1.1 });
      counts[d as keyof typeof counts] += 1;
    }
    expect(counts.C).toBeGreaterThan(counts.A);
    expect(counts.C).toBeGreaterThan(counts.B);
  });
});

describe('loserAtTableInRound', () => {
  it('picks lowest table-local hand total', () => {
    const hands = [
      { round: 1, tableIndex: 0, deltas: { A: 2, B: -1, C: -1 } },
      { round: 1, tableIndex: 0, deltas: { A: 0, B: -2, C: 2 } },
    ];
    expect(loserAtTableInRound(hands, 1, 0, ['A', 'B', 'C'])).toBe('B');
  });
});

describe('favoredDealerAmongTableMates', () => {
  it('favors table round loser when seated together', () => {
    const hands = [{ round: 1, tableIndex: 0, deltas: { A: 1, B: -3, C: 0 } }];
    const losers = tableRoundLoserPlayers(hands, 1, [{ players: ['A', 'B', 'C'] }]);
    expect(favoredDealerAmongTableMates(['B', 'C', 'D'], losers, hands, 1)).toBe('B');
  });
});