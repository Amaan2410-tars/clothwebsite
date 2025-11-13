import { Router } from 'express';
import { authenticate, AuthRequest } from '../middleware/auth';
import { paymentRateLimiter } from '../middleware/rateLimiter';
import {
  createPayment,
  verifyPayment,
  handlePaymentWebhook,
} from '../controllers/payments';

const router = Router();

// Webhook doesn't need auth (uses signature verification)
router.post('/webhook', handlePaymentWebhook);

router.use(authenticate);
router.use(paymentRateLimiter);

router.post('/create', createPayment);
router.post('/verify', verifyPayment);

export default router;

