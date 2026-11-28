import { describe, expect, it } from 'vitest';
import { PRESETS } from './presets';
import { computeHandDeltas, deltasSumNearlyZero } from './compute-hand';

const rules = PRESETS.MG;

describe('computeHandDeltas', () => {
  it('balances to zero on 3-player Lielais win', () => {
    const r = computeHandDeltas({
      players: ['A', 'B', 'C'],
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'A',
      rules,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.record.deltas).toEqual({ A: 2, B: -1, C: -1 });
    expect(deltasSumNearlyZero(r.record.deltas)).toBe(true);
  });

  it('rejects main player when dealer sits out at 4-player table', () => {
    const r = computeHandDeltas({
      players: ['A', 'B', 'C', 'D'],
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'A',
      rules,
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toBe('main_not_active');
  });

  it('applies 4-player split (main 1.5× base vs each opponent)', () => {
    const r = computeHandDeltas({
      players: ['A', 'B', 'C', 'D'],
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'B',
      rules,
    });
    expect(r.ok).toBe(true);
    if (!r.ok) return;
    expect(r.record.deltas.B).toBe(3);
    expect(r.record.deltas.A).toBe(-1);
    expect(deltasSumNearlyZero(r.record.deltas)).toBe(true);
  });

  it('rejects duplicate player names', () => {
    const r = computeHandDeltas({
      players: ['A', 'A', 'B'],
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'A',
      rules,
    });
    expect(r.ok).toBe(false);
  });

  it('custom game requires all players', () => {
    const r = computeHandDeltas({
      players: ['A', 'B', 'C'],
      dealerIndex: 0,
      game: 'Custom',
      rules,
      customPoints: { A: 1, B: -0.5 },
    });
    expect(r.ok).toBe(false);
    if (r.ok) return;
    expect(r.error).toBe('invalid_custom_points');
  });
});