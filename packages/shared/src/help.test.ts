import { describe, expect, it } from 'vitest';
import {
  articleForRoute,
  headingId,
  helpLinks,
  helpTree,
  neighbours,
  parseHelpArticle,
  reservedNote,
  rolesOfScreen,
  routeMatches,
  searchArticles,
  startArticles,
  tableOfContents,
  visibleArticles,
} from './help';

const raw = (head: string, body = 'Texte.') => `---\n${head}\n---\n${body}`;
const article = (slug: string, head: string, body?: string) =>
  parseHelpArticle(raw(head, body), `./x/${slug}.md`);

describe('parseHelpArticle', () => {
  it('reads the header and the body', () => {
    const a = parseHelpArticle(
      raw(
        [
          'title: Recevoir une commande',
          'module: appros   # le module',
          'roles: [APPROS, COMPTA]',
          'routes: [/appros/commandes/$id]',
          'rules: [R-CMD-05]',
          'related: [lot-et-dlc]',
          'start: true',
          'order: 30',
          'updated: 2026-12-12',
        ].join('\n'),
        '## Pas à pas\n\n1. Ouvrir.',
      ),
      './appros/recevoir-une-commande.md',
    );
    expect(a).toMatchObject({
      slug: 'recevoir-une-commande',
      title: 'Recevoir une commande',
      module: 'appros',
      roles: ['APPROS', 'COMPTA'],
      routes: ['/appros/commandes/$id'],
      rules: ['R-CMD-05'],
      related: ['lot-et-dlc'],
      start: true,
      order: 30,
      updated: '2026-12-12',
    });
    expect(a.body).toBe('## Pas à pas\n\n1. Ouvrir.');
  });
  it('reads a list wrapped on several lines by the formatter', () => {
    const a = article('x', 'title: T\nmodule: appros\nrelated:\n  [a-b, c-d,\n    e-f]');
    expect(a.related).toEqual(['a-b', 'c-d', 'e-f']);
  });

  it('accepts Windows line endings and defaults the optional fields', () => {
    const a = parseHelpArticle('---\r\ntitle: T\r\nmodule: caisse\r\n---\r\nCorps', './c/t.md');
    expect(a).toMatchObject({ roles: [], routes: [], start: false, order: 100, updated: null });
    expect(a.body).toBe('Corps');
  });
  it('refuses what is wrong, with the file in the message', () => {
    const bad =
      (head: string, path = './c/t.md') =>
      () =>
        parseHelpArticle(raw(head), path);
    expect(bad('module: caisse')).toThrow(/title/);
    expect(bad('title: T\nmodule: inconnu')).toThrow(/module/);
    expect(bad('title: T\nmodule: caisse\nroles: [PATRON]')).toThrow(/PATRON/);
    expect(bad('title: T\nmodule: caisse\nroles: CAISSE')).toThrow(/crochets/);
    expect(bad('title: T\nmodule: caisse\nautre: 1')).toThrow(/autre/);
    expect(bad('title: T\nmodule: caisse\nupdated: hier')).toThrow(/updated/);
    expect(bad('title: T\nmodule: caisse', './c/Mauvais Nom.md')).toThrow(/minuscules/);
    expect(() => parseHelpArticle('pas d’en-tête', './c/t.md')).toThrow(/en-tête/);
  });
});

describe('visibility and navigation', () => {
  const all = [
    article('encaisser', 'title: Encaisser\nmodule: caisse\nroles: [CAISSE]\nstart: true'),
    article('recevoir', 'title: Recevoir\nmodule: appros\nroles: [APPROS]'),
    article('exporter', 'title: Exporter\nmodule: general'),
  ];
  it('shows an article to the roles it names, to everybody when it names none, all to the admin', () => {
    expect(visibleArticles(all, ['CAISSE']).map((a) => a.slug)).toEqual(['encaisser', 'exporter']);
    expect(visibleArticles(all, []).map((a) => a.slug)).toEqual(['exporter']);
    expect(visibleArticles(all, ['ADMIN'])).toHaveLength(3);
  });
  it('groups by module in the fixed order and leaves empty groups out', () => {
    expect(helpTree(all).map((g) => g.key)).toEqual(['caisse', 'appros', 'general']);
  });
  it('lists the start articles and the neighbours of an article', () => {
    expect(startArticles(all).map((a) => a.slug)).toEqual(['encaisser']);
    const two = [
      article('a', 'title: A\nmodule: caisse\norder: 1'),
      article('b', 'title: B\nmodule: caisse\norder: 2'),
      article('c', 'title: C\nmodule: caisse\norder: 3'),
    ];
    const n = neighbours(two, 'b');
    expect([n.previous?.slug, n.next?.slug]).toEqual(['a', 'c']);
    expect(neighbours(two, 'a').previous).toBeNull();
  });
});

describe('routes', () => {
  it('matches a pattern with parameters, ignoring the trailing slash and the query', () => {
    expect(routeMatches('/appros/commandes/$id', '/appros/commandes/0192-ab/')).toBe(true);
    expect(routeMatches('/appros/commandes/$id', '/appros/commandes')).toBe(false);
    expect(routeMatches('/caisse', '/caisse?x=1')).toBe(true);
  });
  it('picks the exact route before a prefix, and the most specific pattern', () => {
    const list = [
      article('commandes', 'title: Commandes\nmodule: appros\nroutes: [/appros/commandes]'),
      article('recevoir', 'title: Recevoir\nmodule: appros\nroutes: [/appros/commandes/$id]'),
      article('appros', 'title: Appros\nmodule: appros\nroutes: [/appros]'),
    ];
    expect(articleForRoute(list, '/appros/commandes/42')?.slug).toBe('recevoir');
    expect(articleForRoute(list, '/appros/commandes')?.slug).toBe('commandes');
    expect(articleForRoute(list, '/appros/stock')?.slug).toBe('appros');
    expect(articleForRoute(list, '/membres')).toBeNull();
  });
  it('tells which roles open a screen, like the guards of the router', () => {
    expect(rolesOfScreen('/catalogue')).toEqual(['PRODUITS', 'APPROS']);
    expect(rolesOfScreen('/catalogue/etiquettes')).toEqual(['PRODUITS']);
    expect(rolesOfScreen('/mon-foyer')).toEqual([]);
    expect(reservedNote('/appros/stock')).toBe('réservé : Approvisionnements');
  });
});

describe('links, headings and search', () => {
  it('lists the screens, articles and pictures an article points to', () => {
    const body =
      'Voir [Produits](app:/catalogue) et [la réception](aide:recevoir#pas-a-pas).\n![Vente](img:caisse/vente)';
    expect(helpLinks(body)).toEqual({
      screens: ['/catalogue'],
      articles: ['recevoir'],
      images: ['caisse/vente'],
    });
  });
  it('builds anchors without accents and lists the headings outside code blocks', () => {
    expect(headingId('À savoir : les règles')).toBe('a-savoir-les-regles');
    const body = '# Titre\n## Pas à pas\n### Détail\n```\n## pas un titre\n```\n## À savoir';
    expect(tableOfContents(body)).toEqual([
      { level: 2, text: 'Pas à pas', id: 'pas-a-pas' },
      { level: 3, text: 'Détail', id: 'detail' },
      { level: 2, text: 'À savoir', id: 'a-savoir' },
    ]);
  });
  it('finds articles without accents or case, title first, with an excerpt', () => {
    const list = [
      article('lot', 'title: Lot et DLC\nmodule: appros', 'Le numéro de lot est obligatoire.'),
      article(
        'prix',
        'title: Prix\nmodule: catalogue',
        'La TVA est calculée. Le lot ne change rien.',
      ),
    ];
    const hits = searchArticles(list, 'NUMERO lot');
    expect(hits.map((h) => h.article.slug)).toEqual(['lot']);
    expect(hits[0]!.excerpt).toContain('numéro de lot');
    expect(searchArticles(list, 'lot').map((h) => h.article.slug)).toEqual(['lot', 'prix']);
    expect(searchArticles(list, '   ')).toEqual([]);
  });
});
