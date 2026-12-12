import { useState } from 'react';
import { type HelpArticle } from '@episoft/shared';
import { Button } from '@/components/ui/button';
import { FeedbackDialog } from '@/routes/feedback/new-dialog';

/**
 * The foot of an article: did it help? A « non » (or a mistake spotted) opens the report form with
 * the article already filled in: it reaches the team like any other signalement.
 */
export function ArticleFeedback({ article }: { article: HelpArticle }) {
  const [answer, setAnswer] = useState<'yes' | null>(null);
  const [report, setReport] = useState<'BUG' | 'EVOLUTION' | null>(null);
  return (
    <aside aria-label="Votre avis sur cet article" className="mt-10 rounded-md border p-4">
      <p className="font-medium">Cet article vous a-t-il aidé ?</p>
      {answer === 'yes' ? (
        <p className="mt-2 text-sm text-muted-foreground">Merci !</p>
      ) : (
        <div className="mt-2 flex flex-wrap gap-2">
          <Button variant="outline" size="sm" onClick={() => setAnswer('yes')}>
            Oui
          </Button>
          <Button variant="outline" size="sm" onClick={() => setReport('EVOLUTION')}>
            Non
          </Button>
        </div>
      )}
      <p className="mt-3 text-sm text-muted-foreground">
        Une erreur, un oubli ou une explication peu claire ?{' '}
        <button
          type="button"
          className="underline underline-offset-2 hover:text-foreground"
          onClick={() => setReport('BUG')}
        >
          Signaler dans cet article
        </button>
      </p>
      <FeedbackDialog
        open={report !== null}
        onClose={() => setReport(null)}
        preset={{
          kind: report ?? 'BUG',
          module: 'aide',
          screen: `/aide/${article.slug}`,
          title: `Aide : ${article.title}`.slice(0, 120),
        }}
      />
    </aside>
  );
}
