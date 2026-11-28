import { useMutation, useQuery } from '@tanstack/react-query';
import { useEffect, useRef, useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { FormField } from '../components/FormField';
import { homeAccentBar, homeBlockShell } from '../components/homeBlock';
import { IconPievienoties } from '../components/NavIcons';
import { Button, Input } from '../components/Ui';
import { joinTournament, listTournaments } from '../lib/api';
import { clearRememberedJoin, getRememberedJoin, saveRememberedJoin } from '../lib/rememberJoin';
import { ensureTournamentSession } from '../lib/tournamentSession';

export function JoinTournamentPage() {
  const navigate = useNavigate();
  const location = useLocation();
  const presetSlug = (location.state as { slug?: string } | null)?.slug ?? '';
  const [joinSlug, setJoinSlug] = useState(presetSlug);
  const [joinCode, setJoinCode] = useState('');
  const passwordRef = useRef<HTMLInputElement>(null);

  const focusPassword = () => {
    requestAnimationFrame(() => passwordRef.current?.focus());
  };

  const pickTournament = (slug: string) => {
    setJoinSlug(slug);
    focusPassword();
  };

  useEffect(() => {
    const remembered = getRememberedJoin();
    const slug = presetSlug || remembered?.slug || '';
    if (!slug) return;
    setJoinSlug(slug);
    if (remembered && (!presetSlug || presetSlug === remembered.slug)) {
      setJoinCode(remembered.code);
    }
    if (!remembered?.code || presetSlug) focusPassword();
  }, [presetSlug]);

  useEffect(() => {
    const remembered = getRememberedJoin();
    if (!remembered) return;
    const target = (presetSlug || remembered.slug).trim();
    if (target !== remembered.slug) return;
    let cancelled = false;
    void ensureTournamentSession(remembered.slug).then((ok) => {
      if (!cancelled && ok) navigate(`/t/${remembered.slug}`, { replace: true });
    });
    return () => {
      cancelled = true;
    };
  }, [navigate, presetSlug]);

  const tournaments = useQuery({ queryKey: ['tournaments'], queryFn: listTournaments, refetchInterval: 8000 });

  const joinMut = useMutation({
    mutationFn: () => joinTournament(joinSlug.trim(), joinCode),
    onSuccess: (d) => {
      saveRememberedJoin({ slug: d.slug, code: joinCode });
      navigate(`/t/${d.slug}`);
    },
    onError: () => {
      if (getRememberedJoin()?.slug === joinSlug.trim()) clearRememberedJoin();
    },
  });

  const quickList = tournaments.data ?? [];
  const canJoin = Boolean(joinSlug.trim() && joinCode) && !joinMut.isPending;

  const submitJoin = (e: { preventDefault: () => void }) => {
    e.preventDefault();
    if (!canJoin) return;
    joinMut.mutate();
  };

  return (
    <>
      <Link to="/" className="mb-5 inline-block text-sm text-(--color-muted) hover:text-(--color-fg)">
        ← Atpakaļ
      </Link>
      <h1 className="mb-5 text-2xl font-semibold text-[#5bb690] md:text-3xl">Pievienoties</h1>

      <div className={`flex items-stretch ${homeBlockShell}`}>
        <div className={`w-1 shrink-0 ${homeAccentBar.green}`} aria-hidden />
        <div className="min-w-0 flex-1 p-5 md:p-6">
          <form onSubmit={submitJoin}>
          <FormField label="Kods" hint="Parasti uzrakstīts uz galda vai pasaka rīkotājs.">
            <Input
              className="!mb-0 font-mono"
              value={joinSlug}
              onChange={(e) => setJoinSlug(e.target.value)}
              placeholder="turnīra kods"
              autoComplete="off"
              spellCheck={false}
              enterKeyHint="next"
            />
          </FormField>

          <FormField label="Parole" controlRef={passwordRef}>
            <Input
              className="!mb-0"
              type="password"
              value={joinCode}
              onChange={(e) => setJoinCode(e.target.value)}
              autoComplete="current-password"
              enterKeyHint="go"
            />
          </FormField>

          <Button
            type="submit"
            variant="primary"
            disabled={!canJoin}
            className="!mb-0 mt-6 flex w-full items-center justify-center gap-2 text-center text-base"
          >
            <IconPievienoties className="h-5 w-5 shrink-0" aria-hidden />
            {joinMut.isPending ? 'Mirkli…' : 'Ieiet'}
          </Button>

          {joinMut.error ? (
            <p className="mt-3 text-sm leading-relaxed text-(--color-negative)">
              Parole vai kods neatbilst. Pārbaudi un mēģini vēlreiz.
            </p>
          ) : null}
          </form>
        </div>
      </div>

      {quickList.length > 0 ? (
        <>
          <div className="my-4 border-t border-[#21424a]/90" role="separator" aria-hidden />
          <div className={`flex items-stretch ${homeBlockShell}`}>
            <div className={`w-1 shrink-0 ${homeAccentBar.muted}`} aria-hidden />
            <div className="min-w-0 flex-1 p-5 md:p-6">
              <p className="text-sm font-medium text-(--color-fg)">Ātri izvēlēties</p>
              <p className="mb-4 mt-1 text-sm text-(--color-muted)">Pieskaries — kods ieliks pats.</p>
              <ul className="divide-y divide-[#21424a]/80 rounded-xl border border-[#21424a]/60">
                {quickList.map((t) => (
                  <li key={t.slug}>
                    <button
                      type="button"
                      onClick={() => pickTournament(t.slug)}
                      className="flex w-full cursor-pointer items-center gap-3 px-4 py-3 text-left transition hover:bg-[#0b1f25]/50 focus-visible:bg-[#0b1f25]/50 focus-visible:outline-none"
                    >
                      <span className="min-w-0 flex-1 truncate font-medium text-(--color-fg)">{t.name}</span>
                      <span className="shrink-0 font-mono text-sm text-(--color-muted)">{t.slug}</span>
                    </button>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </>
      ) : null}
    </>
  );
}