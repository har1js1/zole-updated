import { describe, expect, it, beforeEach } from 'vitest';
import { openDatabase } from './db';
import { Store } from './store';
import type { AppDb } from './db';

describe('Store', () => {
  let db: AppDb;
  let store: Store;

  beforeEach(() => {
    db = openDatabase(':memory:');
    store = new Store(db);
  });

  it('stores null maxRounds for unlimited tournament length', () => {
    const { slug } = store.createTournament({
      name: 'Open',
      players: ['A', 'B', 'C'],
      joinCode: 'abc',
      hostCode: 'xyz',
      placementPoints: [6, 4, 2, 0],
      roundEnd: { handsLimitEnabled: true, handsPerTable: 24, timeLimitEnabled: false },
      maxRounds: null,
      rulesPreset: 'MG',
    });
    const config = store.parseConfig(store.getBySlug(slug)!);
    expect(config.maxRounds).toBeNull();
  });

  it('persists extended tournament settings in config', () => {
    const { slug } = store.createTournament({
      name: 'Cfg',
      players: ['A', 'B', 'C'],
      joinCode: 'abc',
      hostCode: 'xyz',
      placementPoints: [8, 5, 3, 1],
      roundEnd: {
        handsLimitEnabled: true,
        handsPerTable: 20,
        timeLimitEnabled: true,
        timeMinutes: 60,
      },
      maxRounds: 5,
      rulesPreset: 'MG',
    });
    const config = store.parseConfig(store.getBySlug(slug)!);
    expect(config.placementPoints).toEqual([8, 5, 3, 1]);
    expect(config.roundEnd?.handsPerTable).toBe(20);
    expect(config.roundEnd?.timeMinutes).toBe(60);
    expect(config.maxRounds).toBe(5);
  });

  it('rejects idempotent duplicate hand writes', () => {
    const { slug } = store.createTournament({
      name: 'Test',
      players: ['A', 'B', 'C'],
      joinCode: 'play1234',
      hostCode: 'host1234',
    });

    const joined = store.join(slug, 'play1234');
    expect(joined).not.toBeNull();
    const row = store.getBySlug(slug)!;

    const input = {
      tableIndex: 0,
      dealerIndex: 0,
      game: 'Lielais' as const,
      outcomeIndex: 0,
      mainPlayer: 'A',
      idempotencyKey: 'once',
    };

    store.addHand(row.id, input);
    const second = store.addHand(row.id, input);
    expect(second.deltas.A).toBe(2);

    const hands = store.loadHands(row.id);
    expect(hands).toHaveLength(1);
  });

  it('rejects main who is dealer on 4-player table', () => {
    const { slug } = store.createTournament({
      name: 'Four',
      players: ['A', 'B', 'C', 'D', 'E', 'F', 'G', 'H'],
      joinCode: 'join9999',
      hostCode: 'host9999',
    });
    const row = store.getBySlug(slug)!;

    expect(() =>
      store.addHand(row.id, {
        tableIndex: 0,
        dealerIndex: 0,
        game: 'Lielais',
        outcomeIndex: 0,
        mainPlayer: 'A',
      }),
    ).toThrow('main_not_active');
  });

  it('assigns round dealer per table on create and advance', () => {
    const { slug, id } = store.createTournament({
      name: 'Dealer',
      players: ['A', 'B', 'C'],
      joinCode: 'play1234',
      hostCode: 'host1234',
    });
    const config1 = store.parseConfig(store.getBySlug(slug)!);
    expect(config1.tables[0]!.dealerName).toBeDefined();
    expect(config1.tables[0]!.players).toContain(config1.tables[0]!.dealerName);

    store.advanceRound(id);
    const config2 = store.parseConfig(store.getBySlug(slug)!);
    expect(config2.tables[0]!.dealerName).toBeDefined();
  });

  it('advances round and re-seats by standings', () => {
    const { slug } = store.createTournament({
      name: 'Rounds',
      players: ['A', 'B', 'C'],
      joinCode: 'join2222',
      hostCode: 'host2222',
    });
    const row = store.getBySlug(slug)!;
    store.addHand(row.id, {
      tableIndex: 0,
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'A',
    });

    const { round } = store.advanceRound(row.id);
    expect(round).toBe(2);
    const view = store.tournamentView(slug)!;
    expect(view.round).toBe(2);
    expect(view.tables[0]!.players).toContain('A');
  });

  it('builds leaderboard ordering by LP then SM', () => {
    const { slug } = store.createTournament({
      name: 'Ranks',
      players: ['A', 'B', 'C'],
      joinCode: 'join1111',
      hostCode: 'host1111',
    });
    const row = store.getBySlug(slug)!;
    store.addHand(row.id, {
      tableIndex: 0,
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'A',
    });

    const board = store.leaderboard(row.id);
    expect(board.ranking[0]!.name).toBe('A');
    expect(board.ranking[0]!.lp).toBe(6);
  });

  it('lists player statistics across active tournaments', () => {
    const { slug } = store.createTournament({
      name: 'Stats cup',
      players: ['A', 'B', 'C'],
      joinCode: 'join2222',
      hostCode: 'host2222',
    });
    const row = store.getBySlug(slug)!;
    store.addHand(row.id, {
      tableIndex: 0,
      dealerIndex: 0,
      game: 'Lielais',
      outcomeIndex: 0,
      mainPlayer: 'A',
    });

    const stats = store.listPlayerStatistics();
    expect(stats.some((p) => p.name === 'A' && p.lp === 6 && p.tournamentSlug === slug)).toBe(true);
  });
});