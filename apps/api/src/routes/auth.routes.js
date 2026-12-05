const express = require('express');
const { body } = require('express-validator');
const { validate } = require('../middleware/validate');
const authService = require('../services/auth.service');
const response = require('../utils/response');
const { authenticate } = require('../middleware/auth');
const { authLimiter } = require('../middleware/rateLimiter');

const router = express.Router();

const PASSWORD_POLICY_REGEX = /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[^A-Za-z0-9]).+$/;
const PASSWORD_POLICY_MSG =
  'Password must be at least 8 characters with uppercase, lowercase, number, and special character.';

/**
 * POST /api/auth/register
 * Register a new user with email and password
 */
router.post(
  '/register',
  authLimiter,
  validate([
    body('email').isEmail().withMessage('Valid email is required'),
    body('password')
      .isLength({ min: 8, max: 128 })
      .withMessage(PASSWORD_POLICY_MSG)
      .matches(PASSWORD_POLICY_REGEX)
      .withMessage(PASSWORD_POLICY_MSG),
    body('displayName')
      .notEmpty()
      .trim()
      .isLength({ max: 100 })
      .withMessage('Display name is required (max 100 characters)'),
  ]),
  async (req, res, next) => {
    try {
      const { email, password, displayName } = req.body;
      const user = await authService.registerUser(email, password, displayName);
      return response.created(res, user, 'User registered successfully.');
    } catch (error) {
      if (error.code === 'auth/email-already-exists') {
        return response.error(res, 'Email already in use.', 409);
      }
      if (error.code === 'auth/invalid-password') {
        return response.error(res, 'Password does not meet requirements.', 400);
      }
      return next(error);
    }
  }
);

/**
 * POST /api/auth/google
 * Handle Google Sign-In (called after frontend Firebase Google auth)
 * Frontend sends the user info after successful Google sign-in
 */
router.post(
  '/google',
  authLimiter,
  authenticate,
  async (req, res, next) => {
    try {
      const { uid, email, name, picture } = req.user;
      const user = await authService.handleGoogleSignIn(uid, email, name, picture);
      return response.success(res, user, 'Google sign-in successful.');
    } catch (error) {
      next(error);
    }
  }
);

/**
 * GET /api/auth/me
 * Get current authenticated user profile
 */
router.get('/me', authenticate, async (req, res, next) => {
  try {
    const profile = await authService.getUserProfile(req.user.uid);

    if (!profile) {
      return response.notFound(res, 'User profile');
    }

    return response.success(res, profile);
  } catch (error) {
    next(error);
  }
});

module.exports = router;
