import { describe, it, expect, vi, beforeEach } from 'vitest';
import { createRequire } from 'module';

const require = createRequire(import.meta.url);
const firebasePath = require.resolve('../config/firebase.js');
const errorsPath = require.resolve('../utils/errors.js');
const categoryPath = require.resolve('../utils/category.js');

function createMockDb(categoriesStore) {
  return {
    collection: vi.fn((name) => {
      if (name !== 'categories') {
        throw new Error(`Unexpected collection: ${name}`);
      }
      return {
        doc: vi.fn((id) => ({
          id,
          get: vi.fn(async () => {
            const data = categoriesStore[id];
            return {
              id,
              exists: Boolean(data),
              data: () => data,
            };
          }),
        })),
      };
    }),
    getAll: vi.fn(async (...refs) =>
      refs.map((ref) => {
        const data = categoriesStore[ref.id];
        return {
          id: ref.id,
          exists: Boolean(data),
          data: () => data,
        };
      })
    ),
  };
}

describe('Category Validation Utils', () => {
  let validateCategoryForUser;
  let validateCategoriesMap;
  let InvalidCategoryError;
  let mockDb;

  const categoriesStore = {
    'cat-food': { userId: 'user-1', name: 'Food & Dining', icon: 'restaurant', type: 'expense' },
    'cat-xss': { userId: 'user-1', name: '<b>Snacks</b> onclick=alert(1)', icon: '<script>x</script>fastfood', type: 'expense' },
    'cat-other': { userId: 'user-2', name: 'Secret Category', icon: 'lock', type: 'expense' },
  };

  beforeEach(() => {
    delete require.cache[categoryPath];
    delete require.cache[errorsPath];
    mockDb = createMockDb(categoriesStore);
    require.cache[firebasePath] = {
      id: firebasePath,
      filename: firebasePath,
      loaded: true,
      exports: { db: mockDb, auth: {}, admin: {} },
    };

    ({ InvalidCategoryError } = require('../utils/errors.js'));
    ({ validateCategoryForUser, validateCategoriesMap } = require('../utils/category.js'));
  });

  it('returns sanitized metadata for an owned category', async () => {
    const result = await validateCategoryForUser('user-1', 'cat-food');
    expect(result).toEqual({
      id: 'cat-food',
      name: 'Food & Dining',
      icon: 'restaurant',
      type: 'expense',
    });
  });

  it('sanitizes HTML tags and inline handlers from stored category metadata', async () => {
    const result = await validateCategoryForUser('user-1', 'cat-xss');
    expect(result.name).toBe('Snacks alert(1)');
    expect(result.icon).toBe('xfastfood');
  });

  it('throws InvalidCategoryError (400) for another user category', async () => {
    await expect(validateCategoryForUser('user-1', 'cat-other')).rejects.toMatchObject({
      name: 'InvalidCategoryError',
      statusCode: 400,
    });
  });

  it('throws InvalidCategoryError (400) for nonexistent or empty categoryId', async () => {
    await expect(validateCategoryForUser('user-1', 'missing-id')).rejects.toBeInstanceOf(InvalidCategoryError);
    await expect(validateCategoryForUser('user-1', '')).rejects.toBeInstanceOf(InvalidCategoryError);
    await expect(validateCategoryForUser('user-1', null)).rejects.toBeInstanceOf(InvalidCategoryError);
  });

  it('batch-validates unique category IDs via db.getAll', async () => {
    const map = await validateCategoriesMap('user-1', ['cat-food', 'cat-food', 'cat-xss']);
    expect(mockDb.getAll).toHaveBeenCalledTimes(1);
    expect(mockDb.getAll.mock.calls[0]).toHaveLength(2);
    expect(map.get('cat-food')?.name).toBe('Food & Dining');
    expect(map.get('cat-xss')?.id).toBe('cat-xss');
  });

  it('throws InvalidCategoryError if any category in batch belongs to another user', async () => {
    await expect(validateCategoriesMap('user-1', ['cat-food', 'cat-other'])).rejects.toBeInstanceOf(
      InvalidCategoryError
    );
  });
});

