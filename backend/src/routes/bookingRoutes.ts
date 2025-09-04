import express from 'express';
import { body } from 'express-validator';
import { auth } from '../middleware/auth';
import {
  createBooking,
  acceptBooking,
  getUserBookings,
  getHelperBookings,
  updateBookingStatus,
  rateBooking,
  cancelBooking
} from '../controllers/bookingController';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Validation rules
const createBookingValidation = [
  body('serviceId').isMongoId().withMessage('Invalid service ID'),
  body('serviceName').trim().notEmpty().withMessage('Service name is required'),
  body('description').trim().isLength({ min: 10 }).withMessage('Description must be at least 10 characters'),
  body('location.address').trim().notEmpty().withMessage('Address is required'),
  body('urgency').isIn(['low', 'medium', 'high', 'emergency']).withMessage('Invalid urgency level')
];

const ratingValidation = [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
  body('review').optional().trim().isLength({ max: 500 }).withMessage('Review must be less than 500 characters')
];
// Routes
router.post('/', createBookingValidation, createBooking);
router.put('/:bookingId/accept', acceptBooking);
router.get('/user', getUserBookings);
router.get('/helper', getHelperBookings);
router.put('/:bookingId/status', updateBookingStatus);
router.put('/:bookingId/rate', ratingValidation, rateBooking);
router.put('/:bookingId/cancel', cancelBooking);

export default router;