import { serve } from '@hono/node-server';
import { openDatabase } from './db';
import { createApp } from './app';
import { Store } from './store';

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
    console.log(`API http://localhost:${port} (CORS: configure reverse proxy; web origin ${webOrigin})`);
  },
);

export { app, store, db };