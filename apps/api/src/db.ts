import { mkdirSync } from 'node:fs';
import { createRequire } from 'node:module';
import { dirname } from 'node:path';

const nodeRequire = createRequire(import.meta.url);
const { DatabaseSync } = nodeRequire('node:sqlite') as typeof import('node:sqlite');

export type AppDb = InstanceType<typeof DatabaseSync>;

export type SessionRole = 'player' | 'host' | 'admin';

export interface TournamentRow {
  id: string;
  slug: string;
  name: string;
  join_hash: string;
  host_hash: string;
  config_json: string;
  status: string;
  created_at: number;
}

export interface HandRow {
  id: string;
  tournament_id: string;
  round: number;
  table_index: number;
  idempotency_key: string | null;
  payload_json: string;
  played_at: number;
}

export interface SessionRow {
  id: string;
  tournament_id: string | null;
  role: SessionRole;
  created_at: number;
  expires_at: number;
}

export type TournamentRoundEnd = {
  handsLimitEnabled: boolean;
  handsPerTable: number;
  timeLimitEnabled: boolean;
  timeMinutes?: number;
};

export interface TournamentConfig {
  players: string[];
  tables: { name: string; players: string[]; dealerName?: string }[];
  round: number;
  placementPoints: number[];
  rules: import('@zole/scoring').RulesConfig;
  history: { round: number; tables: { name: string; players: string[] }[] }[];
  roundEnd?: TournamentRoundEnd;
  maxRounds?: number | null;
  roundStartedAt?: number;
  rulesPreset?: 'MG';
}

export function openDatabase(path: string): AppDb {
  if (path !== ':memory:') mkdirSync(dirname(path), { recursive: true });
  const db = new DatabaseSync(path);
  db.exec('PRAGMA journal_mode = WAL');
  db.exec('PRAGMA foreign_keys = ON');
  migrate(db);
  return db;
}

function migrate(db: AppDb) {
  db.exec(`
    CREATE TABLE IF NOT EXISTS tournaments (
      id TEXT PRIMARY KEY,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      join_hash TEXT NOT NULL,
      host_hash TEXT NOT NULL,
      config_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'active',
      created_at INTEGER NOT NULL
    );
    CREATE TABLE IF NOT EXISTS hands (
      id TEXT PRIMARY KEY,
      tournament_id TEXT NOT NULL REFERENCES tournaments(id) ON DELETE CASCADE,
      round INTEGER NOT NULL,
      table_index INTEGER NOT NULL,
      idempotency_key TEXT,
      payload_json TEXT NOT NULL,
      played_at INTEGER NOT NULL,
      UNIQUE(tournament_id, idempotency_key)
    );
    CREATE TABLE IF NOT EXISTS sessions (
      id TEXT PRIMARY KEY,
      tournament_id TEXT REFERENCES tournaments(id) ON DELETE CASCADE,
      role TEXT NOT NULL,
      created_at INTEGER NOT NULL,
      expires_at INTEGER NOT NULL
    );
    CREATE INDEX IF NOT EXISTS idx_hands_tournament ON hands(tournament_id);
  `);
}