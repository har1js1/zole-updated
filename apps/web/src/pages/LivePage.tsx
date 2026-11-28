import { useOutletContext } from 'react-router-dom';
import { Link, useParams } from 'react-router-dom';
import { Card } from '../components/Ui';
import type { TournamentView } from '../lib/api';

type Ctx = { tournament: TournamentView; slug: string };

export function LivePage() {
  const { slug = '' } = useParams();
  const { tournament } = useOutletContext<Ctx>();
  const rows = tournament.leaderboard.ranking;

  return (
  <div>
      <Card>
        <h2 className="mb-3 text-xl text-(--color-gold)">Kopvērtējums</h2>
        <p className="mb-4 text-sm text-(--color-muted)">{tournament.round}. kārta · atjauninās automātiski</p>
        {rows.length === 0 ? (
          <p className="text-(--color-muted)">Vēl nav punktu. Saglabā roku pie galda — tabula atjaunināsies šeit.</p>
        ) : (
          <ul className="space-y-2" aria-live="polite">
            {rows.map((r) => (
              <li
                key={r.name}
                className="flex items-center gap-3 rounded-xl border border-[#21424a] bg-[#0b1f25]/80 px-3 py-3 text-lg"
              >
                <span className="w-8 font-bold text-(--color-gold)">{r.place}.</span>
                <span className="flex-1 truncate">{r.name}</span>
                <span className="font-bold tabular-nums text-(--color-gold)">{r.lp}</span>
                <span className={`tabular-nums text-sm ${r.sm < 0 ? 'text-(--color-negative)' : 'text-(--color-muted)'}`}>
                  {r.sm > 0 ? '+' : ''}
                  {r.sm}
                </span>
              </li>
            ))}
          </ul>
        )}
      </Card>
      <Link to={`/t/${slug}`} className="text-sm text-(--color-muted)">
        ← Atpakaļ
      </Link>
    </div>
  );
}