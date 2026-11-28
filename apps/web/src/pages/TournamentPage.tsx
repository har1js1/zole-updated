import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, Outlet, useParams } from 'react-router-dom';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { Button, Card } from '../components/Ui';
import { fetchTournament, nextRound } from '../lib/api';
import { ensureTournamentSession } from '../lib/tournamentSession';

export function TournamentPage() {
  const { slug = '' } = useParams();
  const qc = useQueryClient();

  const tournament = useQuery({
    queryKey: ['tournament', slug],
    queryFn: () => fetchTournament(slug),
    enabled: !!slug,
  });

  const advanceMut = useMutation({
    mutationFn: () => nextRound(slug),
    onSuccess: () => qc.invalidateQueries({ queryKey: ['tournament', slug] }),
  });

  useEffect(() => {
    if (!slug || tournament.isLoading) return;
    if (tournament.data?.viewerRole) return;
    let cancelled = false;
    void (async () => {
      const ok = await ensureTournamentSession(slug);
      if (!cancelled && ok) await qc.invalidateQueries({ queryKey: ['tournament', slug] });
    })();
    return () => {
      cancelled = true;
    };
  }, [slug, tournament.isLoading, tournament.data?.viewerRole, qc]);

  useEffect(() => {
    if (!slug) return;
    const base = import.meta.env.VITE_API_URL ?? '';
    const ctrl = new AbortController();
    fetchEventSource(`${base}/api/v1/tournaments/${slug}/stream`, {
      credentials: 'include',
      signal: ctrl.signal,
      onmessage(ev) {
        if (!ev.data) return;
        const msg = JSON.parse(ev.data) as { type: string };
        if (msg.type === 'hand.created' || msg.type === 'snapshot' || msg.type === 'tournament.updated') {
          qc.invalidateQueries({ queryKey: ['tournament', slug] });
        }
      },
    }).catch(() => undefined);
    return () => ctrl.abort();
  }, [slug, qc]);

  if (tournament.isLoading) {
    return <Card>Ielādē…</Card>;
  }

  if (tournament.error || !tournament.data) {
    return (
      <>
        <Card>Turnīru nevarēja ielādēt.</Card>
        <Link to="/">← Sākums</Link>
      </>
    );
  }

  const t = tournament.data;

  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold text-(--color-gold)">{t.name}</h1>
      <p className="mb-3 text-sm text-(--color-muted)">{t.round}. kārta</p>
      {t.viewerRole === 'host' ? (
        <Card>
          <Button
            variant="primary"
            disabled={advanceMut.isPending}
            onClick={() => {
              if (window.confirm(`Sākt ${t.round + 1}. kārtu? Spēlētāji tiks sadalīti pēc tabulas.`)) {
                advanceMut.mutate();
              }
            }}
          >
            Sākt nākamo kārtu
          </Button>
          {advanceMut.error ? <p className="text-(--color-negative)">{advanceMut.error.message}</p> : null}
        </Card>
      ) : null}
      <nav className="mb-4 grid grid-cols-2 gap-2">
        <Link className="touch-target flex items-center justify-center rounded-xl border border-[#21424a] bg-[#133038]" to="table">
          Punkti pie galda
        </Link>
        <Link className="touch-target flex items-center justify-center rounded-xl border border-[#21424a] bg-[#133038]" to="live">
          Tabula
        </Link>
      </nav>
      <Outlet context={{ tournament: t, slug }} />
    </>
  );
}