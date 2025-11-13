import { Router } from 'express';
import { body, validationResult } from 'express-validator';
import { requestOTP, verifyOTP, login, register } from '../controllers/auth';
import { authRateLimiter } from '../middleware/rateLimiter';

const router = Router();

// Request OTP
router.post(
  '/otp',
  authRateLimiter,
  [
    body('phone')
      .isMobilePhone('en-IN')
      .withMessage('Valid Indian phone number required'),
  ],
  requestOTP
);

// Verify OTP and get JWT
router.post(
  '/verify',
  authRateLimiter,
  [
    body('phone').isMobilePhone('en-IN'),
    body('otp').isLength({ min: 4, max: 6 }).isNumeric(),
  ],
  verifyOTP
);

// Email/Password login
router.post(
  '/login',
  authRateLimiter,
  [
    body('email').isEmail().optional(),
    body('phone').isMobilePhone('en-IN').optional(),
    body('password').isLength({ min: 6 }),
  ],
  login
);

// Register with email/password
router.post(
  '/register',
  authRateLimiter,
  [
    body('name').trim().isLength({ min: 2, max: 255 }),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
  ],
  register
);

export default router;

