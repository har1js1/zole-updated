import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Button, Card, Input, Label, Shell, Textarea, Title } from '../components/Ui';
import { createTournament, joinTournament, listTournaments } from '../lib/api';

export function HomePage() {
  const navigate = useNavigate();
  const qc = useQueryClient();
  const [joinSlug, setJoinSlug] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [showCreate, setShowCreate] = useState(false);

  const tournaments = useQuery({ queryKey: ['tournaments'], queryFn: listTournaments, refetchInterval: 8000 });

  const joinMut = useMutation({
    mutationFn: () => joinTournament(joinSlug.trim(), joinCode),
    onSuccess: (d) => navigate(`/t/${d.slug}`),
  });

  const createMut = useMutation({
    mutationFn: async (input: { name: string; players: string[]; joinCode: string; hostCode: string }) => {
      const { slug } = await createTournament(input);
      await joinTournament(slug, input.hostCode);
      return { slug };
    },
    onSuccess: (d) => {
      qc.invalidateQueries({ queryKey: ['tournaments'] });
      navigate(`/t/${d.slug}`);
    },
  });

  return (
    <Shell>
      <Title>Zole</Title>
      <p className="mb-6 text-center text-(--color-muted)">Turnīru punkti reāllaikā — vienkārši un skaidri.</p>

      <Card>
        <Label>Pievienoties turnīram</Label>
        <Input placeholder="Turnīra kods (slug)" value={joinSlug} onChange={(e) => setJoinSlug(e.target.value)} autoComplete="off" />
        <Input
          type="password"
          placeholder="Parole"
          value={joinCode}
          onChange={(e) => setJoinCode(e.target.value)}
          autoComplete="off"
        />
        <Button
          variant="primary"
          disabled={!joinSlug.trim() || !joinCode || joinMut.isPending}
          onClick={() => joinMut.mutate()}
        >
          Pievienoties
        </Button>
        {joinMut.error ? <p className="text-sm text-(--color-negative)">Neizdevās: {joinMut.error.message}</p> : null}
      </Card>

      <Card>
        <Label>Aktīvie turnīri</Label>
        {tournaments.data?.length ? (
          tournaments.data.map((t) => (
            <Button key={t.slug} onClick={() => setJoinSlug(t.slug)}>
              {t.name} <span className="float-right text-sm text-(--color-muted)">{t.slug}</span>
            </Button>
          ))
        ) : (
          <p className="text-(--color-muted)">Nav aktīvu turnīru.</p>
        )}
      </Card>

      <Button onClick={() => setShowCreate((v) => !v)}>{showCreate ? 'Aizvērt izveidi' : 'Izveidot turnīru (rīkotājs)'}</Button>

      {showCreate ? <CreateForm pending={createMut.isPending} error={createMut.error} onSubmit={(b) => createMut.mutate(b)} /> : null}

      <Link to="/admin" className="mt-4 block text-center text-sm text-(--color-muted)">
        Admin
      </Link>
    </Shell>
  );
}

function CreateForm({
  onSubmit,
  pending,
  error,
}: {
  onSubmit: (b: { name: string; players: string[]; joinCode: string; hostCode: string }) => void;
  pending: boolean;
  error: Error | null;
}) {
  const [name, setName] = useState('Zoles turnīrs');
  const [players, setPlayers] = useState('');
  const [joinCode, setJoinCode] = useState('');
  const [hostCode, setHostCode] = useState('');

  const submit = () => {
    const list = [...new Set(players.split(/[\n,;]+/).map((s) => s.trim()).filter(Boolean))];
    onSubmit({ name: name.trim() || 'Zoles turnīrs', players: list, joinCode, hostCode });
  };

  return (
    <Card>
      <Label>Nosaukums</Label>
      <Input value={name} onChange={(e) => setName(e.target.value)} />
      <Label>Spēlētāji (viens rindā vai atsevišķi)</Label>
      <Textarea placeholder="Jānis, Pēteris, …" value={players} onChange={(e) => setPlayers(e.target.value)} />
      <Label>Spēlētāju parole</Label>
      <Input type="password" value={joinCode} onChange={(e) => setJoinCode(e.target.value)} />
      <Label>Rīkotāja parole (atšķirīga!)</Label>
      <Input type="password" value={hostCode} onChange={(e) => setHostCode(e.target.value)} />
      <Button variant="primary" disabled={pending} onClick={submit}>
        Izveidot
      </Button>
      {error ? <p className="text-sm text-(--color-negative)">{error.message}</p> : null}
    </Card>
  );
}