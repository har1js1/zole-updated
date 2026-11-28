import { PRESETS } from '@zole/scoring';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useEffect, useMemo, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { TableContextCard } from '../components/TableContextCard';
import { IconSaglabat } from '../components/NavIcons';
import { WizardAccordion } from '../components/WizardAccordion';
import { Button, Label } from '../components/Ui';
import { postHand, type TournamentView } from '../lib/api';

const games = [...Object.keys(PRESETS.MG.games), 'Custom'];

const STEP_DEALER = 2;
const STEP_GAME = 3;
const STEP_MAIN = 4;
const STEP_OUTCOME = 5;

const tableStorageKey = (slug: string) => `zole-table-${slug}`;

function syncRoundDealer(
  t: { players: string[]; dealerName?: string },
  setDealerIndex: (i: number) => void,
  setDealerTouched: (v: boolean) => void,
) {
  const four = t.players.length === 4;
  const idx = t.dealerName ? t.players.indexOf(t.dealerName) : 0;
  setDealerIndex(idx >= 0 ? idx : 0);
  setDealerTouched(four ? Boolean(t.dealerName && idx >= 0) : true);
}

function gameLabel(g: string) {
  return g === 'Pule' ? 'Visi nopasē (pule)' : g === 'Custom' ? 'Cits (ievadi pats)' : g;
}

function isStandardGame(game: string | null): game is keyof typeof PRESETS.MG.games {
  return Boolean(game && game !== 'Custom' && game !== 'Pule');
}

function wizardStepOrder(needsDealer: boolean, game: string | null): number[] {
  const head = needsDealer ? [STEP_DEALER, STEP_GAME] : [STEP_GAME];
  if (!game) return [...head, STEP_MAIN, STEP_OUTCOME];
  if (game === 'Custom') return [...head, STEP_MAIN];
  return [...head, STEP_MAIN, STEP_OUTCOME];
}

function parseCustomPoints(players: string[], raw: Record<string, string>): Record<string, number> | null {
  const out: Record<string, number> = {};
  for (const p of players) {
    const v = parseFloat(String(raw[p] ?? '').replace(',', '.'));
    if (!Number.isFinite(v)) return null;
    out[p] = v;
  }
  return out;
}

type Ctx = { tournament: TournamentView; slug: string };

function pointTone(pts: number) {
  if (pts > 0) return 'text-[#7ed4ae]';
  if (pts < 0) return 'text-(--color-negative)';
  return 'text-(--color-fg)';
}

function HandSaveSummary({
  rows,
  playerPoints,
}: {
  rows: { label: string; value: string }[];
  playerPoints: Record<string, number>;
}) {
  const players = Object.keys(playerPoints);

  return (
    <div className="rounded-2xl border border-[#21424a] bg-linear-to-b from-[#143139] to-[#102a31] p-4 shadow-lg">
      <dl className="grid grid-cols-[minmax(5.5rem,auto)_1fr] gap-x-3 gap-y-2 text-sm">
        {rows.map((r) => (
          <div key={r.label} className="contents">
            <dt className="text-(--color-muted)">{r.label}</dt>
            <dd className="font-medium text-(--color-fg)">{r.value}</dd>
          </div>
        ))}
      </dl>

      <div className="mt-4 rounded-xl border border-[#21424a]/80 bg-[#0b1f25]/55 p-3">
        <p className="mb-2 text-xs font-medium text-(--color-muted)">Punkti partijā</p>
        <div className="overflow-x-auto">
          <table className="w-full min-w-0 table-fixed border-collapse text-sm">
            <thead>
              <tr>
                {players.map((p) => (
                  <th
                    key={p}
                    scope="col"
                    className="border-b border-[#21424a]/80 px-1.5 pb-2 text-center text-xs font-medium leading-tight text-(--color-fg)"
                  >
                    <span className="line-clamp-2 break-words">{p}</span>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              <tr>
                {players.map((p) => {
                  const pts = playerPoints[p]!;
                  return (
                    <td
                      key={p}
                      className={`pt-2 text-center font-mono text-base font-semibold tabular-nums ${pointTone(pts)}`}
                    >
                      {pts > 0 ? '+' : ''}
                      {pts}
                    </td>
                  );
                })}
              </tr>
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

export function TablePage() {
  const { slug = '' } = useParams();
  const { tournament } = useOutletContext<Ctx>();
  const qc = useQueryClient();

  const [openStep, setOpenStep] = useState<number | null>(STEP_DEALER);
  const [tableIndex, setTableIndex] = useState<number | null>(null);
  const [dealerIndex, setDealerIndex] = useState(0);
  const [dealerTouched, setDealerTouched] = useState(false);
  const [game, setGame] = useState<string | null>(null);
  const [main, setMain] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<number | null>(null);
  const [customPoints, setCustomPoints] = useState<Record<string, string>>({});

  const table = tableIndex === null ? null : tournament.tables[tableIndex];
  const needsDealerStep = Boolean(table && table.players.length === 4);
  const active =
    table && table.players.length === 4
      ? table.players.filter((_, i) => i !== dealerIndex)
      : table?.players ?? [];

  const outcomes = isStandardGame(game) ? PRESETS.MG.games[game] : undefined;
  const customParsed = table && game === 'Custom' ? parseCustomPoints(table.players, customPoints) : null;
  const wizardSteps = useMemo(() => wizardStepOrder(needsDealerStep, game), [needsDealerStep, game]);

  const readyToSave = useMemo(() => {
    if (!game || !table) return false;
    if (needsDealerStep && !dealerTouched) return false;
    if (game === 'Custom') return customParsed !== null;
    return main !== null && outcome !== null;
  }, [game, table, needsDealerStep, dealerTouched, customParsed, main, outcome]);

  const stepDone = (n: number): boolean => {
    if (n === STEP_DEALER) return Boolean(table) && (!needsDealerStep || dealerTouched);
    if (n === STEP_GAME) return game !== null;
    if (n === STEP_MAIN) {
      if (!game) return false;
      if (game === 'Custom') return customParsed !== null;
      return main !== null;
    }
    if (n === STEP_OUTCOME) return isStandardGame(game) && outcome !== null;
    return false;
  };

  const currentStep = useMemo(() => {
    for (const s of wizardSteps) {
      if (!stepDone(s)) return s;
    }
    return wizardSteps[wizardSteps.length - 1] ?? STEP_GAME;
  }, [wizardSteps, table, needsDealerStep, dealerTouched, game, main, outcome, customParsed]);

  const canOpenStep = (s: number): boolean => {
    if (!wizardSteps.includes(s)) return false;
    if (s === STEP_DEALER && !needsDealerStep) return false;
    if (tableIndex === null) return false;
    if (s > currentStep) return false;
    return stepDone(s) || s === currentStep;
  };

  const displayStep = (logical: number) => {
    const i = wizardSteps.indexOf(logical);
    return i >= 0 ? i + 1 : 0;
  };

  useEffect(() => {
    if (openStep === null) return;
    if (!canOpenStep(openStep)) setOpenStep(currentStep);
  }, [currentStep, openStep, needsDealerStep, tableIndex, game, wizardSteps]);

  useEffect(() => {
    if (game === 'Custom' && customParsed && openStep === STEP_MAIN) {
      setOpenStep(null);
    }
  }, [game, customParsed, openStep]);

  const applyTable = (i: number, options?: { resetFlow?: boolean }) => {
    const t = tournament.tables[i];
    if (!t) return;
    setTableIndex(i);
    sessionStorage.setItem(tableStorageKey(slug), String(i));
    const needsDealer = t.players.length === 4;
    if (options?.resetFlow !== false) {
      syncRoundDealer(t, setDealerIndex, setDealerTouched);
      setGame(null);
      setMain(null);
      setOutcome(null);
      setCustomPoints({});
      setOpenStep(needsDealer ? STEP_DEALER : STEP_GAME);
    }
  };

  useEffect(() => {
    if (tableIndex !== null || tournament.tables.length === 0) return;
    let i = 0;
    const saved = sessionStorage.getItem(tableStorageKey(slug));
    if (saved !== null) {
      const n = Number(saved);
      if (Number.isFinite(n) && tournament.tables[n]) i = n;
    }
    applyTable(i);
  }, [slug, tournament.tables, tableIndex]);

  useEffect(() => {
    if (!table) return;
    syncRoundDealer(table, setDealerIndex, setDealerTouched);
  }, [table, tournament.round]);

  const saveMut = useMutation({
    mutationFn: () =>
      postHand(slug, {
        tableIndex: tableIndex!,
        dealerIndex,
        game: game!,
        outcomeIndex: outcome ?? undefined,
        mainPlayer: main ?? undefined,
        customPoints: customParsed ?? undefined,
        idempotencyKey: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tournament', slug] });
      setDealerTouched(!needsDealerStep);
      setGame(null);
      setMain(null);
      setOutcome(null);
      setCustomPoints({});
      setOpenStep(needsDealerStep ? STEP_DEALER : STEP_GAME);
    },
  });

  const playerPoints = useMemo((): Record<string, number> | null => {
    if (!table || !game || !readyToSave) return null;
    if (game === 'Custom' && customParsed) return customParsed;
    if (isStandardGame(game) && main !== null && outcome !== null && outcomes) {
      const v = outcomes[outcome]![1];
      const n = table.players.length;
      const opp = PRESETS.MG.opp;
      return Object.fromEntries(
        table.players.map((p) => [p, p === main ? v * opp * (n - 1) : -v * opp]),
      );
    }
    return null;
  }, [table, game, readyToSave, customParsed, main, outcome, outcomes]);

  const summaryRows = useMemo(() => {
    if (!table || !game) return [];
    const rows: { label: string; value: string }[] = [];
    if (needsDealerStep && dealerTouched) {
      rows.push({ label: 'Dalītājs', value: table.players[dealerIndex]! });
    }
    rows.push({ label: 'Spēle', value: gameLabel(game) });
    if (isStandardGame(game) && main) rows.push({ label: 'Lielais', value: main });
    if (isStandardGame(game) && outcome !== null && outcomes) {
      rows.push({ label: 'Rezultāts', value: outcomes[outcome]![0] });
    }
    return rows;
  }, [table, game, needsDealerStep, dealerTouched, dealerIndex, main, outcome, outcomes]);

  const dealerSummary = needsDealerStep && dealerTouched && table ? table.players[dealerIndex] : undefined;
  const outcomeSummary =
    isStandardGame(game) && outcome !== null && outcomes ? outcomes[outcome]![0] : undefined;
  const customSummary = useMemo(() => {
    if (game !== 'Custom' || !table || !customParsed) return undefined;
    return table.players.map((p) => `${p}: ${customParsed[p]}`).join(', ');
  }, [game, table, customParsed]);

  const toggle = (s: number) => {
    if (openStep === s) {
      setOpenStep(null);
      return;
    }
    if (!canOpenStep(s)) return;
    setOpenStep(s);
  };

  const pickGame = (g: string) => {
    setGame(g);
    setMain(null);
    setOutcome(null);
    setCustomPoints({});
    setOpenStep(STEP_MAIN);
  };

  if (!slug) return null;

  if (!table) {
    return <p className="text-(--color-muted)">Ielādē galdu…</p>;
  }

  const showMainStep = wizardSteps.includes(STEP_MAIN);
  const showOutcomeStep = wizardSteps.includes(STEP_OUTCOME);

  return (
    <div>
      <TableContextCard
        tableName={table.name}
        players={table.players}
        roundDealer={table.dealerName}
        showTableSwitcher={tournament.viewerRole === 'host'}
        tables={tournament.tables}
        selectedTableIndex={tableIndex ?? 0}
        onSelectTable={applyTable}
      />

      {needsDealerStep && displayStep(STEP_DEALER) > 0 ? (
        <WizardAccordion
          step={displayStep(STEP_DEALER)}
          title="Dalītājs (nespēlē)"
          summary={dealerSummary}
          done={stepDone(STEP_DEALER)}
          open={openStep === STEP_DEALER}
          locked={!canOpenStep(STEP_DEALER)}
          onToggle={() => toggle(STEP_DEALER)}
        >
          <div className="flex flex-wrap gap-2">
            {table.players.map((p, i) => (
              <button
                key={p}
                type="button"
                className={`touch-target cursor-pointer rounded-xl border px-3 ${
                  dealerIndex === i ? 'border-(--color-gold) bg-(--color-gold)/20' : 'border-[#21424a]'
                }`}
                onClick={() => {
                  setDealerIndex(i);
                  setDealerTouched(true);
                  setMain(null);
                  setOpenStep(STEP_GAME);
                }}
              >
                {p}
              </button>
            ))}
          </div>
        </WizardAccordion>
      ) : null}

      <WizardAccordion
        step={displayStep(STEP_GAME)}
        title="Spēle"
        summary={game ? gameLabel(game) : undefined}
        done={stepDone(STEP_GAME)}
        open={openStep === STEP_GAME}
        locked={!canOpenStep(STEP_GAME)}
        onToggle={() => toggle(STEP_GAME)}
      >
        {games.map((g) => (
          <Button key={g} variant={game === g ? 'primary' : 'default'} onClick={() => pickGame(g)}>
            {g === 'Custom' ? 'Cits (ievadi pats)' : g}
          </Button>
        ))}
      </WizardAccordion>

      {showMainStep ? (
        <WizardAccordion
          step={displayStep(STEP_MAIN)}
          title={game === 'Custom' ? 'Punkti' : 'Lielais'}
          summary={game === 'Custom' ? customSummary : main ?? undefined}
          done={stepDone(STEP_MAIN)}
          open={openStep === STEP_MAIN}
          locked={!canOpenStep(STEP_MAIN)}
          onToggle={() => toggle(STEP_MAIN)}
        >
          {!game ? (
            <p className="text-sm text-(--color-muted)">Vispirms izvēlies spēli.</p>
          ) : game === 'Custom' ? (
            <>
              {table.players.map((p) => (
                <div key={p} className="mb-2 flex items-center gap-3">
                  <span className="min-w-24 flex-1">{p}</span>
                  <input
                    type="number"
                    inputMode="decimal"
                    step="any"
                    className="w-28 rounded-xl border border-[#21424a] bg-[#0b1f25] px-3 py-3 text-(--color-fg)"
                    value={customPoints[p] ?? ''}
                    onChange={(e) => setCustomPoints((prev) => ({ ...prev, [p]: e.target.value }))}
                  />
                </div>
              ))}
              {!customParsed ? (
                <p className="text-sm text-(--color-muted)">Ievadi skaitli katram spēlētājam.</p>
              ) : null}
            </>
          ) : (
            <>
              <Label>Lielais</Label>
              {active.map((p) => (
                <Button
                  key={p}
                  variant={main === p ? 'primary' : 'default'}
                  onClick={() => {
                    setMain(p);
                    setOutcome(null);
                    setOpenStep(STEP_OUTCOME);
                  }}
                >
                  {p}
                </Button>
              ))}
            </>
          )}
        </WizardAccordion>
      ) : null}

      {showOutcomeStep ? (
        <WizardAccordion
          step={displayStep(STEP_OUTCOME)}
          title="Rezultāts"
          summary={outcomeSummary}
          done={stepDone(STEP_OUTCOME)}
          open={openStep === STEP_OUTCOME}
          locked={!canOpenStep(STEP_OUTCOME)}
          onToggle={() => toggle(STEP_OUTCOME)}
        >
          {!main ? (
            <p className="text-sm text-(--color-muted)">Vispirms izvēlies lielo.</p>
          ) : outcomes ? (
            <>
              <Label>{main}</Label>
              {outcomes.map(([label, pts], i) => (
                <Button
                  key={label}
                  variant={outcome === i ? 'primary' : 'default'}
                  onClick={() => {
                    setOutcome(i);
                    setOpenStep(null);
                  }}
                >
                  {label} ({pts > 0 ? '+' : ''}
                  {pts})
                </Button>
              ))}
            </>
          ) : null}
        </WizardAccordion>
      ) : null}

      {readyToSave && playerPoints ? (
        <section className="mt-3 space-y-3">
          <HandSaveSummary rows={summaryRows} playerPoints={playerPoints} />
          <Button
            variant="primary"
            className="!mb-0 flex items-center justify-center gap-2 text-center"
            disabled={saveMut.isPending}
            onClick={() => saveMut.mutate()}
          >
            <IconSaglabat className="h-5 w-5 shrink-0" aria-hidden />
            {saveMut.isPending ? 'Saglabā…' : 'Saglabāt partiju'}
          </Button>
          {saveMut.error ? <p className="text-sm text-(--color-negative)">{saveMut.error.message}</p> : null}
        </section>
      ) : null}

      <Link to={`/t/${slug}`} className="mt-4 inline-block text-sm text-(--color-muted)">
        ← Atpakaļ
      </Link>
    </div>
  );
}