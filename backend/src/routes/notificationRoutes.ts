import express from 'express';
import { auth } from '../middleware/auth';
import {
  getUserNotifications,
  markNotificationAsRead,
  markAllNotificationsAsRead,
  deleteNotification
} from '../controllers/notificationController';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Notification routes
router.get('/', getUserNotifications);
router.put('/:notificationId/read', markNotificationAsRead);
router.put('/read-all', markAllNotificationsAsRead);
router.delete('/:notificationId', deleteNotification);

export default router;