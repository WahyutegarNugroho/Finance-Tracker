const crypto = require('crypto');
const logger = require('./logger');

const RATE_LIMIT_COLLECTION = 'rate_limits';

const hashKey = (prefix, key) =>
  crypto.createHash('sha256').update(`${prefix}:${key}`).digest('hex');

/**
 * Distributed express-rate-limit Store backed by Upstash Redis REST API (no extra npm deps)
 */
class UpstashRedisStore {
  constructor({ url, token, prefix = 'rl', fetchFn = globalThis.fetch }) {
    this.baseUrl = String(url).replace(/\/+$/, '');
    this.token = token;
    this.prefix = prefix;
    this.fetchFn = fetchFn;
    this.windowMs = 60 * 1000;
    this.localKeys = false;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  async _pipeline(commands) {
    const res = await this.fetchFn(`${this.baseUrl}/pipeline`, {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${this.token}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(commands),
    });

    if (!res.ok) {
      throw new Error(`Upstash Redis pipeline failed with HTTP ${res.status}`);
    }

    const data = await res.json();
    if (!Array.isArray(data)) {
      throw new Error('Unexpected Upstash Redis pipeline response');
    }
    for (const entry of data) {
      if (entry && entry.error) {
        throw new Error(`Upstash Redis command error: ${entry.error}`);
      }
    }
    return data;
  }

  async increment(key) {
    const fullKey = `${this.prefix}:${key}`;
    const results = await this._pipeline([
      ['INCR', fullKey],
      ['PTTL', fullKey],
    ]);

    const totalHits = Number(results[0]?.result) || 1;
    let ttlMs = Number(results[1]?.result);

    if (totalHits === 1 || !Number.isFinite(ttlMs) || ttlMs < 0) {
      await this._pipeline([['PEXPIRE', fullKey, this.windowMs]]);
      ttlMs = this.windowMs;
    }

    return {
      totalHits,
      resetTime: new Date(Date.now() + ttlMs),
    };
  }

  async decrement(key) {
    const fullKey = `${this.prefix}:${key}`;
    await this._pipeline([['DECR', fullKey]]);
  }

  async resetKey(key) {
    const fullKey = `${this.prefix}:${key}`;
    await this._pipeline([['DEL', fullKey]]);
  }
}

/**
 * Distributed express-rate-limit Store backed by Cloud Firestore transactions
 */
class FirestoreRateLimitStore {
  constructor({ db, prefix = 'rl', collectionName = RATE_LIMIT_COLLECTION }) {
    this.db = db;
    this.prefix = prefix;
    this.collectionName = collectionName;
    this.windowMs = 60 * 1000;
    this.localKeys = false;
  }

  init(options) {
    this.windowMs = options.windowMs;
  }

  _docRef(key) {
    return this.db.collection(this.collectionName).doc(hashKey(this.prefix, key));
  }

  async increment(key) {
    const docRef = this._docRef(key);
    const nowMs = Date.now();

    return this.db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      const data = snap.exists ? snap.data() : null;

      if (!data || !Number.isFinite(data.resetAtMs) || data.resetAtMs <= nowMs) {
        const resetAtMs = nowMs + this.windowMs;
        tx.set(docRef, {
          count: 1,
          resetAtMs,
          expiresAt: new Date(resetAtMs),
        });
        return {
          totalHits: 1,
          resetTime: new Date(resetAtMs),
        };
      }

      const nextCount = (Number(data.count) || 0) + 1;
      tx.update(docRef, { count: nextCount });
      return {
        totalHits: nextCount,
        resetTime: new Date(data.resetAtMs),
      };
    });
  }

  async decrement(key) {
    const docRef = this._docRef(key);
    const nowMs = Date.now();

    await this.db.runTransaction(async (tx) => {
      const snap = await tx.get(docRef);
      if (!snap.exists) return;
      const data = snap.data();
      if (!data || data.resetAtMs <= nowMs) return;
      const nextCount = Math.max(0, (Number(data.count) || 0) - 1);
      tx.update(docRef, { count: nextCount });
    });
  }

  async resetKey(key) {
    await this._docRef(key).delete();
  }
}

let warnedMissingRedis = false;

/**
 * Create an unshared express-rate-limit Store appropriate for the current runtime.
 * - Uses Upstash Redis REST when UPSTASH_REDIS_REST_URL & UPSTASH_REDIS_REST_TOKEN are set.
 * - Falls back to FirestoreRateLimitStore for critical endpoints when Redis is unset.
 * - Returns undefined (express-rate-limit MemoryStore) in test environments or for non-critical global limiter without Redis.
 */
const createRateLimitStore = (prefix, { critical = false, db = null, fetchFn = null } = {}) => {
  if (process.env.NODE_ENV === 'test' && !db && !fetchFn) {
    return undefined;
  }

  const upstashUrl = process.env.UPSTASH_REDIS_REST_URL;
  const upstashToken = process.env.UPSTASH_REDIS_REST_TOKEN;

  if (upstashUrl && upstashToken) {
    return new UpstashRedisStore({
      url: upstashUrl,
      token: upstashToken,
      prefix,
      ...(fetchFn ? { fetchFn } : {}),
    });
  }

  if (critical) {
    const firestoreDb = db || require('../config/firebase').db;
    return new FirestoreRateLimitStore({
      db: firestoreDb,
      prefix,
    });
  }

  if (process.env.NODE_ENV === 'production' && !warnedMissingRedis) {
    warnedMissingRedis = true;
    logger.warn(
      'UPSTASH_REDIS_REST_URL/TOKEN not configured: globalLimiter is using in-memory store (critical limiters use Firestore)'
    );
  }

  return undefined;
};

module.exports = {
  UpstashRedisStore,
  FirestoreRateLimitStore,
  createRateLimitStore,
  hashKey,
};
