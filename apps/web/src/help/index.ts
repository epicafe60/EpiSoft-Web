import { parseHelpArticle, type HelpArticle } from '@episoft/shared';

// The articles of the help are Markdown files of this folder, bundled with the application: they
// are in the precache of the service worker, so the help opens offline (the till included).
const files = import.meta.glob('./**/*.md', {
  query: '?raw',
  import: 'default',
  eager: true,
}) as Record<string, string>;

export const ALL_ARTICLES: HelpArticle[] = Object.entries(files).map(([path, raw]) =>
  parseHelpArticle(raw, path),
);

const images = import.meta.glob('./img/**/*.{png,jpg,jpeg,webp}', {
  query: '?url',
  import: 'default',
  eager: true,
}) as Record<string, string>;

/** `caisse/vente` → the address of `img/caisse/vente.png` (or .jpg, .webp), or null. */
export function helpImageUrl(name: string): string | null {
  for (const ext of ['png', 'jpg', 'jpeg', 'webp']) {
    const url = images[`./img/${name}.${ext}`];
    if (url) return url;
  }
  return null;
}

/** The image names the files provide, for the tests. */
export const HELP_IMAGE_NAMES = Object.keys(images).map((p) =>
  p.replace(/^\.\/img\//, '').replace(/\.\w+$/, ''),
);
