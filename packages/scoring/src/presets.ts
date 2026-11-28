export type RuleMode = 'MG' | 'G' | 'P';
export type GameType = 'Lielais' | 'Zole' | 'Mazā zole' | 'Galdiņš' | 'Custom' | 'Pule';

export type OutcomeRow = readonly [label: string, points: number];

type StandardGame = 'Lielais' | 'Zole' | 'Mazā zole' | 'Galdiņš';

const BASE: Record<StandardGame, OutcomeRow[]> = {
  Lielais: [
    ['Uzvara 61–90', 2],
    ['Uzvara 91+ (jaņi)', 4],
    ['Uzvara visi stiķi', 6],
    ['Zaudējums 31–60', -4],
    ['Zaudējums ≤30', -6],
    ['Zaudējums, nav stiķu', -8],
  ],
  Zole: [
    ['Uzvara 61–90', 10],
    ['Uzvara 91+ (jaņi)', 12],
    ['Uzvara visi stiķi', 14],
    ['Zaudējums 31–60', -12],
    ['Zaudējums ≤30', -14],
    ['Zaudējums, nav stiķu', -16],
  ],
  'Mazā zole': [['Uzvara', 12], ['Zaudējums', -14]],
  Galdiņš: [['Zaudētājs', -4]],
};

function gamesFor(...keys: StandardGame[]): Record<string, OutcomeRow[]> {
  const g: Record<string, OutcomeRow[]> = {};
  for (const k of keys) g[k] = [...BASE[k]];
  return g;
}

export interface RulesConfig {
  mode: RuleMode;
  /** Split factor per opponent (default 0.5 in 3- and 4-player tables). */
  opp: number;
  games: Record<string, OutcomeRow[]>;
}

export const PRESETS: Record<RuleMode, RulesConfig> = {
  MG: { mode: 'MG', opp: 0.5, games: gamesFor('Lielais', 'Zole', 'Mazā zole', 'Galdiņš') },
  G: { mode: 'G', opp: 0.5, games: gamesFor('Lielais', 'Zole', 'Galdiņš') },
  P: { mode: 'P', opp: 0.5, games: gamesFor('Lielais', 'Zole', 'Mazā zole', 'Galdiņš') },
};

export const DEFAULT_PLACEMENT_POINTS: readonly number[] = [6, 4, 2, 0];