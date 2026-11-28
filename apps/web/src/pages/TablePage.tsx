import { PRESETS } from '@zole/scoring';
import { useMutation, useQueryClient } from '@tanstack/react-query';
import { useMemo, useState } from 'react';
import { Link, useOutletContext, useParams } from 'react-router-dom';
import { Button, Card, Label } from '../components/Ui';
import { postHand, type TournamentView } from '../lib/api';

const games = Object.keys(PRESETS.MG.games);

type Ctx = { tournament: TournamentView; slug: string };

export function TablePage() {
  const { slug = '' } = useParams();
  const { tournament } = useOutletContext<Ctx>();
  const qc = useQueryClient();

  const [tableIndex, setTableIndex] = useState<number | null>(null);
  const [dealerIndex, setDealerIndex] = useState(0);
  const [game, setGame] = useState<string | null>(null);
  const [main, setMain] = useState<string | null>(null);
  const [outcome, setOutcome] = useState<number | null>(null);

  const table = tableIndex === null ? null : tournament.tables[tableIndex];
  const active =
    table && table.players.length === 4
      ? table.players.filter((_, i) => i !== dealerIndex)
      : table?.players ?? [];

  const outcomes = game ? PRESETS.MG.games[game as keyof typeof PRESETS.MG.games] : undefined;

  const step = tableIndex === null ? 1 : !game ? 2 : game !== 'Custom' && game !== 'Pule' && main === null ? 3 : outcome === null && game !== 'Custom' && game !== 'Pule' ? 4 : 5;

  const saveMut = useMutation({
    mutationFn: () =>
      postHand(slug, {
        tableIndex: tableIndex!,
        dealerIndex,
        game: game!,
        outcomeIndex: outcome ?? undefined,
        mainPlayer: main ?? undefined,
        idempotencyKey: `${Date.now()}-${Math.random().toString(36).slice(2, 9)}`,
      }),
    onSuccess: () => {
      qc.invalidateQueries({ queryKey: ['tournament', slug] });
      setGame(null);
      setMain(null);
      setOutcome(null);
    },
  });

  const preview = useMemo(() => {
    if (outcome === null || !main || !outcomes || !table) return null;
    const v = outcomes[outcome]![1];
    const n = table.players.length;
    const opp = PRESETS.MG.opp;
    return table.players
      .map((p) => `${p}: ${p === main ? v * opp * (n - 1) : -v * opp}`)
      .join(' · ');
  }, [outcome, main, outcomes, table]);

  if (!slug) return null;

  return (
    <StepShell step={step}>
      {tableIndex === null ? (
        <Card>
          <Label>Izvēlies galdu</Label>
          {tournament.tables.map((t, i) => (
            <Button key={t.name} onClick={() => setTableIndex(i)}>
              <b>{t.name}</b>
              <br />
              <span className="text-sm text-(--color-muted)">{t.players.join(', ')}</span>
            </Button>
          ))}
        </Card>
      ) : null}

      {table && tableIndex !== null ? (
        <>
          {table.players.length === 4 ? (
            <Card>
              <Label>Dalītājs (nespēlē)</Label>
              <div className="flex flex-wrap gap-2">
                {table.players.map((p, i) => (
                  <button
                    key={p}
                    type="button"
                    className={`touch-target rounded-xl border px-3 ${dealerIndex === i ? 'border-(--color-gold) bg-(--color-gold)/20' : 'border-[#21424a]'}`}
                    onClick={() => {
                      setDealerIndex(i);
                      setMain(null);
                    }}
                  >
                    {p}
                  </button>
                ))}
              </div>
            </Card>
          ) : null}

          {!game ? (
            <Card>
              <Label>Spēle</Label>
              {games.map((g) => (
                <Button key={g} onClick={() => setGame(g)}>
                  {g}
                </Button>
              ))}
            </Card>
          ) : null}

          {game && game !== 'Custom' && game !== 'Pule' && !main ? (
            <Card>
              <Label>Lielais</Label>
              {active.map((p) => (
                <Button key={p} onClick={() => setMain(p)}>
                  {p}
                </Button>
              ))}
            </Card>
          ) : null}

          {game && game !== 'Custom' && game !== 'Pule' && main && outcome === null && outcomes ? (
            <Card>
              <Label>Rezultāts</Label>
              {outcomes.map(([label, pts], i) => (
                <Button key={label} onClick={() => setOutcome(i)}>
                  {label} ({pts > 0 ? '+' : ''}
                  {pts})
                </Button>
              ))}
            </Card>
          ) : null}

          {preview ? (
            <Card>
              <Label>Pārbaudi</Label>
              <p className="text-lg">{preview}</p>
              <Button variant="primary" disabled={saveMut.isPending} onClick={() => saveMut.mutate()}>
                Saglabāt partiju
              </Button>
              {saveMut.error ? <p className="text-(--color-negative)">{saveMut.error.message}</p> : null}
            </Card>
          ) : null}
        </>
      ) : null}

      <Link to={`/t/${slug}`} className="text-sm text-(--color-muted)">
        ← Atpakaļ
      </Link>
    </StepShell>
  );
}

function StepShell({ step, children }: { step: number; children: React.ReactNode }) {
  return (
    <div>
      <p className="mb-3 text-center text-xs text-(--color-muted)">
        Solis {step} / 5
      </p>
      {children}
    </div>
  );
}