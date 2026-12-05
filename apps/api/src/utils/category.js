const { db } = require('../config/firebase');
const { InvalidCategoryError } = require('./errors');

const CATEGORIES_COLLECTION = 'categories';

/**
 * Strip HTML tags, inline event handlers, and javascript: URIs from user text
 */
const sanitizeInput = (str) => {
  if (typeof str !== 'string') return '';
  return str
    .replace(/<[^>]*>/g, '')
    .replace(/javascript:/gi, '')
    .replace(/on\w+=/gi, '')
    .trim()
    .slice(0, 1000);
};

const formatVerifiedCategory = (catDoc, userId, options = {}) => {
  if (!catDoc.exists || catDoc.data().userId !== userId) {
    throw new InvalidCategoryError('Invalid categoryId for user.');
  }

  const catData = catDoc.data();
  const type = catData.type || 'expense';

  if (options.allowedTypes && !options.allowedTypes.includes(type)) {
    throw new InvalidCategoryError('Category type is not valid for this operation.');
  }

  return {
    id: catDoc.id,
    name: sanitizeInput(catData.name) || 'Category',
    icon: sanitizeInput(catData.icon) || 'category',
    type,
  };
};

/**
 * Verify a category exists and belongs to the given user, returning sanitized metadata
 */
const validateCategoryForUser = async (userId, categoryId, options = {}) => {
  if (typeof categoryId !== 'string' || !categoryId.trim()) {
    throw new InvalidCategoryError('Invalid categoryId for user.');
  }

  const catDoc = await db.collection(CATEGORIES_COLLECTION).doc(categoryId).get();
  return formatVerifiedCategory(catDoc, userId, options);
};

/**
 * Batch-verify multiple categoryIds for a user with a single db.getAll call
 */
const validateCategoriesMap = async (userId, categoryIds, options = {}) => {
  for (const id of categoryIds) {
    if (typeof id !== 'string' || !id.trim()) {
      throw new InvalidCategoryError('Invalid categoryId for user.');
    }
  }

  const uniqueIds = [...new Set(categoryIds)];
  const categoryMap = new Map();

  if (uniqueIds.length === 0) {
    return categoryMap;
  }

  const refs = uniqueIds.map((id) => db.collection(CATEGORIES_COLLECTION).doc(id));
  const docs = await db.getAll(...refs);

  docs.forEach((catDoc) => {
    const verified = formatVerifiedCategory(catDoc, userId, options);
    categoryMap.set(verified.id, verified);
  });

  if (categoryMap.size !== uniqueIds.length) {
    throw new InvalidCategoryError('Invalid categoryId for user.');
  }

  return categoryMap;
};

const isSafeHttpUrl = (value) => {
  if (typeof value !== 'string') return false;
  const trimmed = value.trim();
  if (!trimmed || trimmed.length > 2048) return false;
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === 'http:' || parsed.protocol === 'https:';
  } catch {
    return false;
  }
};

const createBadRequestError = (message) => {
  const err = new Error(message);
  err.statusCode = 400;
  return err;
};

const sanitizeAttachments = (attachments) => {
  if (attachments === undefined || attachments === null) return [];
  if (!Array.isArray(attachments)) {
    throw createBadRequestError('Attachments must be an array.');
  }
  if (attachments.length > 20) {
    throw createBadRequestError('Maximum 20 attachments allowed.');
  }

  return attachments.map((item) => {
    if (!item || typeof item !== 'object' || !isSafeHttpUrl(item.url)) {
      throw createBadRequestError('Each attachment must include a valid http or https URL.');
    }
    return {
      name: sanitizeInput(item.name || '').slice(0, 200),
      url: item.url.trim(),
      type: sanitizeInput(item.type || '').slice(0, 100),
    };
  });
};

module.exports = {
  sanitizeInput,
  isSafeHttpUrl,
  sanitizeAttachments,
  validateCategoryForUser,
  validateCategoriesMap,
};

