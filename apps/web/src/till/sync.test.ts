import 'fake-indexeddb/auto';
import { afterEach, describe, expect, it, vi } from 'vitest';
import type { SyncOp } from '@episoft/shared';
import { getMeta, setMeta, TillDb } from './db';

// Audit KV2, C06: an operation sent is dated with the server's time, never with the till's clock
// (a till ahead of time used to count again a purchase the snapshot already included).

const post = vi.fn();
// The refresh after a push waits forever unless a test answers it.
const get = vi.fn((..._a: unknown[]) => new Promise(() => {}));
vi.mock('@/lib/api', async (original) => ({
  ...(await original<typeof import('@/lib/api')>()),
  // The refresh after a push waits forever: only the push is looked at here.
  api: { post: (...a: unknown[]) => post(...a), get: (...a: unknown[]) => get(...a) },
}));

const { SyncEngine } = await import('./sync');

afterEach(() => {
  vi.useRealTimers();
  vi.unstubAllGlobals();
  post.mockReset();
  get.mockReset();
  get.mockImplementation(() => new Promise(() => {}));
});

describe('SyncEngine.pushOnce', () => {
  it('dates the operations it sent with the server time given in the answer', async () => {
    const db = new TillDb(`sync-${Math.random()}`);
    await setMeta('device', { id: 'dev-1', name: 'CAISSE1' } as never, db);
    await db.outbox.put({
      id: 'op-1',
      seq: 1,
      kind: 'SALE',
      op: { kind: 'SALE', id: 'op-1' } as unknown as SyncOp,
      status: 'PENDING',
      createdAt: '2026-11-08T12:00:00Z',
      attempts: 0,
      lastError: null,
      syncedAt: null,
      result: null,
    });
    // The till's clock is five minutes ahead of the server.
    vi.useFakeTimers({ toFake: ['Date'] });
    vi.setSystemTime(new Date('2026-11-08T12:05:00Z'));
    post.mockResolvedValueOnce({
      results: [{ id: 'op-1', status: 'OK', warnings: [] }],
      serverTime: '2026-11-08T12:00:01.000Z',
    });

    expect(await new SyncEngine(db).pushOnce()).toBe(true);
    const sent = await db.outbox.get('op-1');
    expect(sent).toMatchObject({ status: 'DONE', syncedAt: '2026-11-08T12:00:01.000Z' });
  });
});

describe('SyncEngine online state', () => {
  const snapshot = {
    cursor: '2026-11-08T12:00:00.000Z',
    full: true,
    serverTime: '2026-11-08T12:00:01.000Z',
    products: [],
    members: [],
    households: [],
    membershipTypes: [],
    posTabs: [],
    settings: { openSessions: [] },
  };

  it('stays offline when the network dropped while a refresh was on its way', async () => {
    const db = new TillDb(`online-${Math.random()}`);
    const engine = new SyncEngine(db);
    // The answer arrives, but the browser has gone offline in the meantime.
    vi.stubGlobal('navigator', { onLine: false });
    get.mockImplementation(async () => snapshot); // every refresh, even a late one from an earlier test
    expect(await engine.refresh()).toBe(true);
    let online: boolean | null = null;
    engine.subscribe((s) => (online = s.online));
    expect(online).toBe(false);
  });

  it('is online when the browser is', async () => {
    const db = new TillDb(`online-${Math.random()}`);
    const engine = new SyncEngine(db);
    vi.stubGlobal('navigator', { onLine: true });
    get.mockImplementation(async () => snapshot); // every refresh, even a late one from an earlier test
    await engine.refresh();
    let online: boolean | null = null;
    engine.subscribe((s) => (online = s.online));
    expect(online).toBe(true);
  });
});

describe('SyncEngine.refresh after the server database was rebuilt (SIG-0010)', () => {
  const product = (id: string) => ({ id, code: id, name: id, status: 'ACTIVE' }) as never;
  const answer = (over: object) => ({
    cursor: '2026-12-02T18:00:00.000Z',
    full: true,
    serverTime: '2026-12-02T18:00:01.000Z',
    dbId: 'db-new',
    products: [product('new-1')],
    members: [],
    households: [],
    membershipTypes: [],
    posTabs: [],
    settings: { openSessions: [] },
    ...over,
  });
  async function staleTill(known: string | null) {
    const db = new TillDb(`stale-${Math.random()}`);
    await db.products.bulkPut([product('old-1'), product('old-2')]);
    await db.drafts.put({ id: 'draft-1', parked: false, updatedAt: 'x', lines: [] } as never);
    await setMeta('cursor', '2026-11-29T18:00:00.000Z', db);
    await setMeta('dbId', known, db);
    return db;
  }

  it('takes the whole catalogue of the new database and drops what pointed at the old one', async () => {
    const db = await staleTill('db-old');
    // First answer: incremental, from the other database. Second: the whole of it.
    get
      .mockResolvedValueOnce(answer({ full: false, products: [product('new-1')] }))
      .mockResolvedValueOnce(answer({ products: [product('new-1'), product('new-2')] }));
    expect(await new SyncEngine(db).refresh()).toBe(true);
    expect((await db.products.toArray()).map((p) => p.id).sort()).toEqual(['new-1', 'new-2']);
    expect(await db.drafts.count()).toBe(0);
    expect(await getMeta('dbId', db)).toBe('db-new');
    expect(String(get.mock.calls[0]![0])).toContain('since=');
    expect(String(get.mock.calls[1]![0])).not.toContain('since=');
  });

  it('keeps the tickets in progress when it only learns which database it talks to', async () => {
    const db = await staleTill(null);
    get
      .mockResolvedValueOnce(answer({ full: false }))
      .mockResolvedValueOnce(answer({ products: [product('new-1')] }));
    await new SyncEngine(db).refresh();
    expect((await db.products.toArray()).map((p) => p.id)).toEqual(['new-1']);
    expect(await db.drafts.count()).toBe(1);
  });

  it('still adds to what it holds while the database is the same', async () => {
    const db = await staleTill('db-new');
    get.mockResolvedValueOnce(answer({ full: false, products: [product('new-1')] }));
    await new SyncEngine(db).refresh();
    expect((await db.products.toArray()).map((p) => p.id).sort()).toEqual([
      'new-1',
      'old-1',
      'old-2',
    ]);
    expect(get).toHaveBeenCalledTimes(1);
  });
});
