import { describe, it, expect, vi, beforeEach, afterEach } from 'vitest';
import {
  UpstashRedisStore,
  FirestoreRateLimitStore,
  createRateLimitStore,
  hashKey,
} from '../utils/rateLimitStore.js';

function createInMemoryFirestoreMock() {
  const store = new Map();

  return {
    _store: store,
    collection: vi.fn((colName) => ({
      doc: vi.fn((id) => ({
        path: `${colName}/${id}`,
        delete: vi.fn(async () => {
          store.delete(`${colName}/${id}`);
        }),
      })),
    })),
    runTransaction: vi.fn(async (callback) => {
      const tx = {
        get: vi.fn(async (ref) => {
          const val = store.get(ref.path);
          return {
            exists: Boolean(val),
            data: () => val,
          };
        }),
        set: vi.fn((ref, data) => {
          store.set(ref.path, { ...data });
        }),
        update: vi.fn((ref, data) => {
          const prev = store.get(ref.path) || {};
          store.set(ref.path, { ...prev, ...data });
        }),
      };
      return callback(tx);
    }),
  };
}

describe('rateLimitStore', () => {
  const originalEnv = { ...process.env };

  beforeEach(() => {
    vi.restoreAllMocks();
  });

  afterEach(() => {
    process.env = { ...originalEnv };
  });

  describe('hashKey', () => {
    it('returns deterministic 64-char hex without slashes', () => {
      const h1 = hashKey('rl:auth', '192.168.1.1/24');
      const h2 = hashKey('rl:auth', '192.168.1.1/24');
      expect(h1).toBe(h2);
      expect(h1).toMatch(/^[a-f0-9]{64}$/);
    });
  });

  describe('UpstashRedisStore', () => {
    it('increments and sets PEXPIRE on first hit, then reuses TTL on second hit', async () => {
      const fetchFn = vi
        .fn()
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [{ result: 1 }, { result: -1 }],
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [{ result: 1 }],
        })
        .mockResolvedValueOnce({
          ok: true,
          json: async () => [{ result: 2 }, { result: 45000 }],
        });

      const store = new UpstashRedisStore({
        url: 'https://redis.example.com/',
        token: 'secret-token',
        prefix: 'rl:auth',
        fetchFn,
      });
      store.init({ windowMs: 60000 });

      const first = await store.increment('1.2.3.4');
      expect(first.totalHits).toBe(1);
      expect(first.resetTime).toBeInstanceOf(Date);
      expect(fetchFn).toHaveBeenCalledTimes(2);
      expect(fetchFn.mock.calls[0][0]).toBe('https://redis.example.com/pipeline');
      expect(JSON.parse(fetchFn.mock.calls[1][1].body)).toEqual([
        ['PEXPIRE', 'rl:auth:1.2.3.4', 60000],
      ]);

      const second = await store.increment('1.2.3.4');
      expect(second.totalHits).toBe(2);
      expect(fetchFn).toHaveBeenCalledTimes(3);
    });

    it('supports decrement and resetKey commands', async () => {
      const fetchFn = vi.fn().mockResolvedValue({
        ok: true,
        json: async () => [{ result: 1 }],
      });

      const store = new UpstashRedisStore({
        url: 'https://redis.example.com',
        token: 'secret-token',
        prefix: 'rl:reset',
        fetchFn,
      });

      await store.decrement('user:1');
      await store.resetKey('user:1');

      expect(JSON.parse(fetchFn.mock.calls[0][1].body)).toEqual([['DECR', 'rl:reset:user:1']]);
      expect(JSON.parse(fetchFn.mock.calls[1][1].body)).toEqual([['DEL', 'rl:reset:user:1']]);
    });

    it('throws when Upstash HTTP response is not ok', async () => {
      const fetchFn = vi.fn().mockResolvedValue({ ok: false, status: 503 });
      const store = new UpstashRedisStore({
        url: 'https://redis.example.com',
        token: 'bad',
        fetchFn,
      });

      await expect(store.increment('k')).rejects.toThrow('HTTP 503');
    });
  });

  describe('FirestoreRateLimitStore', () => {
    it('tracks hits inside a window and resets after expiry', async () => {
      const mockDb = createInMemoryFirestoreMock();
      const store = new FirestoreRateLimitStore({ db: mockDb, prefix: 'rl:auth' });
      store.init({ windowMs: 60000 });

      const hit1 = await store.increment('10.0.0.1');
      expect(hit1.totalHits).toBe(1);

      const hit2 = await store.increment('10.0.0.1');
      expect(hit2.totalHits).toBe(2);
      expect(hit2.resetTime.getTime()).toBe(hit1.resetTime.getTime());

      // Force window expiry
      const docKey = `rate_limits/${hashKey('rl:auth', '10.0.0.1')}`;
      mockDb._store.set(docKey, { count: 5, resetAtMs: Date.now() - 1000 });

      const hitAfterExpiry = await store.increment('10.0.0.1');
      expect(hitAfterExpiry.totalHits).toBe(1);

      await store.resetKey('10.0.0.1');
      expect(mockDb._store.has(docKey)).toBe(false);
    });
  });

  describe('createRateLimitStore', () => {
    it('returns undefined in test mode when no external store is injected', () => {
      process.env.NODE_ENV = 'test';
      expect(createRateLimitStore('rl:auth', { critical: true })).toBeUndefined();
    });

    it('prefers UpstashRedisStore when env credentials exist', () => {
      process.env.NODE_ENV = 'production';
      process.env.UPSTASH_REDIS_REST_URL = 'https://redis.example.com';
      process.env.UPSTASH_REDIS_REST_TOKEN = 'tok';

      const store = createRateLimitStore('rl:global', { fetchFn: vi.fn() });
      expect(store).toBeInstanceOf(UpstashRedisStore);
    });

    it('falls back to FirestoreRateLimitStore for critical limiters without Redis', () => {
      process.env.NODE_ENV = 'production';
      delete process.env.UPSTASH_REDIS_REST_URL;
      delete process.env.UPSTASH_REDIS_REST_TOKEN;

      const store = createRateLimitStore('rl:auth', {
        critical: true,
        db: createInMemoryFirestoreMock(),
      });
      expect(store).toBeInstanceOf(FirestoreRateLimitStore);
    });
  });
});
