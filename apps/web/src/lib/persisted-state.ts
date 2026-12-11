import { useCallback, useState } from 'react';

/**
 * A state kept in the session of the browser (SIG-0018): the filters of a list survive a visit to a
 * sheet and the way back. Storage can be missing or refused (private window): the state then lives
 * in memory only.
 */
export function usePersistedState<T>(key: string, initial: T): [T, (v: T) => void] {
  const [value, setValue] = useState<T>(() => {
    try {
      const raw = sessionStorage.getItem(`episoft:${key}`);
      return raw === null ? initial : (JSON.parse(raw) as T);
    } catch {
      return initial;
    }
  });
  const set = useCallback(
    (v: T) => {
      setValue(v);
      try {
        sessionStorage.setItem(`episoft:${key}`, JSON.stringify(v));
      } catch {
        // Nothing to keep the value in: it stays in memory.
      }
    },
    [key],
  );
  return [value, set];
}
