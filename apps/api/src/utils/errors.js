class DuplicateBudgetError extends Error {
  constructor(message) {
    super(message);
    this.name = 'DuplicateBudgetError';
  }
}

class InvalidCategoryError extends Error {
  constructor(message = 'Invalid categoryId for user.') {
    super(message);
    this.name = 'InvalidCategoryError';
    this.statusCode = 400;
  }
}

module.exports = { DuplicateBudgetError, InvalidCategoryError };
