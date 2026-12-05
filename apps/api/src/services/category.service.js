const { db } = require('../config/firebase');
const { serializeDoc, now, BATCH_LIMIT } = require('../utils/firestore');
const { sanitizeInput } = require('../utils/category');
const cache = require('../utils/cache');

const COLLECTION = 'categories';

/**
 * Get all categories for a user (including defaults)
 */
const getCategories = async (userId) => {
  const cacheKey = `categories:${userId}`;
  const cached = cache.get(cacheKey);
  if (cached) return cached;

  const snapshot = await db
    .collection(COLLECTION)
    .where('userId', '==', userId)
    .get();

  const categories = snapshot.docs
    .map((doc) => serializeDoc(doc))
    .sort((a, b) => (a.name || '').localeCompare(b.name || ''));

  cache.set(cacheKey, categories, 60 * 1000);
  return categories;
};

/**
 * Create a new category
 */
const createCategory = async (userId, data) => {
  const cleanName = sanitizeInput(data.name).slice(0, 60);
  if (!cleanName) {
    const err = new Error('Category name is required.');
    err.statusCode = 400;
    throw err;
  }
  const cleanIcon = sanitizeInput(data.icon || 'category').slice(0, 60) || 'category';

  const categoryData = {
    userId,
    name: cleanName,
    icon: cleanIcon,
    color: data.color || '#4648d4',
    type: data.type || 'expense',
    isDefault: false,
    createdAt: now(),
    updatedAt: now(),
  };

  const docRef = await db.collection(COLLECTION).add(categoryData);
  cache.del(`categories:${userId}`);

  return { id: docRef.id, ...categoryData };
};

const syncDenormalizedCategory = async (collectionName, userId, categoryId, updatePayload) => {
  const snapshot = await db
    .collection(collectionName)
    .where('userId', '==', userId)
    .where('categoryId', '==', categoryId)
    .limit(2000)
    .get();

  if (snapshot.empty) return;

  const batchPromises = [];
  for (let i = 0; i < snapshot.docs.length; i += BATCH_LIMIT) {
    const batch = db.batch();
    const chunk = snapshot.docs.slice(i, i + BATCH_LIMIT);
    chunk.forEach((targetDoc) => {
      batch.update(targetDoc.ref, updatePayload);
    });
    batchPromises.push(batch.commit());
  }
  await Promise.all(batchPromises);
};

/**
 * Update a category
 * Also updates denormalized categoryName/categoryIcon in related transactions and budgets
 */
const updateCategory = async (userId, categoryId, data) => {
  const doc = await db.collection(COLLECTION).doc(categoryId).get();

  if (!doc.exists || doc.data().userId !== userId) {
    return null;
  }

  const allowedFields = ['name', 'icon', 'color', 'type'];
  const updateData = {};

  for (const field of allowedFields) {
    if (data[field] !== undefined) {
      if (field === 'name') {
        const cleanName = sanitizeInput(data[field]).slice(0, 60);
        if (!cleanName) {
          const err = new Error('Category name cannot be empty.');
          err.statusCode = 400;
          throw err;
        }
        updateData[field] = cleanName;
      } else if (field === 'icon') {
        updateData[field] = sanitizeInput(data[field]).slice(0, 60) || 'category';
      } else {
        updateData[field] = data[field];
      }
    }
  }

  updateData.updatedAt = now();

  await db.collection(COLLECTION).doc(categoryId).update(updateData);
  cache.del(`categories:${userId}`);

  // Update denormalized data in transactions and budgets if name or icon changed
  if (updateData.name || updateData.icon) {
    const denormUpdate = {};
    if (updateData.name) denormUpdate.categoryName = updateData.name;
    if (updateData.icon) denormUpdate.categoryIcon = updateData.icon;

    await Promise.all([
      syncDenormalizedCategory('transactions', userId, categoryId, denormUpdate),
      syncDenormalizedCategory('budgets', userId, categoryId, denormUpdate),
    ]);
  }

  // Return constructed object instead of re-fetching (saves 1 read)
  return { id: categoryId, ...doc.data(), ...updateData, updatedAt: new Date() };
};

/**
 * Delete a category (with check for associated transactions and budgets)
 */
const deleteCategory = async (userId, categoryId) => {
  const doc = await db.collection(COLLECTION).doc(categoryId).get();

  if (!doc.exists || doc.data().userId !== userId) {
    return { success: false, reason: 'not_found' };
  }

  // Check if any transactions or budgets use this category
  const [txSnapshot, budgetSnapshot] = await Promise.all([
    db
      .collection('transactions')
      .where('userId', '==', userId)
      .where('categoryId', '==', categoryId)
      .limit(1)
      .get(),
    db
      .collection('budgets')
      .where('userId', '==', userId)
      .where('categoryId', '==', categoryId)
      .limit(1)
      .get(),
  ]);

  if (!txSnapshot.empty) {
    return {
      success: false,
      reason: 'has_transactions',
      message: 'Cannot delete category with existing transactions. Delete or reassign transactions first.',
    };
  }

  if (!budgetSnapshot.empty) {
    return {
      success: false,
      reason: 'has_budgets',
      message: 'Cannot delete category with existing budgets. Delete associated budgets first.',
    };
  }

  await db.collection(COLLECTION).doc(categoryId).delete();
  cache.del(`categories:${userId}`);

  return { success: true };
};

module.exports = {
  getCategories,
  createCategory,
  updateCategory,
  deleteCategory,
};
