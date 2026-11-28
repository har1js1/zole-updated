const STORAGE_KEY = 'zole-remembered-join';

export type RememberedJoin = {
  slug: string;
  code: string;
};

/** Device-local join credentials for one-tap return visits (session stays in httpOnly cookie). */
export function saveRememberedJoin(data: RememberedJoin) {
  try {
    localStorage.setItem(
      STORAGE_KEY,
      JSON.stringify({ slug: data.slug.trim(), code: data.code }),
    );
  } catch {
    /* private mode / quota */
  }
}

export function getRememberedJoin(): RememberedJoin | null {
  try {
    const raw = localStorage.getItem(STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as RememberedJoin;
    if (!parsed.slug?.trim() || !parsed.code) return null;
    return { slug: parsed.slug.trim(), code: parsed.code };
  } catch {
    return null;
  }
}

export function clearRememberedJoin() {
  try {
    localStorage.removeItem(STORAGE_KEY);
  } catch {
    /* ignore */
  }
}