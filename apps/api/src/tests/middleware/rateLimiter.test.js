import { describe, it, expect, vi, beforeEach } from 'vitest';
import { ipKeyGenerator } from 'express-rate-limit';

describe('Rate Limiter Middleware', () => {
  beforeEach(() => {
    vi.resetModules();
  });

  it('exports globalLimiter, authLimiter, resetLimiter, batchLimiter', async () => {
    const rateLimiter = await import('../../middleware/rateLimiter.js');
    expect(rateLimiter).toHaveProperty('globalLimiter');
    expect(rateLimiter).toHaveProperty('authLimiter');
    expect(rateLimiter).toHaveProperty('resetLimiter');
    expect(rateLimiter).toHaveProperty('batchLimiter');
  });

  it('globalLimiter is a function (middleware)', async () => {
    const rateLimiter = await import('../../middleware/rateLimiter.js');
    expect(typeof rateLimiter.globalLimiter).toBe('function');
  });

  it('authLimiter has a different instance from globalLimiter', async () => {
    const rateLimiter = await import('../../middleware/rateLimiter.js');
    expect(rateLimiter.globalLimiter).not.toBe(rateLimiter.authLimiter);
  });

  it('userOrIpKeyGenerator scopes authenticated users by uid and falls back to ipKeyGenerator', async () => {
    const { userOrIpKeyGenerator } = await import('../../middleware/rateLimiter.js');

    expect(userOrIpKeyGenerator({ user: { uid: 'uid-123' }, ip: '10.0.0.1' })).toBe('user:uid-123');
    expect(userOrIpKeyGenerator({ ip: '10.0.0.1' })).toBe(ipKeyGenerator('10.0.0.1'));
    expect(userOrIpKeyGenerator({ ip: '2001:db8::1' })).toBe(ipKeyGenerator('2001:db8::1'));
  });

  it('resetLimiter enforces per-user limit regardless of client IP rotation', async () => {
    const { resetLimiter } = await import('../../middleware/rateLimiter.js');

    const runReq = (uid, ip) =>
      new Promise((resolve) => {
        const req = {
          user: { uid },
          ip,
          headers: {},
          app: { get: () => false },
        };
        const res = {
          statusCode: 200,
          setHeader: vi.fn(),
          status(code) {
            this.statusCode = code;
            return this;
          },
          json(body) {
            resolve({ blocked: true, statusCode: this.statusCode, body });
          },
          send(body) {
            resolve({ blocked: true, statusCode: this.statusCode, body });
          },
        };
        resetLimiter(req, res, () => resolve({ blocked: false }));
      });

    const uid = `test-user-${Date.now()}`;
    expect((await runReq(uid, '10.0.0.1')).blocked).toBe(false);
    expect((await runReq(uid, '10.0.0.2')).blocked).toBe(false);
    const third = await runReq(uid, '10.0.0.3');
    expect(third.blocked).toBe(true);
    expect(third.statusCode).toBe(429);
  });
});
