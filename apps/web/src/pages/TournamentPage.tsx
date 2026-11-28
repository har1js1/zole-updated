import { useQuery, useQueryClient } from '@tanstack/react-query';
import { useEffect } from 'react';
import { Link, Outlet, useParams } from 'react-router-dom';
import { fetchEventSource } from '@microsoft/fetch-event-source';
import { Card, Shell } from '../components/Ui';
import { fetchTournament } from '../lib/api';

export function TournamentPage() {
  const { slug = '' } = useParams();
  const qc = useQueryClient();

  const tournament = useQuery({
    queryKey: ['tournament', slug],
    queryFn: () => fetchTournament(slug),
    enabled: !!slug,
  });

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
        if (msg.type === 'hand.created' || msg.type === 'snapshot') {
          qc.invalidateQueries({ queryKey: ['tournament', slug] });
        }
      },
    }).catch(() => undefined);
    return () => ctrl.abort();
  }, [slug, qc]);

  if (tournament.isLoading) {
    return (
      <Shell>
        <Card>Ielādē…</Card>
      </Shell>
    );
  }

  if (tournament.error || !tournament.data) {
    return (
      <Shell>
        <Card>Turnīru nevarēja ielādēt.</Card>
        <Link to="/">← Sākums</Link>
      </Shell>
    );
  }

  const t = tournament.data;

  return (
    <Shell>
      <h1 className="mb-4 text-2xl font-semibold text-(--color-gold)">{t.name}</h1>
      <nav className="mb-4 grid grid-cols-2 gap-2">
        <Link className="touch-target flex items-center justify-center rounded-xl border border-[#21424a] bg-[#133038]" to="table">
          Punki pie galda
        </Link>
        <Link className="touch-target flex items-center justify-center rounded-xl border border-[#21424a] bg-[#133038]" to="live">
          Tabula
        </Link>
      </nav>
      <Outlet context={{ tournament: t, slug }} />
    </Shell>
  );
}