import './bootstrap-env';
import { serve } from '@hono/node-server';
import { createApp } from './app';
import { Store } from './store';
import { openDatabase } from './db';

const port = Number(process.env.PORT) || 3001;
const dbPath = process.env.DATABASE_PATH || './data/zole.db';
const webOrigin = process.env.WEB_ORIGIN || 'http://localhost:5173';

const db = openDatabase(dbPath);
const store = new Store(db);
const app = createApp(store, { webOrigin, adminPassword: process.env.ADMIN_PASSWORD });

serve(
  {
    fetch: app.fetch,
    port,
  },
  () => {
    const admin = process.env.ADMIN_PASSWORD ? 'on' : 'off (set ADMIN_PASSWORD in repo .env)';
    console.log(`API http://localhost:${port} · web origin ${webOrigin} · admin login ${admin}`);
  },
);

export { app, store, db };