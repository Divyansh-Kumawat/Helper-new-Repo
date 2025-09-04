import { Request, Response } from 'express';
import { logger } from '../utils/logger';

interface Notification {
  id: string;
  type: 'booking' | 'payment' | 'system';
  title: string;
  message: string;
  data?: any;
  isRead: boolean;
  createdAt: Date;
}

// In-memory notification store (in production, use Redis or database)
const userNotifications: Map<string, Notification[]> = new Map();

// Get user notifications
export const getUserNotifications = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId!;
    const { page = 1, limit = 20, unreadOnly = false } = req.query;

    let notifications = userNotifications.get(userId) || [];

    if (unreadOnly === 'true') {
      notifications = notifications.filter(n => !n.isRead);
    }

    // Sort by creation date (newest first)
    notifications.sort((a, b) => new Date(b.createdAt).getTime() - new Date(a.createdAt).getTime());

    // Paginate
    const startIndex = (Number(page) - 1) * Number(limit);
    const paginatedNotifications = notifications.slice(startIndex, startIndex + Number(limit));

    const unreadCount = notifications.filter(n => !n.isRead).length;

    res.json({
      notifications: paginatedNotifications,
      unreadCount,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: notifications.length,
        hasMore: startIndex + Number(limit) < notifications.length
      }
    });
  } catch (error) {
    logger.error('Get user notifications error:', error);
    res.status(500).json({ message: 'Server error fetching notifications' });
  }
};

// Mark notification as read
export const markNotificationAsRead = async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user?.userId!;

    const notifications = userNotifications.get(userId) || [];
    const notification = notifications.find(n => n.id === notificationId);

    if (!notification) {
      return res.status(404).json({ message: 'Notification not found' });
    }

    notification.isRead = true;
    userNotifications.set(userId, notifications);

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    logger.error('Mark notification as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Mark all notifications as read
export const markAllNotificationsAsRead = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId!;

    const notifications = userNotifications.get(userId) || [];
    notifications.forEach(n => n.isRead = true);
    userNotifications.set(userId, notifications);

    res.json({ message: 'All notifications marked as read' });
  } catch (error) {
    logger.error('Mark all notifications as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Create notification (internal function)
export const createNotification = (
  userId: string,
  type: 'booking' | 'payment' | 'system',
  title: string,
  message: string,
  data?: any
) => {
  try {
    const notification: Notification = {
      id: Date.now().toString() + Math.random().toString(36).substr(2, 9),
      type,
      title,
      message,
      data,
      isRead: false,
      createdAt: new Date()
    };

    const userNotifs = userNotifications.get(userId) || [];
    userNotifs.unshift(notification); // Add to beginning
    
    // Keep only last 100 notifications per user
    if (userNotifs.length > 100) {
      userNotifs.splice(100);
    }
    
    userNotifications.set(userId, userNotifs);

    logger.info(`Notification created for user ${userId}: ${title}`);
    return notification;
  } catch (error) {
    logger.error('Create notification error:', error);
  }
};

// Delete notification
export const deleteNotification = async (req: Request, res: Response) => {
  try {
    const { notificationId } = req.params;
    const userId = req.user?.userId!;

    const notifications = userNotifications.get(userId) || [];
    const filteredNotifications = notifications.filter(n => n.id !== notificationId);
    
    userNotifications.set(userId, filteredNotifications);

    res.json({ message: 'Notification deleted successfully' });
  } catch (error) {
    logger.error('Delete notification error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};