import { useSyncExternalStore } from 'react';
import type { createAppUpdates } from '@/lib/app-update';
import { Button } from './ui/button';

/** SIG-0008: a new version is installed and the page, in use, has not taken it yet. */
export function UpdateBanner({ updates }: { updates: ReturnType<typeof createAppUpdates> }) {
  const ready = useSyncExternalStore(updates.subscribe, updates.isReady);
  // The live region stays on the page: a screen reader hears what appears in it.
  return (
    <div role="status" className="print:hidden">
      {ready ? (
        <div className="fixed inset-x-3 bottom-3 z-50 mx-auto flex max-w-2xl flex-wrap items-center justify-between gap-3 rounded-md border bg-card p-3 text-sm shadow-lg">
          <span>
            Une nouvelle version de l’application est prête. Terminez ce que vous faites, puis
            rechargez la page.
          </span>
          <Button size="sm" onClick={updates.reload}>
            Recharger
          </Button>
        </div>
      ) : null}
    </div>
  );
}
