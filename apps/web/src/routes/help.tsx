import { useDeferredValue, useMemo, useState } from 'react';
import { Link, useParams } from '@tanstack/react-router';
import { BookOpen, Search } from 'lucide-react';
import {
  HELP_MODULES,
  helpTree,
  neighbours,
  searchArticles,
  startArticles,
  tableOfContents,
  visibleArticles,
  type HelpArticle,
} from '@episoft/shared';
import { useMe } from '@/lib/auth';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Input } from '@/components/ui/form';
import { Breadcrumbs } from '@/components/breadcrumbs';
import { HelpMarkdown } from '@/components/help/markdown';
import { ArticleFeedback } from '@/components/help/article-feedback';
import { ALL_ARTICLES } from '@/help';
import { PageHeader } from './shell';
import { NotFound } from './errors';

const moduleLabel = (key: string) => HELP_MODULES.find((m) => m.key === key)?.label ?? key;

/** The articles the signed-in person may read (the administrator reads all of them). */
function useVisibleArticles() {
  const me = useMe();
  return useMemo(() => visibleArticles(ALL_ARTICLES, me.roles), [me.roles]);
}

function ArticleLink({ a, current }: { a: HelpArticle; current?: string }) {
  return (
    <Link
      to="/aide/$slug"
      params={{ slug: a.slug }}
      aria-current={a.slug === current ? 'page' : undefined}
      className={
        a.slug === current
          ? 'font-medium text-foreground'
          : 'text-muted-foreground hover:text-foreground hover:underline'
      }
    >
      {a.title}
    </Link>
  );
}

/** The tree of the help: the modules the person can read, with their articles. */
function HelpTree({ articles, current }: { articles: HelpArticle[]; current?: string }) {
  return (
    <nav aria-label="Sommaire de l’aide" className="grid gap-4 text-sm">
      {helpTree(articles).map((g) => (
        <div key={g.key}>
          <p className="mb-1 font-semibold">{g.label}</p>
          <ul className="grid gap-1 border-l pl-3">
            {g.articles.map((a) => (
              <li key={a.slug}>
                <ArticleLink a={a} current={current} />
              </li>
            ))}
          </ul>
        </div>
      ))}
    </nav>
  );
}

/** « Aide »: where to start, the search and the tree of the articles of the person's roles. */
export function HelpPage() {
  const articles = useVisibleArticles();
  const [q, setQ] = useState('');
  const query = useDeferredValue(q.trim());
  const hits = useMemo(() => (query ? searchArticles(articles, query) : []), [articles, query]);
  const start = startArticles(articles);
  return (
    <>
      <PageHeader
        title="Aide"
        description="Comment faire, les règles à connaître et que faire quand quelque chose ne va pas. Vous ne voyez que ce qui concerne vos rôles."
      />
      <div className="relative mb-6 max-w-xl">
        <Search className="pointer-events-none absolute left-3 top-1/2 size-4 -translate-y-1/2 text-muted-foreground" />
        <Input
          type="search"
          aria-label="Rechercher dans l’aide"
          placeholder="Un mot, un message affiché à l’écran…"
          className="pl-9"
          value={q}
          onChange={(e) => setQ(e.target.value)}
        />
      </div>
      {query ? (
        <section aria-label="Résultats de la recherche" className="grid max-w-3xl gap-3">
          <p className="text-sm text-muted-foreground" role="status">
            {hits.length === 0
              ? 'Aucun article ne correspond. Essayez un autre mot, ou signalez ce qui manque depuis un article.'
              : `${hits.length} article${hits.length > 1 ? 's' : ''}`}
          </p>
          {hits.map((h) => (
            <Card key={h.article.slug}>
              <CardContent className="grid gap-1 py-4">
                <Link
                  to="/aide/$slug"
                  params={{ slug: h.article.slug }}
                  className="font-medium text-primary hover:underline"
                >
                  {h.article.title}
                </Link>
                <span className="text-xs text-muted-foreground">
                  {moduleLabel(h.article.module)}
                </span>
                <span className="text-sm text-muted-foreground">{h.excerpt}</span>
              </CardContent>
            </Card>
          ))}
        </section>
      ) : (
        <div className="grid gap-6 lg:grid-cols-[1fr_20rem]">
          <div className="grid content-start gap-6">
            {start.length > 0 ? (
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2 text-base">
                    <BookOpen className="size-4" aria-hidden /> Pour commencer
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <ul className="grid gap-2 text-sm">
                    {start.map((a) => (
                      <li key={a.slug}>
                        <ArticleLink a={a} />
                      </li>
                    ))}
                  </ul>
                </CardContent>
              </Card>
            ) : null}
            <p className="text-sm text-muted-foreground">
              Une situation qui n’est pas expliquée ? Notez ce que vous voyiez à l’écran (et la
              référence s’il y en a une) et prévenez un responsable, ou signalez-le depuis le menu.
            </p>
          </div>
          <Card>
            <CardContent className="py-4">
              <HelpTree articles={articles} />
            </CardContent>
          </Card>
        </div>
      )}
    </>
  );
}

/** One article, with the tree beside it, its headings, the neighbours and the feedback. */
export function HelpArticlePage() {
  const { slug } = useParams({ from: '/app/aide/$slug' });
  const articles = useVisibleArticles();
  const article = articles.find((a) => a.slug === slug);
  if (!article) return <NotFound />;
  const toc = tableOfContents(article.body);
  const { previous, next } = neighbours(articles, slug);
  const related = article.related
    .map((s) => articles.find((a) => a.slug === s))
    .filter((a): a is HelpArticle => !!a);
  return (
    <>
      <Breadcrumbs
        items={[
          { label: 'Aide', to: '/aide' },
          { label: moduleLabel(article.module), to: '/aide' },
          { label: article.title },
        ]}
      />
      <div className="grid gap-8 lg:grid-cols-[14rem_minmax(0,1fr)_12rem]">
        <details className="lg:hidden">
          <summary className="cursor-pointer text-sm font-medium">Tous les articles</summary>
          <div className="mt-3">
            <HelpTree articles={articles} current={slug} />
          </div>
        </details>
        <div className="hidden lg:block">
          <div className="sticky top-6 max-h-[calc(100vh-3rem)] overflow-y-auto pr-2">
            <HelpTree articles={articles} current={slug} />
          </div>
        </div>
        <article className="min-w-0 max-w-3xl">
          <h1 className="text-2xl font-semibold tracking-tight">{article.title}</h1>
          {article.updated ? (
            <p className="mt-1 text-xs text-muted-foreground">
              Mis à jour le {article.updated.split('-').reverse().join('/')}
            </p>
          ) : null}
          <HelpMarkdown body={article.body} visible={articles} />
          {related.length > 0 ? (
            <section aria-label="Voir aussi" className="mt-8">
              <h2 className="text-lg font-semibold">Voir aussi</h2>
              <ul className="mt-2 grid gap-1 text-sm">
                {related.map((a) => (
                  <li key={a.slug}>
                    <ArticleLink a={a} />
                  </li>
                ))}
              </ul>
            </section>
          ) : null}
          <nav aria-label="Articles voisins" className="mt-8 flex justify-between gap-4 text-sm">
            {previous ? (
              <Link to="/aide/$slug" params={{ slug: previous.slug }} className="hover:underline">
                ← {previous.title}
              </Link>
            ) : (
              <span />
            )}
            {next ? (
              <Link to="/aide/$slug" params={{ slug: next.slug }} className="hover:underline">
                {next.title} →
              </Link>
            ) : null}
          </nav>
          <ArticleFeedback article={article} />
        </article>
        {toc.length > 0 ? (
          <nav aria-label="Dans cet article" className="hidden text-sm lg:block">
            <div className="sticky top-6">
              <p className="mb-2 font-semibold">Dans cet article</p>
              <ul className="grid gap-1 border-l pl-3">
                {toc.map((h) => (
                  <li key={h.id} className={h.level === 3 ? 'pl-3' : ''}>
                    <a
                      href={`#${h.id}`}
                      className="text-muted-foreground hover:text-foreground hover:underline"
                    >
                      {h.text}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          </nav>
        ) : null}
      </div>
    </>
  );
}
