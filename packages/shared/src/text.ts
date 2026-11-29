/** R-MBR-06: accent- and case-insensitive form used for search and comparisons. */
export function normalizeSearch(s: string): string {
  return s.normalize('NFD').replace(/\p{M}/gu, '').toLowerCase().replace(/\s+/g, ' ').trim();
}

/** Trims and collapses inner whitespace; empty strings become null. */
export function cleanText(s: string | null | undefined): string | null {
  if (s == null) return null;
  const v = s.replace(/\s+/g, ' ').trim();
  return v === '' ? null : v;
}

const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function isValidEmail(s: string): boolean {
  return EMAIL_RE.test(s);
}

export interface GroupedChoice {
  name: string;
  group: string;
}

const startsWords = (text: string, query: string) => {
  const words = normalizeSearch(text).split(/[^a-z0-9]+/);
  return query.split(/[^a-z0-9]+/).every((q) => words.some((w) => w.startsWith(q)));
};

/**
 * SIG-0004: the choices of a long list (the shelves) found by their first letters, accents ignored.
 * The names that match come alone; the group (the universe) is only searched when no name does.
 */
export function filterChoices<T extends GroupedChoice>(choices: readonly T[], query: string): T[] {
  const q = normalizeSearch(query);
  if (!q) return [...choices];
  const byName = choices.filter((c) => startsWords(c.name, q));
  return byName.length ? byName : choices.filter((c) => startsWords(`${c.group} ${c.name}`, q));
}
