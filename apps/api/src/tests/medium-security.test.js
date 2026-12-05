import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const firebasePath = require.resolve('../config/firebase.js');
const categoryUtilsPath = require.resolve('../utils/category.js');
const categoryServicePath = require.resolve('../services/category.service.js');
const userServicePath = require.resolve('../services/user.service.js');
const authRoutesPath = require.resolve('../routes/auth.routes.js');
const authServicePath = require.resolve('../services/auth.service.js');
const cachePath = require.resolve('../utils/cache.js');

function createMediumMockDb({ categories = {}, users = {}, transactions = [], budgets = [] }) {
  const batchUpdates = [];
  const addedCategories = [];
  const updatedUsers = [];
  const deletedDocs = [];

  const getRows = (colName) => {
    if (colName === 'transactions') return transactions;
    if (colName === 'budgets') return budgets;
    return [];
  };

  const makeWhereChain = (colName, filters = []) => ({
    where: vi.fn((field, _op, value) => makeWhereChain(colName, [...filters, { field, value }])),
    limit: vi.fn((n) => makeWhereChain(colName, [...filters, { limit: n }])),
    get: vi.fn(async () => {
      const limitEntry = filters.find((f) => f.limit !== undefined);
      const eqFilters = filters.filter((f) => f.field !== undefined);
      let matched = getRows(colName).filter((row) =>
        eqFilters.every((f) => row[f.field] === f.value)
      );
      if (limitEntry) matched = matched.slice(0, limitEntry.limit);
      return {
        empty: matched.length === 0,
        docs: matched.map((row) => ({
          id: row.id,
          ref: { colName, id: row.id },
          data: () => row,
        })),
      };
    }),
  });

  return {
    _captures: { batchUpdates, addedCategories, updatedUsers, deletedDocs },
    collection: vi.fn((colName) => ({
      doc: vi.fn((id) => ({
        id,
        get: vi.fn(async () => {
          const store = colName === 'categories' ? categories : colName === 'users' ? users : {};
          const data = store[id];
          return {
            id,
            exists: Boolean(data),
            data: () => data,
          };
        }),
        update: vi.fn(async (payload) => {
          if (colName === 'users') {
            updatedUsers.push({ id, payload });
            users[id] = { ...(users[id] || {}), ...payload };
          }
          if (colName === 'categories' && categories[id]) {
            categories[id] = { ...categories[id], ...payload };
          }
        }),
        delete: vi.fn(async () => {
          deletedDocs.push({ colName, id });
        }),
      })),
      add: vi.fn(async (payload) => {
        const id = `${colName}-new-${addedCategories.length + 1}`;
        addedCategories.push({ id, payload });
        return { id };
      }),
      where: vi.fn((field, _op, value) => makeWhereChain(colName, [{ field, value }])),
    })),
    batch: vi.fn(() => {
      const ops = [];
      return {
        update: vi.fn((ref, payload) => {
          ops.push({ ref, payload });
        }),
        commit: vi.fn(async () => {
          batchUpdates.push(...ops);
        }),
      };
    }),
  };
}

describe('Medium Security Hardening', () => {
  let mockDb;
  let isSafeHttpUrl;
  let sanitizeAttachments;
  let categoryService;
  let userService;

  beforeEach(() => {
    delete require.cache[categoryUtilsPath];
    delete require.cache[categoryServicePath];
    delete require.cache[userServicePath];
    delete require.cache[cachePath];

    mockDb = createMediumMockDb({
      categories: {
        'cat-owned': { userId: 'user-1', name: 'Dining', icon: 'restaurant', type: 'expense' },
        'cat-with-budget': { userId: 'user-1', name: 'Travel', icon: 'flight', type: 'expense' },
      },
      users: {
        'user-1': { displayName: 'Alice', currency: 'IDR' },
      },
      transactions: [
        { id: 'tx-1', userId: 'user-1', categoryId: 'cat-owned', categoryName: 'Dining', categoryIcon: 'restaurant' },
      ],
      budgets: [
        { id: 'bud-1', userId: 'user-1', categoryId: 'cat-owned', categoryName: 'Dining', categoryIcon: 'restaurant' },
        { id: 'bud-2', userId: 'user-1', categoryId: 'cat-with-budget', categoryName: 'Travel', categoryIcon: 'flight' },
      ],
    });

    require.cache[firebasePath] = {
      id: firebasePath,
      filename: firebasePath,
      loaded: true,
      exports: { db: mockDb, auth: {}, admin: {} },
    };

    ({ isSafeHttpUrl, sanitizeAttachments } = require('../utils/category.js'));
    categoryService = require('../services/category.service.js');
    userService = require('../services/user.service.js');
  });

  describe('Auth registration password policy', () => {
    it('rejects weak passwords lacking complexity and accepts strong passwords', async () => {
      delete require.cache[authRoutesPath];
      require.cache[authServicePath] = {
        id: authServicePath,
        filename: authServicePath,
        loaded: true,
        exports: {
          registerUser: vi.fn(async (email, _pw, displayName) => ({ uid: 'u-1', email, displayName })),
          handleGoogleSignIn: vi.fn(),
          getUserProfile: vi.fn(),
        },
      };

      const authRoutes = require('../routes/auth.routes.js');
      const registerLayer = authRoutes.stack.find(
        (layer) => layer.route && layer.route.path === '/register'
      );
      const validateMiddleware = registerLayer.route.stack[1].handle;

      const runWithPassword = async (password) => {
        const req = {
          body: { email: 'user@example.com', password, displayName: 'Test User' },
        };
        const res = {
          statusCode: 200,
          status(code) {
            this.statusCode = code;
            return this;
          },
          json(body) {
            this.body = body;
            return this;
          },
        };
        let passed = false;
        await validateMiddleware(req, res, () => {
          passed = true;
        });
        return { passed, res };
      };

      expect((await runWithPassword('12345678')).passed).toBe(false);
      expect((await runWithPassword('Password1')).passed).toBe(false);
      expect((await runWithPassword('password1!')).passed).toBe(false);
      expect((await runWithPassword('PASSWORD1!')).passed).toBe(false);
      expect((await runWithPassword('Pass1!')).passed).toBe(false);
      expect((await runWithPassword('StrongPass1!')).passed).toBe(true);
    });
  });

  describe('URL & attachment sanitization', () => {
    it('only allows http and https URLs', () => {
      expect(isSafeHttpUrl('https://example.com/receipt.png')).toBe(true);
      expect(isSafeHttpUrl('http://localhost:3000/file.pdf')).toBe(true);
      expect(isSafeHttpUrl('javascript:alert(1)')).toBe(false);
      expect(isSafeHttpUrl('data:text/html,<script>alert(1)</script>')).toBe(false);
      expect(isSafeHttpUrl('ftp://example.com/file')).toBe(false);
      expect(isSafeHttpUrl('')).toBe(false);
    });

    it('sanitizes attachment metadata and rejects dangerous URLs or >20 items', () => {
      const cleaned = sanitizeAttachments([
        { name: '<b>receipt.pdf</b>', url: 'https://cdn.example.com/r.pdf', type: 'application/pdf onclick=x' },
      ]);
      expect(cleaned).toEqual([
        { name: 'receipt.pdf', url: 'https://cdn.example.com/r.pdf', type: 'application/pdf x' },
      ]);

      expect(() =>
        sanitizeAttachments([{ name: 'bad', url: 'javascript:alert(1)' }])
      ).toThrow();

      const tooMany = Array.from({ length: 21 }, (_, i) => ({
        name: `f-${i}`,
        url: `https://example.com/${i}`,
      }));
      expect(() => sanitizeAttachments(tooMany)).toThrow('Maximum 20');
    });
  });

  describe('User profile sanitization', () => {
    it('sanitizes displayName and validates photoURL protocol', async () => {
      const updated = await userService.updateProfile('user-1', {
        displayName: '<script>alert(1)</script>Alice',
        photoURL: 'https://lh3.googleusercontent.com/avatar.png',
      });

      expect(updated.displayName).toBe('alert(1)Alice');
      expect(updated.photoURL).toBe('https://lh3.googleusercontent.com/avatar.png');

      await expect(
        userService.updateProfile('user-1', { photoURL: 'javascript:alert(1)' })
      ).rejects.toMatchObject({ statusCode: 400 });

      await expect(
        userService.updateProfile('user-1', { displayName: '<script></script>' })
      ).rejects.toMatchObject({ statusCode: 400 });
    });
  });

  describe('Category sanitization & budget referential integrity', () => {
    it('sanitizes category name and icon on create', async () => {
      const created = await categoryService.createCategory('user-1', {
        name: '<b>Groceries</b>',
        icon: '<svg>shopping_cart</svg>',
        type: 'expense',
      });

      expect(created.name).toBe('Groceries');
      expect(created.icon).toBe('shopping_cart');
    });

    it('syncs updated categoryName and categoryIcon to both transactions and budgets', async () => {
      await categoryService.updateCategory('user-1', 'cat-owned', {
        name: 'Restaurants',
        icon: 'local_dining',
      });

      const updatedCollections = mockDb._captures.batchUpdates.map((u) => u.ref.colName);
      expect(updatedCollections).toContain('transactions');
      expect(updatedCollections).toContain('budgets');
    });

    it('blocks deleting a category that still has active budgets', async () => {
      const res = await categoryService.deleteCategory('user-1', 'cat-with-budget');
      expect(res.success).toBe(false);
      expect(res.reason).toBe('has_budgets');
      expect(mockDb._captures.deletedDocs).toHaveLength(0);
    });
  });
});
