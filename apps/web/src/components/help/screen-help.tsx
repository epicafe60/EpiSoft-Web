import { useMemo } from 'react';
import { Link, useRouterState } from '@tanstack/react-router';
import { CircleHelp } from 'lucide-react';
import { articleForRoute, visibleArticles } from '@episoft/shared';
import { useMe } from '@/lib/auth';
import { ALL_ARTICLES } from '@/help';

/** The article that explains the screen the person is on, if there is one they may read. */
export function useScreenHelp() {
  const me = useMe();
  const pathname = useRouterState({ select: (s) => s.location.pathname });
  return useMemo(
    () =>
      pathname.startsWith('/aide')
        ? null
        : articleForRoute(visibleArticles(ALL_ARTICLES, me.roles), pathname),
    [me.roles, pathname],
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
