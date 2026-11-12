import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const firebasePath = require.resolve('../config/firebase.js');
const errorsPath = require.resolve('../utils/errors.js');
const categoryPath = require.resolve('../utils/category.js');
const budgetServicePath = require.resolve('../services/budget.service.js');
const transactionServicePath = require.resolve('../services/transaction.service.js');

function createServiceMockDb({ categories = {}, users = {}, budgets = {}, transactions = {} }) {
  const createdBudgets = [];
  const updatedBudgets = [];
  const createdTransactions = [];
  const updatedTransactions = [];
  const batchWrites = [];

  const getStore = (name) => {
    if (name === 'categories') return categories;
    if (name === 'users') return users;
    if (name === 'budgets') return budgets;
    if (name === 'transactions') return transactions;
    return {};
  };

  const makeDocRef = (colName, id) => ({
    id: id || `${colName}-generated-${Math.random().toString(36).slice(2, 8)}`,
    colName,
    get: vi.fn(async () => {
      const store = getStore(colName);
      const data = id ? store[id] : undefined;
      return {
        id,
        exists: Boolean(data),
        data: () => data,
      };
    }),
    update: vi.fn(async (payload) => {
      if (colName === 'budgets') updatedBudgets.push({ id, payload });
      if (colName === 'transactions') updatedTransactions.push({ id, payload });
    }),
  });

  const mockDb = {
    _captures: {
      createdBudgets,
      updatedBudgets,
      createdTransactions,
      updatedTransactions,
      batchWrites,
    },
    collection: vi.fn((colName) => ({
      doc: vi.fn((id) => makeDocRef(colName, id)),
      add: vi.fn(async (payload) => {
        const id = `${colName}-new-${createdTransactions.length + 1}`;
        if (colName === 'transactions') createdTransactions.push({ id, payload });
        return { id };
      }),
      where: vi.fn(() => {
        const queryObj = {
          where: vi.fn(() => queryObj),
          limit: vi.fn(() => queryObj),
          get: vi.fn(async () => ({ empty: true, docs: [] })),
        };
        return queryObj;
      }),
    })),
    getAll: vi.fn(async (...refs) =>
      refs.map((ref) => {
        const store = getStore(ref.colName);
        const data = store[ref.id];
        return {
          id: ref.id,
          exists: Boolean(data),
          data: () => data,
        };
      })
    ),
    runTransaction: vi.fn(async (callback) => {
      const tx = {
        get: vi.fn(async () => ({ empty: true, docs: [] })),
        set: vi.fn((ref, payload) => {
          createdBudgets.push({ id: ref.id, payload });
        }),
      };
      return callback(tx);
    }),
    batch: vi.fn(() => {
      const ops = [];
      return {
        set: vi.fn((ref, payload) => {
          ops.push({ ref, payload });
        }),
        commit: vi.fn(async () => {
          batchWrites.push(ops);
        }),
      };
    }),
  };

  return mockDb;
}

describe('Backend Service Category Security', () => {
  let mockDb;
  let InvalidCategoryError;
  let budgetService;
  let transactionService;

  beforeEach(() => {
    delete require.cache[errorsPath];
    delete require.cache[categoryPath];
    delete require.cache[budgetServicePath];
    delete require.cache[transactionServicePath];

    mockDb = createServiceMockDb({
      categories: {
        'cat-food': { userId: 'user-1', name: 'Food & Dining', icon: 'restaurant', type: 'expense' },
        'cat-travel': { userId: 'user-1', name: 'Travel', icon: 'flight', type: 'expense' },
        'cat-victim': { userId: 'user-2', name: 'Victim Secret', icon: 'lock', type: 'expense' },
      },
      users: {
        'user-1': { currency: 'IDR' },
      },
      budgets: {
        'bud-1': { userId: 'user-1', categoryId: 'cat-food', categoryName: 'Food & Dining', categoryIcon: 'restaurant', limitAmount: 500000, period: 'monthly' },
        'bud-deleted-cat': { userId: 'user-1', categoryId: 'cat-removed', categoryName: 'Legacy Category', categoryIcon: 'category', limitAmount: 300000, period: 'monthly' },
      },
      transactions: {
        'tx-1': { userId: 'user-1', categoryId: 'cat-food', categoryName: 'Food & Dining', categoryIcon: 'restaurant', type: 'expense', amount: 25000 },
      },
    });

    require.cache[firebasePath] = {
      id: firebasePath,
      filename: firebasePath,
      loaded: true,
      exports: { db: mockDb, auth: {}, admin: {} },
    };

    ({ InvalidCategoryError } = require('../utils/errors.js'));
    budgetService = require('../services/budget.service.js');
    transactionService = require('../services/transaction.service.js');
  });

  describe('budget.service', () => {
    it('rejects creating a budget with another user categoryId before opening transaction', async () => {
      await expect(
        budgetService.createBudget('user-1', {
          categoryId: 'cat-victim',
          categoryName: 'Spoofed',
          limitAmount: 100000,
        })
      ).rejects.toBeInstanceOf(InvalidCategoryError);

      expect(mockDb.runTransaction).not.toHaveBeenCalled();
    });

    it('overwrites spoofed categoryName and categoryIcon from DB on createBudget', async () => {
      const created = await budgetService.createBudget('user-1', {
        categoryId: 'cat-food',
        categoryName: '<script>evil()</script>',
        categoryIcon: 'hack_icon',
        limitAmount: 100000,
      });

      expect(created.categoryName).toBe('Food & Dining');
      expect(created.categoryIcon).toBe('restaurant');
      expect(mockDb._captures.createdBudgets[0].payload.categoryName).toBe('Food & Dining');
      expect(mockDb._captures.createdBudgets[0].payload.categoryIcon).toBe('restaurant');
    });

    it('rejects updating a budget to another user categoryId', async () => {
      await expect(
        budgetService.updateBudget('user-1', 'bud-1', {
          categoryId: 'cat-victim',
        })
      ).rejects.toBeInstanceOf(InvalidCategoryError);
    });

    it('ignores spoofed categoryName/categoryIcon on updateBudget and preserves legacy deleted category edits', async () => {
      const updated = await budgetService.updateBudget('user-1', 'bud-deleted-cat', {
        categoryId: 'cat-removed',
        categoryName: 'Spoofed Name',
        categoryIcon: 'spoofed_icon',
        limitAmount: 450000,
      });

      expect(updated.limitAmount).toBe(450000);
      expect(updated.categoryName).toBe('Legacy Category');
      expect(mockDb._captures.updatedBudgets[0].payload).not.toHaveProperty('categoryName');
      expect(mockDb._captures.updatedBudgets[0].payload).not.toHaveProperty('categoryIcon');
    });
  });

  describe('transaction.service', () => {
    it('ignores spoofed categoryName and categoryIcon on createTransaction', async () => {
      const tx = await transactionService.createTransaction('user-1', {
        categoryId: 'cat-food',
        categoryName: 'Fake Category',
        categoryIcon: 'fake_icon',
        type: 'expense',
        amount: 50000,
        note: 'Lunch',
      });

      expect(tx.categoryName).toBe('Food & Dining');
      expect(tx.categoryIcon).toBe('restaurant');
    });

    it('rejects another user categoryId on createTransaction with 400 InvalidCategoryError', async () => {
      await expect(
        transactionService.createTransaction('user-1', {
          categoryId: 'cat-victim',
          categoryName: 'Fake',
          type: 'expense',
          amount: 50000,
        })
      ).rejects.toMatchObject({ name: 'InvalidCategoryError', statusCode: 400 });
    });

    it('refreshes categoryName and categoryIcon from DB when categoryId changes on updateTransaction', async () => {
      const updated = await transactionService.updateTransaction('user-1', 'tx-1', {
        categoryId: 'cat-travel',
        categoryName: 'Spoofed Travel',
        categoryIcon: 'spoof_icon',
      });

      expect(updated.categoryId).toBe('cat-travel');
      expect(updated.categoryName).toBe('Travel');
      expect(updated.categoryIcon).toBe('flight');
    });

    it('ignores spoofed categoryName/categoryIcon when categoryId is unchanged on updateTransaction', async () => {
      const updated = await transactionService.updateTransaction('user-1', 'tx-1', {
        categoryId: 'cat-food',
        categoryName: 'Spoofed Name',
        categoryIcon: 'spoof_icon',
        amount: 30000,
      });

      expect(updated.amount).toBe(30000);
      expect(updated.categoryName).toBe('Food & Dining');
      expect(mockDb._captures.updatedTransactions[0].payload).not.toHaveProperty('categoryName');
    });

    it('validates all categories and uses DB metadata in batchCreateTransactions', async () => {
      const created = await transactionService.batchCreateTransactions('user-1', [
        { categoryId: 'cat-food', categoryName: 'Spoof 1', type: 'expense', amount: 10000 },
        { categoryId: 'cat-travel', categoryName: 'Spoof 2', type: 'expense', amount: 20000 },
      ]);

      expect(created).toHaveLength(2);
      expect(created[0].categoryName).toBe('Food & Dining');
      expect(created[1].categoryName).toBe('Travel');
      expect(created[1].categoryIcon).toBe('flight');

      await expect(
        transactionService.batchCreateTransactions('user-1', [
          { categoryId: 'cat-food', type: 'expense', amount: 10000 },
          { categoryId: 'cat-victim', type: 'expense', amount: 20000 },
        ])
      ).rejects.toBeInstanceOf(InvalidCategoryError);
    });
  });
});

