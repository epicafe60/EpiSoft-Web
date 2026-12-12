import { readFileSync } from 'node:fs';
import { describe, expect, it } from 'vitest';
import { helpLinks, routeMatches } from '@episoft/shared';
import { router } from '@/router';
import { ALL_ARTICLES, HELP_IMAGE_NAMES } from '.';

// The guards of the help: an article that points nowhere, or a screen nobody explains, fails here.

const routes = Object.keys(router.routesByPath);
const slugs = new Set(ALL_ARTICLES.map((a) => a.slug));

/**
 * Screens whose article is not written yet (waves 2 and 3 of the plan). Each line is a prefix:
 * the list shrinks as the articles come, it never grows (a new screen needs its article).
 */
const NOT_DOCUMENTED_YET = [
  '/connexion',
  '/mot-de-passe',
  '/mentions-legales',
  '/confidentialite',
  '/aide',
  '/signalements',
  '/mon-foyer',
  '/boutique',
  '/membres',
  '/foyers',
  '/catalogue',
  '/appros',
  '/precommandes',
  '/compta',
  '/stats',
  '/imports',
  '/surveillance',
  '/admin',
];

describe('the articles of the help', () => {
  it('have a unique address', () => {
    expect(slugs.size).toBe(ALL_ARTICLES.length);
  });

  it('only point to screens that exist, to articles that exist and to pictures that exist', () => {
    for (const a of ALL_ARTICLES) {
      const links = helpLinks(a.body);
      for (const path of links.screens)
        expect(
          routes.some((r) => routeMatches(r, path)),
          `${a.slug} : l’écran ${path} n’existe pas`,
        ).toBe(true);
      for (const slug of [...links.articles, ...a.related])
        expect(slugs.has(slug), `${a.slug} : l’article ${slug} n’existe pas`).toBe(true);
      for (const img of links.images)
        expect(HELP_IMAGE_NAMES.includes(img), `${a.slug} : l’image ${img} manque`).toBe(true);
    }
  });

  it('name routes that exist', () => {
    for (const a of ALL_ARTICLES)
      for (const pattern of a.routes)
        expect(routes.includes(pattern), `${a.slug} : la route ${pattern} n’existe pas`).toBe(true);
  });

  it('cover every screen, except the ones still listed as not documented', () => {
    const covered = new Set(ALL_ARTICLES.flatMap((a) => a.routes));
    const missing = routes.filter(
      (r) =>
        r !== '/' &&
        r !== '/$' &&
        r !== '/caisse/tickets' && // old address, redirects to « Opérations du jour »
        !covered.has(r) &&
        !NOT_DOCUMENTED_YET.some((p) => r.startsWith(p)),
    );
    expect(missing, 'écrans sans article d’aide').toEqual([]);
  });

  it('only cite rules of the specification', () => {
    const spec = readFileSync(
      new URL('../../../../docs/specifications.md', import.meta.url),
      'utf8',
    );
    for (const a of ALL_ARTICLES)
      for (const rule of a.rules)
        expect(spec.includes(rule), `${a.slug} : la règle ${rule} n’existe pas`).toBe(true);
  });
});
