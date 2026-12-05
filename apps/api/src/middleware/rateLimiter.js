const rateLimit = require('express-rate-limit');
const { ipKeyGenerator } = require('express-rate-limit');
const { createRateLimitStore } = require('../utils/rateLimitStore');

const userOrIpKeyGenerator = (req) => {
  if (req.user && typeof req.user.uid === 'string' && req.user.uid) {
    return `user:${req.user.uid}`;
  }
  return ipKeyGenerator(req.ip || '127.0.0.1');
};

const globalLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRateLimitStore('rl:global'),
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Too many requests, please try again later.',
  },
});

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 5,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  store: createRateLimitStore('rl:auth', { critical: true }),
  message: {
    success: false,
    error: 'Too Many Attempts',
    message: 'Too many login attempts, please try again later.',
  },
});

const resetLimiter = rateLimit({
  windowMs: 60 * 60 * 1000,
  max: 2,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  keyGenerator: userOrIpKeyGenerator,
  store: createRateLimitStore('rl:reset', { critical: true }),
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Reset data limited to 2 attempts per hour.',
  },
});

const batchLimiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 10,
  standardHeaders: true,
  legacyHeaders: false,
  passOnStoreError: true,
  keyGenerator: userOrIpKeyGenerator,
  store: createRateLimitStore('rl:batch', { critical: true }),
  message: {
    success: false,
    error: 'Too Many Requests',
    message: 'Batch operations limited to 10 requests per 15 minutes.',
  },
});

module.exports = { globalLimiter, authLimiter, resetLimiter, batchLimiter, userOrIpKeyGenerator };
