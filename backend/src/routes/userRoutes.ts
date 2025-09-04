import express from 'express';
import { auth, requireRole } from '../middleware/auth';
import {
  getUserProfile,
  updateUserProfile,
  getUserWallet,
  updateWalletBalance,
  getUserDashboardStats
} from '../controllers/userController';

const router = express.Router();

// All routes require authentication
router.use(auth);
router.use(requireRole(['user']));

// User routes
router.get('/profile', getUserProfile);
router.put('/profile', updateUserProfile);
router.get('/wallet', getUserWallet);
router.put('/wallet', updateWalletBalance);
router.get('/dashboard', getUserDashboardStats);

export default router;