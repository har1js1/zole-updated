import { useQuery } from '@tanstack/react-query';
import { Link } from 'react-router-dom';
import { homeAccentBar, homeBlockShell } from '../components/homeBlock';
import { IconStatistika } from '../components/NavIcons';
import { fetchPlayerStatistics } from '../lib/api';

export function StatistikaPage() {
  const stats = useQuery({
    queryKey: ['player-statistics'],
    queryFn: async () => (await fetchPlayerStatistics()).players,
    refetchInterval: 12_000,
  });

  const rows = stats.data ?? [];

  return (
    <>
      <h1 className="mb-5 text-2xl font-semibold text-(--color-gold) md:text-3xl">Statistika</h1>

      <div className={`flex items-stretch ${homeBlockShell}`}>
        <div className={`w-1 shrink-0 ${homeAccentBar.muted}`} aria-hidden />
        <div className="min-w-0 flex-1 p-5 md:p-6">
          <div className="mb-4 flex items-center gap-3">
            <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-lg bg-[#0b1f25] text-(--color-muted)">
              <IconStatistika className="h-5 w-5" aria-hidden />
            </div>
            <p className="text-sm text-(--color-muted)">Spēlētāji aktīvajos turnīros — LP un mazie punkti.</p>
          </div>

          {stats.isLoading ? (
            <p className="text-(--color-muted)">Ielādē…</p>
          ) : stats.error ? (
            <p className="text-(--color-negative)">Nevarēja ielādēt statistiku.</p>
          ) : rows.length === 0 ? (
            <p className="text-(--color-muted)">Nav spēlētāju aktīvos turnīros.</p>
          ) : (
            <ul className="space-y-2" aria-live="polite">
              {rows.map((r) => (
                <li
                  key={`${r.tournamentSlug}-${r.name}`}
                  className="rounded-xl border border-[#21424a] bg-[#0b1f25]/80 px-3 py-3"
                >
                  <div className="flex items-center gap-3 text-lg">
                    <span className="w-8 shrink-0 font-bold tabular-nums text-(--color-gold)">{r.place}.</span>
                    <span className="min-w-0 flex-1">
                      <span className="block truncate font-medium">{r.name}</span>
                      <Link
                        to="/pievienoties"
                        state={{ slug: r.tournamentSlug }}
                        className="mt-0.5 block truncate text-sm text-(--color-muted) hover:text-(--color-gold)"
                      >
                        {r.tournamentName}
                        <span className="font-mono"> · {r.tournamentSlug}</span>
                        <span className="text-(--color-muted)"> · {r.round}. kārta</span>
                      </Link>
                    </span>
                    <span className="shrink-0 font-bold tabular-nums text-(--color-gold)">{r.lp}</span>
                    <span
                      className={`w-12 shrink-0 text-right text-sm tabular-nums ${r.sm < 0 ? 'text-(--color-negative)' : 'text-(--color-muted)'}`}
                    >
                      {r.sm > 0 ? '+' : ''}
                      {r.sm}
                    </span>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </div>
    </>
  );
}