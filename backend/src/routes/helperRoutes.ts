import express from 'express';
import { auth, requireRole } from '../middleware/auth';
import {
  getHelperProfile,
  updateHelperProfile,
  updateAvailability,
  getHelperEarnings,
  getHelperDashboardStats,
  getNearbyRequests
} from '../controllers/helperController';

const router = express.Router();

// All routes require authentication as helper
router.use(auth);
router.use(requireRole(['helper']));

// Helper routes
router.get('/profile', getHelperProfile);
router.put('/profile', updateHelperProfile);
router.put('/availability', updateAvailability);
router.get('/earnings', getHelperEarnings);
router.get('/dashboard', getHelperDashboardStats);
router.get('/nearby-requests', getNearbyRequests);

export default router;