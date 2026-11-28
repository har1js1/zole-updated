import { randomBytes } from 'node:crypto';
import type { AppDb } from './db';
import {
  computeHandDeltas,
  computeStandings,
  PRESETS,
  seatPlayers,
  type HandForStandings,
} from '@zole/scoring';
import type { CreateHandInput, CreateTournamentInput } from '@zole/shared';
import { hashSecret, newSlug, verifySecret } from './auth';
import type { HandRow, SessionRole, TournamentConfig, TournamentRow } from './db';
import { publish } from './sse';

export interface HandPayload {
  game: string;
  outcomeIndex?: number;
  outcomeLabel?: string;
  mainPlayer?: string;
  dealerIndex: number;
  dealerName?: string;
  deltas: Record<string, number>;
  puleFlag?: number;
}

const SESSION_TTL_MS = 7 * 24 * 60 * 60 * 1000;

export class Store {
  constructor(private db: AppDb) {}

  listActive(): { slug: string; name: string }[] {
    const rows = this.db
      .prepare(`SELECT slug, name FROM tournaments WHERE status = 'active' ORDER BY created_at DESC`)
      .all() as { slug: string; name: string }[];
    return rows;
  }

  createTournament(input: CreateTournamentInput): { slug: string; id: string } {
    if (input.joinCode === input.hostCode) throw new Error('codes_must_differ');
    const tables = seatPlayers(input.players);
    if (!tables) throw new Error('invalid_player_layout');

    const id = randomBytes(8).toString('hex');
    const slug = newSlug();
    const config: TournamentConfig = {
      players: input.players,
      tables: tables.map((t) => ({ name: t.name, players: [...t.players] })),
      round: 1,
      placementPoints: input.placementPoints ?? [6, 4, 2, 0],
      rules: PRESETS.MG,
      history: [],
    };

    this.db
      .prepare(
        `INSERT INTO tournaments (id, slug, name, join_hash, host_hash, config_json, status, created_at)
         VALUES (?, ?, ?, ?, ?, ?, 'active', ?)`,
      )
      .run(
        id,
        slug,
        input.name,
        hashSecret(input.joinCode),
        hashSecret(input.hostCode),
        JSON.stringify(config),
        Date.now(),
      );

    return { slug, id };
  }

  getBySlug(slug: string): TournamentRow | undefined {
    return this.db.prepare(`SELECT * FROM tournaments WHERE slug = ?`).get(slug) as TournamentRow | undefined;
  }

  parseConfig(row: TournamentRow): TournamentConfig {
    return JSON.parse(row.config_json) as TournamentConfig;
  }

  join(slug: string, code: string): { sessionId: string; role: SessionRole; tournamentId: string } | null {
    const row = this.getBySlug(slug);
    if (!row || row.status !== 'active') return null;

    let role: SessionRole | null = null;
    if (verifySecret(code, row.host_hash)) role = 'host';
    else if (verifySecret(code, row.join_hash)) role = 'player';
    else return null;

    const sessionId = randomBytes(24).toString('base64url');
    const now = Date.now();
    this.db
      .prepare(`INSERT INTO sessions (id, tournament_id, role, created_at, expires_at) VALUES (?, ?, ?, ?, ?)`)
      .run(sessionId, row.id, role, now, now + SESSION_TTL_MS);

    return { sessionId, role, tournamentId: row.id };
  }

  createAdminSession(adminPassword: string, envPassword: string | undefined): string | null {
    if (!envPassword || adminPassword !== envPassword) return null;
    const sessionId = randomBytes(24).toString('base64url');
    const now = Date.now();
    this.db
      .prepare(`INSERT INTO sessions (id, tournament_id, role, created_at, expires_at) VALUES (?, NULL, 'admin', ?, ?)`)
      .run(sessionId, now, now + SESSION_TTL_MS);
    return sessionId;
  }

  getSession(sessionId: string): { tournamentId: string | null; role: SessionRole } | null {
    const row = this.db
      .prepare(`SELECT tournament_id, role, expires_at FROM sessions WHERE id = ?`)
      .get(sessionId) as { tournament_id: string | null; role: SessionRole; expires_at: number } | undefined;
    if (!row || row.expires_at < Date.now()) return null;
    return { tournamentId: row.tournament_id, role: row.role };
  }

  loadHands(tournamentId: string): HandRow[] {
    return this.db
      .prepare(`SELECT * FROM hands WHERE tournament_id = ? ORDER BY played_at ASC`)
      .all(tournamentId) as HandRow[];
  }

  pulePoolOnTable(tournamentId: string, round: number, tableIndex: number): number {
    const rows = this.loadHands(tournamentId);
    let pool = 0;
    for (const h of rows) {
      if (h.round !== round || h.table_index !== tableIndex) continue;
      const p = JSON.parse(h.payload_json) as HandPayload;
      pool += p.puleFlag ?? 0;
    }
    return pool;
  }

  addHand(tournamentId: string, input: CreateHandInput): HandPayload {
    const row = this.db.prepare(`SELECT * FROM tournaments WHERE id = ?`).get(tournamentId) as TournamentRow | undefined;
    if (!row || row.status !== 'active') throw new Error('not_found');

    const config = this.parseConfig(row);
    const table = config.tables[input.tableIndex];
    if (!table) throw new Error('invalid_table');

    if (input.idempotencyKey) {
      const existing = this.db
        .prepare(`SELECT payload_json FROM hands WHERE tournament_id = ? AND idempotency_key = ?`)
        .get(tournamentId, input.idempotencyKey) as { payload_json: string } | undefined;
      if (existing) return JSON.parse(existing.payload_json) as HandPayload;
    }

    const players = table.players;
    const dealerIndex =
      players.length === 4 ? Math.min(input.dealerIndex, 3) : 0;

    const computed = computeHandDeltas({
      players,
      dealerIndex,
      game: input.game,
      outcomeIndex: input.outcomeIndex,
      mainPlayer: input.mainPlayer,
      customPoints: input.customPoints,
      rules: config.rules,
      pulePool: this.pulePoolOnTable(tournamentId, config.round, input.tableIndex),
    });

    if (!computed.ok) throw new Error(computed.error);

    const outcomes = config.rules.games[input.game];
    const outcomeLabel =
      input.game === 'Custom' || input.game === 'Pule'
        ? input.game
        : outcomes?.[input.outcomeIndex ?? -1]?.[0];

    const payload: HandPayload = {
      game: input.game,
      outcomeIndex: input.outcomeIndex,
      outcomeLabel,
      mainPlayer: input.mainPlayer,
      dealerIndex,
      dealerName: players[dealerIndex],
      deltas: computed.record.deltas,
      puleFlag: computed.record.puleFlag,
    };

    const id = randomBytes(8).toString('hex');
    this.db
      .prepare(
        `INSERT INTO hands (id, tournament_id, round, table_index, idempotency_key, payload_json, played_at)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
      )
      .run(
        id,
        tournamentId,
        config.round,
        input.tableIndex,
        input.idempotencyKey ?? null,
        JSON.stringify(payload),
        Date.now(),
      );

    publish(tournamentId, { type: 'hand.created', handId: id, tableIndex: input.tableIndex });
    return payload;
  }

  leaderboard(tournamentId: string) {
    const row = this.db.prepare(`SELECT * FROM tournaments WHERE id = ?`).get(tournamentId) as TournamentRow;
    const config = this.parseConfig(row);
    const hands = this.loadHands(tournamentId).map((h): HandForStandings => ({
      round: h.round,
      tableIndex: h.table_index,
      deltas: (JSON.parse(h.payload_json) as HandPayload).deltas,
    }));

    const tablesByRound = (round: number) => {
      if (round === config.round) return config.tables;
      const snap = config.history.find((x) => x.round === round);
      return snap?.tables ?? [];
    };

    const st = computeStandings(
      config.players,
      hands,
      config.round,
      tablesByRound,
      config.placementPoints,
    );

    const ranking = [...config.players].sort((a, b) => {
      const d = (st.lp[b] ?? 0) - (st.lp[a] ?? 0);
      if (d !== 0) return d;
      return (st.sm[b] ?? 0) - (st.sm[a] ?? 0);
    });

    return {
      name: row.name,
      slug: row.slug,
      round: config.round,
      tables: config.tables,
      standings: st,
      ranking: ranking.map((name, i) => ({
        place: i + 1,
        name,
        lp: st.lp[name] ?? 0,
        sm: st.sm[name] ?? 0,
      })),
    };
  }

  advanceRound(tournamentId: string): { round: number } {
    const row = this.db
      .prepare(`SELECT * FROM tournaments WHERE id = ?`)
      .get(tournamentId) as TournamentRow | undefined;
    if (!row || row.status !== 'active') throw new Error('not_found');

    const config = this.parseConfig(row);
    const { ranking } = this.leaderboard(tournamentId);
    const order = ranking.map((r) => r.name);
    const tables = seatPlayers(order);
    if (!tables) throw new Error('invalid_player_layout');

    const nextConfig: TournamentConfig = {
      ...config,
      history: [
        ...config.history,
        {
          round: config.round,
          tables: config.tables.map((t) => ({ name: t.name, players: [...t.players] })),
        },
      ],
      round: config.round + 1,
      tables: tables.map((t) => ({ name: t.name, players: [...t.players] })),
    };

    this.db
      .prepare(`UPDATE tournaments SET config_json = ? WHERE id = ?`)
      .run(JSON.stringify(nextConfig), tournamentId);

    publish(tournamentId, { type: 'tournament.updated', round: nextConfig.round });
    return { round: nextConfig.round };
  }

  tournamentView(slug: string) {
    const row = this.getBySlug(slug);
    if (!row) return null;
    const config = this.parseConfig(row);
    const hands = this.loadHands(row.id).map((h) => ({
      id: h.id,
      round: h.round,
      tableIndex: h.table_index,
      playedAt: h.played_at,
      ...(JSON.parse(h.payload_json) as HandPayload),
    }));
    return {
      slug: row.slug,
      name: row.name,
      status: row.status,
      round: config.round,
      tables: config.tables,
      players: config.players,
      hands,
      leaderboard: this.leaderboard(row.id),
    };
  }
}