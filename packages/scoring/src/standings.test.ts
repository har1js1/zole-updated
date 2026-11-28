import { describe, expect, it } from 'vitest';
import { assignPlacementPoints, computeStandings, layoutTableSizes, seatPlayers } from './standings';

describe('layoutTableSizes', () => {
  it('accepts valid counts', () => {
    expect(layoutTableSizes(3)).toEqual([3]);
    expect(layoutTableSizes(4)).toEqual([4]);
    expect(layoutTableSizes(6)).toEqual([3, 3]);
    expect(layoutTableSizes(7)).toEqual([4, 3]);
  });

  it('rejects invalid counts', () => {
    expect(layoutTableSizes(2)).toBeNull();
    expect(layoutTableSizes(5)).toBeNull();
  });
});

describe('assignPlacementPoints', () => {
  it('splits ties evenly', () => {
    const lp = assignPlacementPoints(
      [
        { player: 'A', smallTotal: 10 },
        { player: 'B', smallTotal: 10 },
        { player: 'C', smallTotal: 0 },
      ],
      [6, 4, 2, 0],
    );
    expect(lp.A).toBe(5);
    expect(lp.B).toBe(5);
    expect(lp.C).toBe(2);
  });
});

describe('computeStandings', () => {
  it('accumulates mazie and lielie across one round', () => {
    const tables = [{ name: 'Galds 1', players: ['A', 'B', 'C'] }];
    const hands = [
      { round: 1, tableIndex: 0, deltas: { A: 2, B: -1, C: -1 } },
      { round: 1, tableIndex: 0, deltas: { A: -4, B: 2, C: 2 } },
    ];
    const st = computeStandings(['A', 'B', 'C'], hands, 1, () => tables);
    expect(st.sm).toEqual({ A: -2, B: 1, C: 1 });
    expect(st.lp.A).toBe(2);
    expect(st.lp.B).toBe(4);
    expect(st.lp.C).toBe(0);
  });
});

describe('seatPlayers', () => {
  it('builds tables for six players', () => {
    const t = seatPlayers(['a', 'b', 'c', 'd', 'e', 'f']);
    expect(t).toHaveLength(2);
    expect(t![0]!.players).toHaveLength(3);
  });
});