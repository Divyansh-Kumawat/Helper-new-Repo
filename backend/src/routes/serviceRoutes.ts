import express from 'express';
import { body } from 'express-validator';
import { auth, requireRole } from '../middleware/auth';
import {
  getAllServices,
  getServiceById,
  createService,
  updateService,
  deleteService
} from '../controllers/serviceController';

const router = express.Router();

// Validation rules
const createServiceValidation = [
  body('name').trim().notEmpty().withMessage('Service name is required'),
  body('category').isIn(['professional', 'casual']).withMessage('Invalid category'),
  body('description').trim().notEmpty().withMessage('Description is required'),
  body('basePrice.min').isNumeric().withMessage('Minimum price must be a number'),
  body('basePrice.max').isNumeric().withMessage('Maximum price must be a number'),
  body('duration').isNumeric().withMessage('Duration must be a number')
];

// Public routes
router.get('/', getAllServices);
router.get('/:id', getServiceById);

// Admin routes (require authentication and admin role)
router.post('/', auth, requireRole(['admin']), createServiceValidation, createService);
router.put('/:id', auth, requireRole(['admin']), updateService);
router.delete('/:id', auth, requireRole(['admin']), deleteService);

export default router;