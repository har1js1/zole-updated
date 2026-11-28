import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button, Card, Input, Label, Shell } from '../components/Ui';

const base = import.meta.env.VITE_API_URL ?? '';

export function AdminPage() {
  const [password, setPassword] = useState('');
  const [ok, setOk] = useState(false);
  const [error, setError] = useState('');

  const login = async () => {
    setError('');
    try {
      const res = await fetch(`${base}/api/v1/admin/session`, {
        method: 'POST',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ password }),
      });
      if (res.ok) setOk(true);
      else if (res.status === 403) {
        setError('Nepareiza parole vai admin nav ieslēgts serverī (pārbaudi API logu: admin login on).');
      } else {
        setError(`Serveris atbildēja ar kļūdu (${res.status}).`);
      }
    } catch {
      setError(
        base
          ? 'Nav savienojuma ar API. Vai VITE_API_URL ir pareizs un API darbojas?'
          : 'Nav savienojuma ar API. Vai darbojas pnpm dev un ports 3001?',
      );
    }
  };

  return (
    <Shell>
      <h1 className="mb-4 text-2xl text-(--color-gold)">Admin</h1>
      {ok ? (
        <Card>
          <p>Pieslēgts. Aktīvo turnīru saraksts — sākumlapā.</p>
          <Link to="/">Atvērt sākumu</Link>
        </Card>
      ) : (
        <Card>
          <Label>Admin parole</Label>
          <Input type="password" value={password} onChange={(e) => setPassword(e.target.value)} autoComplete="off" />
          <Button variant="primary" onClick={login}>
            Ieiet
          </Button>
          {error ? <p className="text-(--color-negative)">{error}</p> : null}
        </Card>
      )}
      <Link to="/" className="text-sm text-(--color-muted)">
        ← Sākums
      </Link>
    </Shell>
  );
}