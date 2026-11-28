import { z } from 'zod';

const playerName = z
  .string()
  .trim()
  .min(1)
  .max(48)
  .refine((s) => !/[<>"\\]/.test(s), 'invalid_chars');

const placementPointsTuple = z.tuple([z.number().finite(), z.number().finite(), z.number().finite(), z.number().finite()]);

export const tournamentRoundEndSchema = z.object({
  handsLimitEnabled: z.boolean(),
  handsPerTable: z.number().int().min(1).max(999),
  timeLimitEnabled: z.boolean(),
  timeMinutes: z.number().int().min(1).max(24 * 60).optional(),
});

export const createTournamentSchema = z
  .object({
    name: z.string().trim().min(1).max(120),
    players: z.array(playerName).min(3).refine((arr) => new Set(arr.map((x) => x.toLowerCase())).size === arr.length, {
      message: 'duplicate_players',
    }),
    joinCode: z.string().trim().min(3).max(64),
    hostCode: z.string().trim().min(3).max(64),
    placementPoints: placementPointsTuple.default([6, 4, 2, 0]),
    roundEnd: tournamentRoundEndSchema.default({
      handsLimitEnabled: true,
      handsPerTable: 24,
      timeLimitEnabled: false,
    }),
    maxRounds: z.number().int().min(1).max(999).nullable().default(7),
    rulesPreset: z.literal('MG').default('MG'),
  })
  .refine((d) => d.joinCode !== d.hostCode, { message: 'codes_must_differ', path: ['hostCode'] })
  .refine((d) => !d.roundEnd.timeLimitEnabled || d.roundEnd.timeMinutes != null, {
    message: 'time_minutes_required',
    path: ['roundEnd', 'timeMinutes'],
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