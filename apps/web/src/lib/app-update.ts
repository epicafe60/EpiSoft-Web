// SIG-0008: a computer must not stay on an old version. The new version installs by itself (service
// worker, autoUpdate); a page just opened takes it at once, a page in use says so and waits for a
// click, so that nothing being typed is lost. A page left open looks for a new version every hour
// and each time it comes back to the screen.

/** Under this, and with nothing touched, the page reloads by itself. */
export const JUST_OPENED_MS = 15_000;
export const UPDATE_CHECK_MS = 3_600_000;

export interface RegisterOptions {
  immediate?: boolean;
  onNeedReload?: () => void;
  onRegisteredSW?: (
    url: string,
    registration: { update: () => Promise<unknown> } | undefined,
  ) => void;
}

export interface UpdateEnv {
  /** Milliseconds since the page was opened. */
  sinceOpen: () => number;
  reload: () => void;
  online: () => boolean;
  visible: () => boolean;
  on: (event: 'pointerdown' | 'keydown' | 'visibilitychange' | 'online', run: () => void) => void;
  every: (ms: number, run: () => void) => void;
}

export function createAppUpdates(env: UpdateEnv) {
  let touched = false;
  let ready = false;
  const listeners = new Set<() => void>();
  env.on('pointerdown', () => (touched = true));
  env.on('keydown', () => (touched = true));
  return {
    /** True once a new version waits for the page to be reloaded. */
    isReady: () => ready,
    subscribe: (listener: () => void) => {
      listeners.add(listener);
      return () => void listeners.delete(listener);
    },
    reload: env.reload,
    start(register: (options: RegisterOptions) => unknown) {
      register({
        immediate: true,
        onNeedReload: () => {
          if (!touched && env.sinceOpen() < JUST_OPENED_MS) return env.reload();
          ready = true;
          for (const l of listeners) l();
        },
        onRegisteredSW: (_url, registration) => {
          if (!registration) return;
          // Offline, or the server away: the next occasion will do.
          const check = () => {
            if (env.online()) void registration.update().catch(() => undefined);
          };
          env.every(UPDATE_CHECK_MS, check);
          env.on('online', check);
          env.on('visibilitychange', () => {
            if (env.visible()) check();
          });
        },
      });
    },
  };
}

export const browserEnv = (): UpdateEnv => ({
  sinceOpen: () => performance.now(),
  reload: () => window.location.reload(),
  online: () => navigator.onLine,
  visible: () => document.visibilityState === 'visible',
  on: (event, run) =>
    (event === 'visibilitychange' ? document : window).addEventListener(event, run, true),
  every: (ms, run) => void window.setInterval(run, ms),
});
