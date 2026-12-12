import { hasAnyRole, ROLE_CODES, ROLE_LABELS, type RoleCode } from './roles';

// The help of the application: articles written in Markdown, shown by module and by role.
// Pure functions only (parsing, visibility, search, links); the screens live in apps/web.

/** The groups of the help, in the order they are shown. `key` is the `module` of an article. */
export const HELP_MODULES = [
  { key: 'demarrer', label: 'Pour commencer' },
  { key: 'caisse', label: 'Caisse' },
  { key: 'membres', label: 'Membres et foyers' },
  { key: 'catalogue', label: 'Produits' },
  { key: 'appros', label: 'Approvisionnements et stock' },
  { key: 'precommandes', label: 'Précommandes' },
  { key: 'compta', label: 'Comptabilité' },
  { key: 'stats', label: 'Statistiques et imports' },
  { key: 'admin', label: 'Administration et surveillance' },
  { key: 'general', label: 'Pour tous' },
] as const;
export type HelpModuleKey = (typeof HELP_MODULES)[number]['key'];
const MODULE_KEYS: readonly string[] = HELP_MODULES.map((m) => m.key);

export interface HelpMeta {
  title: string;
  module: HelpModuleKey;
  /** Empty: everybody. The administrator reads everything. */
  roles: RoleCode[];
  /** Route patterns (`/appros/commandes/$id`) whose « Aide sur cet écran » opens this article. */
  routes: string[];
  /** Rules of docs/specifications.md the article covers (traceability, not shown). */
  rules: string[];
  /** Slugs of the articles shown in « Voir aussi ». */
  related: string[];
  /** Listed in « Pour commencer » for the roles of the article. */
  start: boolean;
  order: number;
  /** ISO date of the last review of the text. */
  updated: string | null;
}

export interface HelpArticle extends HelpMeta {
  /** The file name without extension: the address is `/aide/<slug>`, unique across the help. */
  slug: string;
  body: string;
}

// --- Parsing ------------------------------------------------------------------------------------

function parseScalar(raw: string): string | number | boolean {
  const v = raw.trim().replace(/\s+#.*$/, '');
  if (v === 'true') return true;
  if (v === 'false') return false;
  if (/^-?\d+$/.test(v)) return Number(v);
  return v.replace(/^(["'])(.*)\1$/, '$2');
}

function parseList(raw: string): string[] {
  const inner = raw
    .trim()
    .replace(/\s+#.*$/, '')
    .match(/^\[(.*)\]$/);
  if (!inner) throw new Error(`liste attendue entre crochets : « ${raw.trim()} »`);
  return inner[1]!
    .split(',')
    .map((s) => String(parseScalar(s)))
    .filter((s) => s !== '');
}

/** An article file: a `---` header of `key: value` lines, then the Markdown body. */
export function parseHelpArticle(raw: string, path: string): HelpArticle {
  const text = (raw.charCodeAt(0) === 0xfeff ? raw.slice(1) : raw).replace(/\r\n/g, '\n');
  const m = text.match(/^---\n([\s\S]*?)\n---\n?([\s\S]*)$/);
  if (!m) throw new Error(`${path} : en-tête --- manquant`);
  const fields = new Map<string, string>();
  let last: string | null = null;
  for (const line of m[1]!.split('\n')) {
    if (!line.trim() || line.trim().startsWith('#')) continue;
    // A long list wrapped by the formatter: the indented line continues the previous value.
    if (/^\s/.test(line) && last !== null) {
      fields.set(last, `${fields.get(last)} ${line.trim()}`);
      continue;
    }
    const i = line.indexOf(':');
    if (i < 1) throw new Error(`${path} : ligne d’en-tête illisible « ${line} »`);
    last = line.slice(0, i).trim();
    fields.set(last, line.slice(i + 1));
  }
  const str = (k: string): string => {
    const v = fields.get(k);
    if (v === undefined) throw new Error(`${path} : « ${k} » manquant`);
    return String(parseScalar(v));
  };
  const list = (k: string): string[] => (fields.has(k) ? parseList(fields.get(k)!) : []);
  const known = new Set([
    'title',
    'module',
    'roles',
    'routes',
    'rules',
    'related',
    'start',
    'order',
    'updated',
  ]);
  for (const k of fields.keys()) if (!known.has(k)) throw new Error(`${path} : « ${k} » inconnu`);
  const module = str('module');
  if (!MODULE_KEYS.includes(module)) throw new Error(`${path} : module « ${module} » inconnu`);
  const roles = list('roles');
  for (const r of roles)
    if (!(ROLE_CODES as readonly string[]).includes(r))
      throw new Error(`${path} : rôle « ${r} » inconnu`);
  const slug = path.replace(/^.*\//, '').replace(/\.md$/, '');
  if (!/^[a-z0-9]+(-[a-z0-9]+)*$/.test(slug))
    throw new Error(`${path} : nom de fichier en minuscules et tirets attendu`);
  const order = fields.has('order') ? Number(parseScalar(fields.get('order')!)) : 100;
  if (!Number.isFinite(order)) throw new Error(`${path} : « order » doit être un nombre`);
  const updated = fields.has('updated') ? String(parseScalar(fields.get('updated')!)) : null;
  if (updated !== null && !/^\d{4}-\d{2}-\d{2}$/.test(updated))
    throw new Error(`${path} : « updated » doit être une date AAAA-MM-JJ`);
  return {
    slug,
    title: str('title'),
    module: module as HelpModuleKey,
    roles: roles as RoleCode[],
    routes: list('routes'),
    rules: list('rules'),
    related: list('related'),
    start: fields.has('start') ? parseScalar(fields.get('start')!) === true : false,
    order,
    updated,
    body: m[2]!.trim(),
  };
}

// --- Visibility and navigation ------------------------------------------------------------------

/** What a person may read: the articles with no role, or one of their roles (the admin: all). */
export function visibleArticles(articles: readonly HelpArticle[], roles: readonly RoleCode[]) {
  return articles.filter((a) => hasAnyRole(roles, a.roles));
}

const byOrder = (a: HelpArticle, b: HelpArticle) =>
  a.order - b.order || a.title.localeCompare(b.title, 'fr');

export interface HelpGroup {
  key: HelpModuleKey;
  label: string;
  articles: HelpArticle[];
}

/** The articles grouped by module, in the order of `HELP_MODULES`; empty groups are left out. */
export function helpTree(articles: readonly HelpArticle[]): HelpGroup[] {
  return HELP_MODULES.map((m) => ({
    key: m.key,
    label: m.label,
    articles: articles.filter((a) => a.module === m.key).sort(byOrder),
  })).filter((g) => g.articles.length > 0);
}

/** « Pour commencer »: the articles marked `start`, the ones of the person's roles first. */
export function startArticles(articles: readonly HelpArticle[]): HelpArticle[] {
  return articles.filter((a) => a.start).sort(byOrder);
}

/** Previous and next article of the same module, for the foot of an article. */
export function neighbours(articles: readonly HelpArticle[], slug: string) {
  const current = articles.find((a) => a.slug === slug);
  if (!current) return { previous: null, next: null };
  const group = articles.filter((a) => a.module === current.module).sort(byOrder);
  const i = group.findIndex((a) => a.slug === slug);
  return { previous: group[i - 1] ?? null, next: group[i + 1] ?? null };
}

// --- Routes -------------------------------------------------------------------------------------

/** `/appros/commandes/$id` matches `/appros/commandes/0192…`. A trailing slash is ignored. */
export function routeMatches(pattern: string, pathname: string): boolean {
  const a = pattern.replace(/\/+$/, '').split('/');
  const b = pathname.split(/[?#]/)[0]!.replace(/\/+$/, '').split('/');
  return a.length === b.length && a.every((seg, i) => seg.startsWith('$') || seg === b[i]);
}

/** The article of a screen: an exact route first, else the longest pattern that starts the path. */
export function articleForRoute(
  articles: readonly HelpArticle[],
  pathname: string,
): HelpArticle | null {
  const path = pathname.split(/[?#]/)[0]!.replace(/\/+$/, '') || '/';
  let best: { article: HelpArticle; score: number } | null = null;
  for (const article of articles)
    for (const pattern of article.routes) {
      const exact = routeMatches(pattern, path);
      const prefix = !exact && path.startsWith(`${pattern.replace(/\/+$/, '')}/`);
      if (!exact && !prefix) continue;
      // An exact match beats any prefix; among the same kind, the more specific pattern wins.
      const score = (exact ? 1000 : 0) + pattern.length;
      if (!best || score > best.score) best = { article, score };
    }
  return best?.article ?? null;
}

/** Who may open which screen, beyond the modules of `MODULES` (the first matching prefix wins). */
const SCREEN_ROLES: { prefix: string; roles: readonly RoleCode[] }[] = [
  { prefix: '/catalogue/nouveau', roles: ['PRODUITS'] },
  { prefix: '/catalogue/etiquettes', roles: ['PRODUITS'] },
  { prefix: '/catalogue/prix', roles: ['PRODUITS'] },
  { prefix: '/catalogue/rayons', roles: ['PRODUITS'] },
  { prefix: '/catalogue/avis', roles: ['PRODUITS'] },
  { prefix: '/catalogue', roles: ['PRODUITS', 'APPROS'] },
  { prefix: '/caisse', roles: ['CAISSE'] },
  { prefix: '/membres', roles: ['ADHERENTS'] },
  { prefix: '/foyers', roles: ['ADHERENTS'] },
  { prefix: '/appros', roles: ['APPROS'] },
  { prefix: '/precommandes', roles: ['COMMANDES_EN_LIGNE', 'COMMANDES_GESTION'] },
  { prefix: '/compta', roles: ['COMPTA'] },
  { prefix: '/stats', roles: ['STATS'] },
  { prefix: '/imports', roles: ['PRODUITS', 'ADHERENTS'] },
  { prefix: '/surveillance', roles: ['ADMIN', 'COMPTA'] },
  { prefix: '/signalements/gestion', roles: ['ADMIN'] },
  { prefix: '/admin', roles: ['ADMIN'] },
];

/** The roles that open a screen (empty: any signed-in person). Mirrors the guards of the router. */
export function rolesOfScreen(path: string): readonly RoleCode[] {
  const clean = path.split(/[?#]/)[0]!;
  const hit = SCREEN_ROLES.find((s) => clean === s.prefix || clean.startsWith(`${s.prefix}/`));
  return hit?.roles ?? [];
}

/** « réservé : Approvisionnements » for the link of a screen the person cannot open. */
export function reservedNote(path: string): string {
  return `réservé : ${rolesOfScreen(path)
    .map((r) => ROLE_LABELS[r])
    .join(' ou ')}`;
}

// --- Links, headings and search -----------------------------------------------------------------

/** `app:/catalogue` (a screen), `aide:slug` (an article) and `img:module/name` (a picture). */
export function helpLinks(body: string) {
  const out = { screens: [] as string[], articles: [] as string[], images: [] as string[] };
  for (const m of body.matchAll(/!?\[[^\]]*\]\((app|aide|img):([^)\s]+)\)/g)) {
    if (m[1] === 'app') out.screens.push(m[2]!);
    else if (m[1] === 'aide') out.articles.push(m[2]!.split('#')[0]!);
    else out.images.push(m[2]!);
  }
  return out;
}

const foldAccents = (s: string) => s.normalize('NFD').replace(/[̀-ͯ]/g, '').toLowerCase();

/** The anchor of a heading: « À savoir » → `a-savoir`. */
export function headingId(text: string): string {
  return foldAccents(text)
    .replace(/[^a-z0-9]+/g, '-')
    .replace(/^-+|-+$/g, '');
}

export interface HelpHeading {
  level: 2 | 3;
  text: string;
  id: string;
}

/** The `##` and `###` headings of an article, for « Dans cet article ». Code blocks are skipped. */
export function tableOfContents(body: string): HelpHeading[] {
  const out: HelpHeading[] = [];
  let fenced = false;
  for (const line of body.split('\n')) {
    if (/^\s*```/.test(line)) fenced = !fenced;
    if (fenced) continue;
    const m = line.match(/^(##|###)\s+(.+?)\s*#*\s*$/);
    if (m) out.push({ level: m[1]!.length as 2 | 3, text: m[2]!, id: headingId(m[2]!) });
  }
  return out;
}

const plain = (md: string) =>
  md
    .replace(/!\[[^\]]*\]\([^)]*\)/g, ' ')
    .replace(/\[([^\]]*)\]\([^)]*\)/g, '$1')
    .replace(/[`*_>#|]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

export interface HelpHit {
  article: HelpArticle;
  score: number;
  excerpt: string;
}

/** Words of the query, without accents or case, all present in the title or the text. */
export function searchArticles(articles: readonly HelpArticle[], query: string): HelpHit[] {
  const words = foldAccents(query).split(/\s+/).filter(Boolean);
  if (!words.length) return [];
  const hits: HelpHit[] = [];
  for (const article of articles) {
    const title = foldAccents(article.title);
    const text = plain(article.body);
    const body = foldAccents(text);
    if (!words.every((w) => title.includes(w) || body.includes(w))) continue;
    let score = 0;
    for (const w of words) {
      if (title.includes(w)) score += 10;
      score += Math.min(5, body.split(w).length - 1);
    }
    const at = Math.max(0, body.indexOf(words.find((w) => body.includes(w)) ?? ''));
    const start = Math.max(0, at - 50);
    const excerpt = `${start > 0 ? '…' : ''}${text.slice(start, start + 160).trim()}${start + 160 < text.length ? '…' : ''}`;
    hits.push({ article, score, excerpt });
  }
  return hits.sort((a, b) => b.score - a.score || byOrder(a.article, b.article));
}
