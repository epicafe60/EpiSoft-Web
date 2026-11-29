import { describe, expect, it } from 'vitest';
import { filterChoices } from './text';

const shelves = [
  { group: 'Épicerie salée', name: 'Pâtes' },
  { group: 'Épicerie salée', name: 'Épices et herbes' },
  { group: 'Épicerie sucrée', name: 'Pain d’épices' },
  { group: 'Boissons', name: 'Jus de fruits' },
];
const names = (q: string) => filterChoices(shelves, q).map((s) => s.name);

describe('filterChoices (SIG-0004)', () => {
  it('finds a shelf by the first letters of its words, accents ignored', () => {
    expect(names('epi')).toEqual(['Épices et herbes', 'Pain d’épices']);
    expect(names('ÉPI')).toEqual(['Épices et herbes', 'Pain d’épices']);
    expect(names('ju fr')).toEqual(['Jus de fruits']);
  });
  it('searches the universe only when no shelf name matches', () => {
    expect(names('boiss')).toEqual(['Jus de fruits']);
    expect(names('salee')).toEqual(['Pâtes', 'Épices et herbes']);
  });
  it('gives everything for an empty search and nothing for an unknown one', () => {
    expect(names('  ')).toHaveLength(4);
    expect(names('xyz')).toEqual([]);
  });
});
