import { useQuery } from '@tanstack/react-query';
import { useEffect } from 'react';
import { HomeActionCard } from '../components/HomeActionCard';
import { IconCalendar, IconIzveidot, IconPievienoties } from '../components/NavIcons';
import { listTournaments } from '../lib/api';
import { getRememberedJoin } from '../lib/rememberJoin';
import { ensureTournamentSession } from '../lib/tournamentSession';

export function HomePage() {
  const tournaments = useQuery({ queryKey: ['tournaments'], queryFn: listTournaments, refetchInterval: 8000 });
  const remembered = getRememberedJoin();

  useEffect(() => {
    if (!remembered) return;
    void ensureTournamentSession(remembered.slug);
  }, [remembered?.slug]);

  const active = tournaments.data ?? [];
  const rememberedActive = remembered ? active.find((t) => t.slug === remembered.slug) : undefined;

  return (
    <div className="flex flex-col gap-3">
      {remembered ? (
        <HomeActionCard
          to={`/t/${remembered.slug}`}
          title={rememberedActive ? `Turpināt — ${rememberedActive.name}` : `Turpināt — ${remembered.slug}`}
          subtitle={rememberedActive ? remembered.slug : undefined}
          Icon={IconPievienoties}
          accent="green"
        />
      ) : null}

      <div className="grid gap-3 md:grid-cols-2">
        <HomeActionCard
          to="/pievienoties"
          title="Pievienoties turnīram"
          Icon={IconPievienoties}
          accent="green"
        />
        <HomeActionCard to="/izveidot" title="Izveidot turnīru" Icon={IconIzveidot} accent="gold" />
      </div>

      <div className="my-2 border-t border-[#21424a]/90" role="separator" aria-hidden />

      {tournaments.isLoading ? (
        <p className="px-1 text-sm text-(--color-muted)">Meklējam aktīvos turnīrus…</p>
      ) : active.length > 0 ? (
        <div className="flex flex-col gap-3">
          <p className="px-1 text-xs font-medium tracking-wide text-(--color-muted) uppercase">Notiek tagad</p>
          {active.map((t) => (
            <HomeActionCard
              key={t.slug}
              to="/pievienoties"
              state={{ slug: t.slug }}
              title={t.name}
              subtitle={t.slug}
              Icon={IconCalendar}
              accent="muted"
            />
          ))}
        </div>
      ) : (
        <p className="px-1 text-sm text-(--color-muted)">Šobrīd nekas nenotiek.</p>
      )}
    </div>
  );
}