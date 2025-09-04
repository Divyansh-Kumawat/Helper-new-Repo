import Helper from '../models/Helper';
import { createNotification } from '../controllers/notificationController';
import { io } from '../server';
import { logger } from '../utils/logger';
import { findNearbyHelpers } from './locationService';

// Notify helpers about new service request
export const notifyHelpers = async (booking: any, serviceCategory: string): Promise<number> => {
  try {
    // Find helpers based on service category
    const helpers = await Helper.find({
      helperType: serviceCategory,
      'availability.isAvailable': true,
      verificationStatus: 'approved'
    }).populate('userId', 'name phone');

    let notifiedCount = 0;

    for (const helper of helpers) {
      // Create notification
      const notification = {
        id: Date.now() + Math.random(),
        bookingId: booking._id,
        serviceName: booking.serviceName,
        clientName: booking.userId.name || 'Client',
        location: booking.location.address,
        urgency: booking.urgency,
        estimatedPay: `₹${Math.floor(Math.random() * 500) + 500}-${Math.floor(Math.random() * 1000) + 1000}`,
        helperType: helper.helperType
      };

      // Send real-time notification
      io.to(`helper_${helper.userId._id}`).emit('new_service_request', notification);

      // Create persistent notification
      createNotification(
        helper.userId._id.toString(),
        'booking',
        'New Service Request',
        `New ${booking.serviceName} request in ${booking.location.address}`,
        { bookingId: booking._id, urgency: booking.urgency }
      );

      notifiedCount++;
    }

    logger.info(`Notified ${notifiedCount} helpers for booking ${booking._id}`);
    return notifiedCount;
  } catch (error) {
    logger.error('Notify helpers error:', error);
    return 0;
  }
};

// Notify user about booking updates
export const notifyUser = async (
  userId: string,
  type: string,
  title: string,
  message: string,
  data?: any
): Promise<void> => {
  try {
    // Send real-time notification
    io.to(`user_${userId}`).emit('notification', {
      type,
      title,
      message,
      data,
      timestamp: new Date()
    });

    // Create persistent notification
    createNotification(userId, type as any, title, message, data);

    logger.info(`Notification sent to user ${userId}: ${title}`);
  } catch (error) {
    logger.error('Notify user error:', error);
  }
};

// Notify helper about booking updates
export const notifyHelper = async (
  helperId: string,
  type: string,
  title: string,
  message: string,
  data?: any
): Promise<void> => {
  try {
    const helper = await Helper.findById(helperId).populate('userId');
    if (!helper) return;

    // Send real-time notification
    io.to(`helper_${helper.userId._id}`).emit('notification', {
      type,
      title,
      message,
      data,
      timestamp: new Date()
    });

    // Create persistent notification
    createNotification(helper.userId._id.toString(), type as any, title, message, data);

    logger.info(`Notification sent to helper ${helperId}: ${title}`);
  } catch (error) {
    logger.error('Notify helper error:', error);
  }
};