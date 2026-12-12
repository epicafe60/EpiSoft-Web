import type { ComponentProps } from 'react';
import Markdown, { type Components } from 'react-markdown';
import remarkGfm from 'remark-gfm';
import { Link } from '@tanstack/react-router';
import {
  hasAnyRole,
  headingId,
  reservedNote,
  rolesOfScreen,
  type HelpArticle,
} from '@episoft/shared';
import { useMe } from '@/lib/auth';
import { cn } from '@/lib/utils';
import { helpImageUrl } from '@/help';

const text = (children: React.ReactNode): string =>
  Array.isArray(children)
    ? children.map(text).join('')
    : typeof children === 'string' || typeof children === 'number'
      ? String(children)
      : '';

/**
 * A link of an article: `app:/catalogue` opens a screen (plain text with the roles that are
 * needed when the person cannot open it), `aide:slug#ancre` opens another article.
 */
function HelpLink({
  href,
  children,
  visible,
}: {
  href?: string;
  children?: React.ReactNode;
  visible: readonly HelpArticle[];
}) {
  const me = useMe();
  const cls = 'text-primary underline underline-offset-2 hover:no-underline';
  if (href?.startsWith('app:')) {
    const path = href.slice(4);
    const roles = rolesOfScreen(path);
    if (roles.length === 0 || hasAnyRole(me.roles, roles))
      return (
        <Link to={path as never} className={cls}>
          {children}
        </Link>
      );
    return (
      <span>
        {children} <span className="text-xs text-muted-foreground">({reservedNote(path)})</span>
      </span>
    );
  }
  if (href?.startsWith('aide:')) {
    const [slug = '', anchor] = href.slice(5).split('#');
    if (!visible.some((a) => a.slug === slug)) return <span>{children}</span>;
    return (
      <Link to="/aide/$slug" params={{ slug }} hash={anchor} className={cls}>
        {children}
      </Link>
    );
  }
  if (href?.startsWith('#'))
    return (
      <a href={href} className={cls}>
        {children}
      </a>
    );
  return (
    <a href={href} target="_blank" rel="noopener noreferrer" className={cls}>
      {children}
    </a>
  );
}

function heading(level: 2 | 3) {
  const Tag = `h${level}` as 'h2' | 'h3';
  return function Heading({ children }: ComponentProps<'h2'>) {
    return (
      <Tag
        id={headingId(text(children))}
        className={cn(
          'scroll-mt-20 font-semibold tracking-tight',
          level === 2 ? 'mt-8 border-b pb-1 text-xl' : 'mt-6 text-lg',
        )}
      >
        {children}
      </Tag>
    );
  };
}

/** The body of an article. Trusted content of the repository: no raw HTML is rendered. */
export function HelpMarkdown({ body, visible }: { body: string; visible: readonly HelpArticle[] }) {
  const components: Components = {
    h2: heading(2),
    h3: heading(3),
    p: (p) => <p className="mt-3 leading-7" {...omitNode(p)} />,
    ul: (p) => <ul className="mt-3 list-disc space-y-1 pl-6" {...omitNode(p)} />,
    ol: (p) => <ol className="mt-3 list-decimal space-y-2 pl-6" {...omitNode(p)} />,
    blockquote: (p) => (
      <blockquote
        className="mt-4 rounded-md border-l-4 border-primary bg-muted px-4 py-2 text-sm"
        {...omitNode(p)}
      />
    ),
    code: (p) => <code className="rounded bg-muted px-1 py-0.5 text-[0.9em]" {...omitNode(p)} />,
    table: ({ children }) => (
      <div className="mt-4 overflow-x-auto rounded-md border">
        <table className="w-full text-sm">{children}</table>
      </div>
    ),
    th: (p) => <th className="bg-muted px-3 py-2 text-left font-medium" {...omitNode(p)} />,
    td: (p) => <td className="border-t px-3 py-2 align-top" {...omitNode(p)} />,
    hr: () => <hr className="my-6" />,
    a: ({ href, children }) => (
      <HelpLink href={href} visible={visible}>
        {children}
      </HelpLink>
    ),
    img: ({ src, alt }) => {
      const url = src?.startsWith('img:') ? helpImageUrl(src.slice(4)) : null;
      return url ? (
        <img
          src={url}
          alt={alt ?? ''}
          loading="lazy"
          className="mt-4 max-h-[28rem] w-auto max-w-full rounded-md border"
        />
      ) : (
        <span className="text-xs text-muted-foreground">[{alt ?? 'image'}]</span>
      );
    },
  };
  return (
    <div className="text-sm">
      {/* The links carry our own schemes (app:, aide:, img:): the default filter would drop them. */}
      <Markdown remarkPlugins={[remarkGfm]} components={components} urlTransform={(u) => u}>
        {body}
      </Markdown>
    </div>
  );
}

/** react-markdown passes the syntax node as a prop: it must not reach the DOM element. */
function omitNode<T extends { node?: unknown }>(props: T): Omit<T, 'node'> {
  const { node: _node, ...rest } = props;
  return rest;
}
