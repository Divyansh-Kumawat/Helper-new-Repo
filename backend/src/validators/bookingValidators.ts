import { body } from 'express-validator';

export const createBookingValidation = [
  body('serviceId')
    .isMongoId()
    .withMessage('Invalid service ID'),
  
  body('serviceName')
    .trim()
    .notEmpty()
    .withMessage('Service name is required'),
  
  body('description')
    .trim()
    .isLength({ min: 10, max: 1000 })
    .withMessage('Description must be between 10-1000 characters'),
  
  body('location.address')
    .trim()
    .notEmpty()
    .withMessage('Address is required'),
  
  body('urgency')
    .isIn(['low', 'medium', 'high', 'emergency'])
    .withMessage('Invalid urgency level'),
  
  body('scheduledDate')
    .optional()
    .isISO8601()
    .withMessage('Invalid date format')
];

export const updateBookingStatusValidation = [
  body('status')
    .isIn(['pending', 'accepted', 'in_progress', 'completed', 'cancelled'])
    .withMessage('Invalid status'),
  
  body('finalAmount')
    .optional()
    .isNumeric()
    .withMessage('Final amount must be a number')
];

export const rateBookingValidation = [
  body('rating')
    .isInt({ min: 1, max: 5 })
    .withMessage('Rating must be between 1 and 5'),
  
  body('review')
    .optional()
    .trim()
    .isLength({ max: 500 })
    .withMessage('Review must be less than 500 characters')
];