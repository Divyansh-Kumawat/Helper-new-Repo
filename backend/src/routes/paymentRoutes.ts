import express from 'express';
import { body } from 'express-validator';
import { auth } from '../middleware/auth';
import {
  createPaymentIntent,
  handlePaymentWebhook,
  processWalletPayment
} from '../controllers/paymentController';

const router = express.Router();

// Validation rules
const paymentValidation = [
  body('bookingId').isMongoId().withMessage('Invalid booking ID'),
  body('amount').isNumeric().withMessage('Amount must be a number')
];

// Payment routes
router.post('/create-intent', auth, paymentValidation, createPaymentIntent);
router.post('/wallet-payment', auth, paymentValidation, processWalletPayment);
router.post('/webhook', express.raw({ type: 'application/json' }), handlePaymentWebhook);
export default router;