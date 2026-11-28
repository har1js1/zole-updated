import { Hono } from 'hono';
import { cors } from 'hono/cors';
import { getCookie, setCookie } from 'hono/cookie';
import { streamSSE } from 'hono/streaming';
import { createHandSchema, createTournamentSchema, joinTournamentSchema } from '@zole/shared';
import { publish, subscribe } from './sse';
import type { Store } from './store';

const COOKIE = 'zole_session';

export function createApp(store: Store, opts: { webOrigin: string; adminPassword?: string }) {
  const app = new Hono();

  app.use(
    '*',
    cors({
      origin: opts.webOrigin,
      credentials: true,
    }),
  );

  app.use('/api/*', async (c, next) => {
    c.header('X-Content-Type-Options', 'nosniff');
    await next();
  });

  app.get('/api/v1/health', (c) => c.json({ ok: true }));

  app.get('/api/v1/tournaments', (c) => c.json(store.listActive()));

  app.get('/api/v1/statistics/players', (c) => c.json({ players: store.listPlayerStatistics() }));

  app.post('/api/v1/tournaments', async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = createTournamentSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'invalid_body', details: parsed.error.flatten() }, 400);
    try {
      const created = store.createTournament(parsed.data);
      return c.json(created, 201);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'error';
      return c.json({ error: msg }, 400);
    }
  });

  app.post('/api/v1/join', async (c) => {
    const body = await c.req.json().catch(() => null);
    const parsed = joinTournamentSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'invalid_body' }, 400);

    const session = store.join(parsed.data.slug, parsed.data.code);
    if (!session) return c.json({ error: 'invalid_credentials' }, 403);

    setCookie(c, COOKIE, session.sessionId, {
      httpOnly: true,
      sameSite: 'Lax',
      path: '/',
      maxAge: 7 * 24 * 60 * 60,
    });

    return c.json({ slug: parsed.data.slug, role: session.role });
  });

  app.post('/api/v1/admin/session', async (c) => {
    const body = (await c.req.json().catch(() => ({}))) as { password?: string };
    const id = store.createAdminSession(body.password ?? '', opts.adminPassword);
    if (!id) return c.json({ error: 'forbidden' }, 403);
    setCookie(c, COOKIE, id, { httpOnly: true, sameSite: 'Lax', path: '/', maxAge: 24 * 60 * 60 });
    return c.json({ ok: true });
  });

  app.get('/api/v1/tournaments/:slug', (c) => {
    const slug = c.req.param('slug');
    const row = store.getBySlug(slug);
    const view = store.tournamentView(slug);
    if (!view || !row) return c.json({ error: 'not_found' }, 404);

    const sessionId = getCookie(c, COOKIE);
    const session = sessionId ? store.getSession(sessionId) : null;
    const viewerRole =
      session?.tournamentId === row.id && (session.role === 'host' || session.role === 'player')
        ? session.role
        : undefined;

    return c.json(viewerRole ? { ...view, viewerRole } : view);
  });

  app.post('/api/v1/tournaments/:slug/next-round', async (c) => {
    const sessionId = getCookie(c, COOKIE);
    if (!sessionId) return c.json({ error: 'unauthorized' }, 401);
    const session = store.getSession(sessionId);
    if (!session?.tournamentId || session.role !== 'host') return c.json({ error: 'forbidden' }, 403);

    const row = store.getBySlug(c.req.param('slug'));
    if (!row || row.id !== session.tournamentId) return c.json({ error: 'forbidden' }, 403);

    try {
      const result = store.advanceRound(row.id);
      return c.json({ ok: true, ...result });
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'error';
      return c.json({ error: msg }, msg === 'not_found' ? 404 : 400);
    }
  });

  app.get('/api/v1/tournaments/:slug/leaderboard', (c) => {
    const row = store.getBySlug(c.req.param('slug'));
    if (!row) return c.json({ error: 'not_found' }, 404);
    return c.json(store.leaderboard(row.id));
  });

  app.post('/api/v1/tournaments/:slug/hands', async (c) => {
    const sessionId = getCookie(c, COOKIE);
    if (!sessionId) return c.json({ error: 'unauthorized' }, 401);
    const session = store.getSession(sessionId);
    if (!session?.tournamentId) return c.json({ error: 'unauthorized' }, 401);

    const row = store.getBySlug(c.req.param('slug'));
    if (!row || row.id !== session.tournamentId) return c.json({ error: 'forbidden' }, 403);

    const body = await c.req.json().catch(() => null);
    const parsed = createHandSchema.safeParse(body);
    if (!parsed.success) return c.json({ error: 'invalid_body' }, 400);

    try {
      const payload = store.addHand(row.id, parsed.data);
      return c.json({ ok: true, hand: payload }, 201);
    } catch (e) {
      const msg = e instanceof Error ? e.message : 'error';
      const status = msg === 'not_found' ? 404 : 400;
      return c.json({ error: msg }, status);
    }
  });

  app.get('/api/v1/tournaments/:slug/stream', async (c) => {
    const row = store.getBySlug(c.req.param('slug'));
    if (!row) return c.json({ error: 'not_found' }, 404);

    const sessionId = getCookie(c, COOKIE);
    if (!sessionId) return c.json({ error: 'unauthorized' }, 401);
    const session = store.getSession(sessionId);
    if (!session?.tournamentId || session.tournamentId !== row.id) {
      return c.json({ error: 'forbidden' }, 403);
    }

    return streamSSE(c, async (stream) => {
      const write = (chunk: string) => {
        stream.writeSSE({ data: chunk.replace(/^data: /, '').replace(/\n\n$/, '') }).catch(() => undefined);
      };
      const unsub = subscribe(row.id, {
        write: (chunk) => {
          const data = chunk.replace(/^data: /, '').replace(/\n\n$/, '');
          stream.writeSSE({ data }).catch(() => undefined);
        },
        close: () => stream.close(),
      });
      const snapshot = store.tournamentView(row.slug);
      await stream.writeSSE({ data: JSON.stringify({ type: 'snapshot', snapshot }) });
      const ping = setInterval(() => stream.writeSSE({ data: JSON.stringify({ type: 'ping' }) }), 25000);
      stream.onAbort(() => {
        clearInterval(ping);
        unsub();
      });
    });
  });

  return app;
}