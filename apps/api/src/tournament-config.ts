import type { TournamentConfig, TournamentRoundEnd } from './db';

const DEFAULT_ROUND_END: TournamentRoundEnd = {
  handsLimitEnabled: true,
  handsPerTable: 24,
  timeLimitEnabled: false,
  timeMinutes: 90,
};

export function normalizeTournamentConfig(raw: TournamentConfig): TournamentConfig {
  return {
    ...raw,
    placementPoints: raw.placementPoints?.length === 4 ? raw.placementPoints : [6, 4, 2, 0],
    roundEnd: { ...DEFAULT_ROUND_END, ...raw.roundEnd },
    maxRounds: raw.maxRounds === undefined ? 7 : raw.maxRounds,
    roundStartedAt: raw.roundStartedAt ?? Date.now(),
    rulesPreset: raw.rulesPreset ?? 'MG',
  };
}