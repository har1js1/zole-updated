import { useMutation, useQueryClient } from '@tanstack/react-query';
import { Link, useNavigate } from 'react-router-dom';
import { createTournament, joinTournament, type CreateTournamentBody } from '../lib/api';
import { saveRememberedJoin } from '../lib/rememberJoin';
import { CreateTournamentForm } from './CreateTournamentForm';

export function CreateTournamentPage() {
  const navigate = useNavigate();
  const qc = useQueryClient();

  const createMut = useMutation({
    mutationFn: async (input: CreateTournamentBody) => {
      const { slug } = await createTournament(input);
      await joinTournament(slug, input.hostCode);
      saveRememberedJoin({ slug, code: input.hostCode });
      return { slug };
    },
    onSuccess: (d) => {
      qc.invalidateQueries({ queryKey: ['tournaments'] });
      navigate(`/t/${d.slug}`);
    },
  });

  return (
    <>
      <Link to="/" className="mb-5 inline-block text-sm text-(--color-muted) hover:text-(--color-fg)">
        ← Atpakaļ
      </Link>
      <h1 className="mb-4 text-2xl font-semibold text-(--color-gold) md:text-3xl">Izveidot turnīru</h1>
      <CreateTournamentForm pending={createMut.isPending} error={createMut.error} onSubmit={(b) => createMut.mutate(b)} />
    </>
  );
}