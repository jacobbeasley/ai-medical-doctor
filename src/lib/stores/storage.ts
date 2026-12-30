/**
 * Origin-safe namespaced storage helpers for GitHub Pages (username.github.io/repo/).
 * Every key is strictly prefixed with `triagekit_v1_` so TriageKit never collides
 * with other repositories hosted under the same GitHub Pages domain.
 */

export const STORAGE_PREFIX = 'triagekit_v1_';

export const STORAGE_KEYS = {
  consent: `${STORAGE_PREFIX}consent`,
  theme: `${STORAGE_PREFIX}theme`,
  settings: `${STORAGE_PREFIX}settings`,
  sessionKeys: `${STORAGE_PREFIX}session_keys`,
  profile: `${STORAGE_PREFIX}profile`,
  sessions: `${STORAGE_PREFIX}sessions`
} as const;

export function safeReadJSON<T>(
  storage: Storage | undefined,
  key: string,
  fallback: T
): T {
  if (!storage) return fallback;
  try {
    const raw = storage.getItem(key);
    if (!raw) return fallback;
    return JSON.parse(raw) as T;
  } catch {
    return fallback;
  }
}

export function safeWriteJSON(
  storage: Storage | undefined,
  key: string,
  value: unknown
): boolean {
  if (!storage) return false;
  try {
    storage.setItem(key, JSON.stringify(value));
    return true;
  } catch {
    return false;
  }
}

export function getLocalStorage(): Storage | undefined {
  return typeof window !== 'undefined' ? window.localStorage : undefined;
}

export function getSessionStorage(): Storage | undefined {
  return typeof window !== 'undefined' ? window.sessionStorage : undefined;
}

/**
 * Selectively wipes ONLY TriageKit keys (`triagekit_v1_*`), preserving any other
 * GitHub Pages apps hosted on the same origin.
 */
export function wipeTriageKitStorage(): { removedLocal: number; removedSession: number } {
  let removedLocal = 0;
  let removedSession = 0;

  const ls = getLocalStorage();
  if (ls) {
    const keysToRemove: string[] = [];
    for (let i = 0; i < ls.length; i++) {
      const k = ls.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      ls.removeItem(k);
      removedLocal++;
    }
  }

  const ss = getSessionStorage();
  if (ss) {
    const keysToRemove: string[] = [];
    for (let i = 0; i < ss.length; i++) {
      const k = ss.key(i);
      if (k && k.startsWith(STORAGE_PREFIX)) {
        keysToRemove.push(k);
      }
    }
    for (const k of keysToRemove) {
      ss.removeItem(k);
      removedSession++;
    }
  }

  return { removedLocal, removedSession };
}

export function createId(prefix = 'id'): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return `${prefix}_${crypto.randomUUID().slice(0, 12)}`;
  }
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 8)}`;
}
