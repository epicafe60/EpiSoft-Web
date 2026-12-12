import { useEffect, useMemo, useState } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { CircleHelp } from 'lucide-react';
import { articleForRoute, visibleArticles, type HelpArticle } from '@episoft/shared';
import { useMe } from '@/lib/auth';

// The articles are loaded once, when the first screen asks for its help: they are not part of the
// file every page starts with (they make most of it). The file is in the precache, so offline too.
let loading: Promise<HelpArticle[]> | null = null;
const loadArticles = () => (loading ??= import('@/help').then((m) => m.ALL_ARTICLES));

/** The article that explains the screen the person is on, if there is one they may read. */
export function useScreenHelp() {
  const me = useMe();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  const [articles, setArticles] = useState<HelpArticle[]>([]);
  useEffect(() => {
    let alive = true;
    loadArticles().then(
      (a) => alive && setArticles(a),
      // Not loaded (never cached, no network): no link, the screen works without it.
      () => {
        loading = null;
      },
    );
    return () => {
      alive = false;
    };
  }, []);
  return useMemo(
    () =>
      pathname.startsWith('/aide')
        ? null
        : articleForRoute(visibleArticles(articles, me.roles), pathname),
    [articles, me.roles, pathname],
  );
}

/** « Aide sur cet écran »: at the top of the page, only where an article exists. */
export function ScreenHelpLink() {
  const article = useScreenHelp();
  if (!article) return null;
  return (
    <div className="mb-2 flex justify-end">
      <Link
        to="/aide/$slug"
        params={{ slug: article.slug }}
        className="inline-flex items-center gap-1 text-sm text-muted-foreground underline underline-offset-2 hover:text-foreground"
      >
        <CircleHelp className="size-4" aria-hidden /> Aide sur cet écran
      </Link>
    </div>
  );
}
