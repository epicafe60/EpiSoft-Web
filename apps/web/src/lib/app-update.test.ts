import { describe, expect, it, vi } from 'vitest';
import {
  createAppUpdates,
  JUST_OPENED_MS,
  UPDATE_CHECK_MS,
  type RegisterOptions,
  type UpdateEnv,
} from './app-update';

function setup() {
  const handlers = new Map<string, (() => void)[]>();
  const timers: { ms: number; run: () => void }[] = [];
  const state = { since: 0, online: true, visible: true };
  const env: UpdateEnv = {
    sinceOpen: () => state.since,
    reload: vi.fn(),
    online: () => state.online,
    visible: () => state.visible,
    on: (e, run) => handlers.set(e, [...(handlers.get(e) ?? []), run]),
    every: (ms, run) => timers.push({ ms, run }),
  };
  const updates = createAppUpdates(env);
  let options: RegisterOptions = {};
  updates.start((o) => (options = o));
  const update = vi.fn(() => Promise.resolve());
  options.onRegisteredSW!('sw.js', { update });
  const fire = (e: string) => handlers.get(e)?.forEach((run) => run());
  return { env, state, updates, options, timers, update, fire };
}

describe('a new version of the application (SIG-0008)', () => {
  it('is taken at once by a page just opened', () => {
    const { env, updates, options } = setup();
    options.onNeedReload!();
    expect(env.reload).toHaveBeenCalledOnce();
    expect(updates.isReady()).toBe(false);
  });

  it('waits for a click on a page in use, and says so', () => {
    for (const use of ['touched', 'old'] as const) {
      const { env, state, updates, options, fire } = setup();
      const heard = vi.fn();
      updates.subscribe(heard);
      if (use === 'touched') fire('keydown');
      else state.since = JUST_OPENED_MS;
      options.onNeedReload!();
      expect(env.reload).not.toHaveBeenCalled();
      expect(updates.isReady()).toBe(true);
      expect(heard).toHaveBeenCalledOnce();
    }
  });

  it('is looked for every hour, back on the screen and back online', () => {
    const { state, timers, update, fire } = setup();
    expect(timers.map((t) => t.ms)).toEqual([UPDATE_CHECK_MS]);
    timers[0]!.run();
    fire('visibilitychange');
    fire('online');
    expect(update).toHaveBeenCalledTimes(3);
    state.visible = false;
    fire('visibilitychange');
    state.online = false;
    timers[0]!.run();
    expect(update).toHaveBeenCalledTimes(3);
  });
});
