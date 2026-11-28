import { z } from 'zod';

const playerName = z
  .string()
  .trim()
  .min(1)
  .max(48)
  .refine((s) => !/[<>"\\]/.test(s), 'invalid_chars');

export const createTournamentSchema = z.object({
  name: z.string().trim().min(1).max(120),
  players: z.array(playerName).min(3).refine((arr) => new Set(arr.map((x) => x.toLowerCase())).size === arr.length, {
    message: 'duplicate_players',
  }),
  joinCode: z.string().trim().min(4).max(64),
  hostCode: z.string().trim().min(4).max(64),
  placementPoints: z.array(z.number()).length(4).optional(),
});

export const joinTournamentSchema = z.object({
  slug: z.string().trim().min(1).max(32),
  code: z.string().trim().min(1).max(64),
});

export const createHandSchema = z.object({
  tableIndex: z.number().int().min(0),
  dealerIndex: z.number().int().min(0).max(3),
  game: z.enum(['Lielais', 'Zole', 'Mazā zole', 'Galdiņš', 'Custom', 'Pule']),
  outcomeIndex: z.number().int().min(0).optional(),
  mainPlayer: playerName.optional(),
  customPoints: z.record(playerName, z.number()).optional(),
  idempotencyKey: z.string().max(64).optional(),
});

export type CreateTournamentInput = z.infer<typeof createTournamentSchema>;
export type JoinTournamentInput = z.infer<typeof joinTournamentSchema>;
export type CreateHandInput = z.infer<typeof createHandSchema>;