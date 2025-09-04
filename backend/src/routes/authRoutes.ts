import express from 'express';
import { body } from 'express-validator';
import {
  registerUser,
  registerHelper,
  login,
  getCurrentUser
} from '../controllers/authController';
import { auth } from '../middleware/auth';
import { uploadDocuments } from '../middleware/upload';
import { authLimiter } from '../middleware/rateLimiter';
import { handleValidationErrors, sanitizeInput } from '../middleware/validation';

const router = express.Router();
// Validation rules
const userValidation = [
  body('name').trim().isLength({ min: 2, max: 50 }).withMessage('Name must be between 2-50 characters'),
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('phone').isMobilePhone('en-IN').withMessage('Please provide a valid Indian phone number'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters long')
];

const helperValidation = [
  ...userValidation,
  body('helperType').isIn(['professional', 'casual']).withMessage('Invalid helper type'),
  body('address').trim().isLength({ min: 10 }).withMessage('Address must be at least 10 characters'),
  body('aadharNumber').isLength({ min: 12, max: 12 }).withMessage('Aadhar number must be 12 digits'),
  body('profession').optional().trim().isLength({ min: 2 }).withMessage('Profession must be at least 2 characters')
];

const loginValidation = [
  body('email').isEmail().normalizeEmail().withMessage('Please provide a valid email'),
  body('password').notEmpty().withMessage('Password is required')
];

// Routes
router.post('/register/user', authLimiter, sanitizeInput, userValidation, handleValidationErrors, registerUser);
router.post('/register/helper', authLimiter, uploadDocuments, sanitizeInput, helperValidation, handleValidationErrors, registerHelper);
router.post('/login', authLimiter, sanitizeInput, loginValidation, handleValidationErrors, login);
router.get('/me', auth, getCurrentUser);

export default router;