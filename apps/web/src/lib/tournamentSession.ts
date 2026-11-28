import { fetchTournament, joinTournament } from './api';
import { clearRememberedJoin, getRememberedJoin } from './rememberJoin';

/** Refresh httpOnly session via stored join code when the cookie expired. */
export async function ensureTournamentSession(slug: string): Promise<boolean> {
  try {
    const view = await fetchTournament(slug);
    if (view.viewerRole) return true;
  } catch {
    return false;
  }

  const remembered = getRememberedJoin();
  if (!remembered || remembered.slug !== slug) return false;

  try {
    await joinTournament(remembered.slug, remembered.code);
    return true;
  } catch {
    clearRememberedJoin();
    return false;
  }
}