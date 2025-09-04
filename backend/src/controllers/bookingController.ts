import { Request, Response } from 'express';
import { validationResult } from 'express-validator';
import Booking from '../models/Booking';
import Service from '../models/Service';
import Helper from '../models/Helper';
import Chat from '../models/Chat';
import { logger } from '../utils/logger';
import { notifyHelpers, notifyUser, notifyHelper } from '../services/notificationService';
import { sendEmail } from '../services/emailService';
import { io } from '../server';

// Create booking
export const createBooking = async (req: Request, res: Response) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const {
      serviceId,
      serviceName,
      description,
      location,
      urgency,
      scheduledDate
    } = req.body;

    const userId = req.user?.userId;

    // Verify service exists
    const service = await Service.findById(serviceId);
    if (!service) {
      return res.status(404).json({ message: 'Service not found' });
    }

    // Create booking
    const booking = new Booking({
      userId,
      serviceId,
      serviceName,
      description,
      location,
      urgency,
      scheduledDate: scheduledDate ? new Date(scheduledDate) : undefined
    });

    await booking.save();

    // Notify available helpers and get count
    const populatedBooking = await Booking.findById(booking._id).populate('userId', 'name email');
    const notifiedCount = await notifyHelpers(populatedBooking, service.category);

    // Send confirmation email to user
    if (populatedBooking?.userId) {
      await sendEmail({
        to: populatedBooking.userId.email,
        subject: 'Booking Confirmation - Helper',
        template: 'booking_confirmation',
        data: {
          name: populatedBooking.userId.name,
          service: booking.serviceName,
          bookingId: booking._id,
          location: booking.location.address
        }
      });
    }

    logger.info(`New booking created: ${booking._id} by user ${userId}`);

    res.status(201).json({
      message: 'Booking created successfully',
      booking: {
        id: booking._id,
        serviceName: booking.serviceName,
        status: booking.status,
        urgency: booking.urgency,
        createdAt: booking.createdAt,
        notifiedHelpers: notifiedCount
      }
    });
  } catch (error) {
    logger.error('Create booking error:', error);
    res.status(500).json({ message: 'Server error creating booking' });
  }
};

// Accept booking (Helper)
export const acceptBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const helperId = req.user?.helperId;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'pending') {
      return res.status(400).json({ message: 'Booking is no longer available' });
    }

    // Update booking
    booking.helperId = helperId;
    booking.status = 'accepted';
    booking.timeline.acceptedAt = new Date();
    await booking.save();

    // Create chat
    const chat = new Chat({
      bookingId: booking._id,
      participants: {
        user: booking.userId,
        helper: helperId
      },
      messages: [{
        senderId: helperId,
        senderType: 'helper',
        message: `Hi! I've accepted your request for ${booking.serviceName}. Let's discuss the details.`,
        messageType: 'system',
        timestamp: new Date(),
        isRead: false
      }]
    });

    await chat.save();

    // Update booking with chat ID
    booking.chatId = chat._id;
    await booking.save();

    // Get helper details for notification
    const helperDetails = await Helper.findById(helperId).populate('userId', 'name phone');
    
    // Notify user via socket and persistent notification
    const user = await User.findById(booking.userId);
    if (user && helperDetails) {
      io.to(`user_${booking.userId}`).emit('booking_accepted', {
        bookingId: booking._id,
        chatId: chat._id,
        helper: helperDetails
      });

      // Send notification
      await notifyUser(
        booking.userId.toString(),
        'booking',
        'Booking Accepted!',
        `${helperDetails.userId.name} has accepted your ${booking.serviceName} request`,
        { bookingId: booking._id, chatId: chat._id }
      );

      // Send email notification
      await sendEmail({
        to: user.email,
        subject: 'Helper Assigned - Your Service Request',
        template: 'helper_assigned',
        data: {
          userName: user.name,
          helperName: helperDetails.userId.name,
          service: booking.serviceName,
          helperPhone: helperDetails.userId.phone
        }
      });
    }

    logger.info(`Booking ${bookingId} accepted by helper ${helperId}`);

    res.json({
      message: 'Booking accepted successfully',
      chatId: chat._id
    });
  } catch (error) {
    logger.error('Accept booking error:', error);
    res.status(500).json({ message: 'Server error accepting booking' });
  }
};

// Get user bookings
export const getUserBookings = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const { status, page = 1, limit = 10 } = req.query;

    const filter: any = { userId };
    if (status) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('helperId', 'userId profession rating')
      .populate({
        path: 'helperId',
        populate: {
          path: 'userId',
          select: 'name phone'
        }
      })
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    logger.error('Get user bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
};

// Get helper bookings
export const getHelperBookings = async (req: Request, res: Response) => {
  try {
    const helperId = req.user?.helperId;
    const { status, page = 1, limit = 10 } = req.query;

    const filter: any = { helperId };
    if (status) {
      filter.status = status;
    }

    const bookings = await Booking.find(filter)
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(Number(limit))
      .skip((Number(page) - 1) * Number(limit));

    const total = await Booking.countDocuments(filter);

    res.json({
      bookings,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total,
        pages: Math.ceil(total / Number(limit))
      }
    });
  } catch (error) {
    logger.error('Get helper bookings error:', error);
    res.status(500).json({ message: 'Server error fetching bookings' });
  }
};

// Update booking status
export const updateBookingStatus = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { status, finalAmount } = req.body;

    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    // Update status and timeline
    booking.status = status;
    
    if (status === 'in_progress') {
      booking.timeline.startedAt = new Date();
    } else if (status === 'completed') {
      booking.timeline.completedAt = new Date();
      if (finalAmount) {
        booking.pricing.finalAmount = finalAmount;
      }
    }

    await booking.save();

    // Notify user about status update
    await notifyUser(
      booking.userId.toString(),
      'booking',
      'Booking Status Updated',
      `Your ${booking.serviceName} booking is now ${status}`,
      { bookingId: booking._id, status }
    );

    if (booking.helperId) {
      await notifyHelper(
        booking.helperId.toString(),
        'booking',
        'Booking Status Updated',
        `Booking for ${booking.serviceName} is now ${status}`,
        { bookingId: booking._id, status }
      );
    }

    // Send real-time updates
    io.to(`user_${booking.userId}`).emit('booking_status_updated', {
      bookingId: booking._id,
      status: booking.status
    });

    if (booking.helperId) {
      io.to(`helper_${booking.helperId}`).emit('booking_status_updated', {
        bookingId: booking._id,
        status: booking.status
      });
    }

    logger.info(`Booking ${bookingId} status updated to ${status}`);

    res.json({
      message: 'Booking status updated successfully',
      booking
    });
  } catch (error) {
    logger.error('Update booking status error:', error);
    res.status(500).json({ message: 'Server error updating booking' });
  }
};

// Rate booking
export const rateBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { rating, review } = req.body;
    const userId = req.user?.userId;

    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (booking.status !== 'completed') {
      return res.status(400).json({ message: 'Can only rate completed bookings' });
    }

    if (booking.rating) {
      return res.status(400).json({ message: 'Booking already rated' });
    }

    // Update booking rating
    booking.rating = {
      score: rating,
      review,
      ratedAt: new Date()
    };
    await booking.save();

    // Update helper's overall rating
    if (booking.helperId) {
      const helper = await Helper.findById(booking.helperId);
      if (helper) {
        const totalRating = (helper.rating.average * helper.rating.count) + rating;
        helper.rating.count += 1;
        helper.rating.average = totalRating / helper.rating.count;
        await helper.save();
      }
    }

    logger.info(`Booking ${bookingId} rated: ${rating} stars`);

    res.json({
      message: 'Rating submitted successfully',
      rating: booking.rating
    });
  } catch (error) {
    logger.error('Rate booking error:', error);
    res.status(500).json({ message: 'Server error submitting rating' });
  }
};

// Cancel booking
export const cancelBooking = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { reason } = req.body;
    const userId = req.user?.userId;

    const booking = await Booking.findOne({ _id: bookingId, userId });
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    if (!['pending', 'accepted'].includes(booking.status)) {
      return res.status(400).json({ message: 'Cannot cancel booking in current status' });
    }

    booking.status = 'cancelled';
    await booking.save();

    // Notify helper if assigned
    if (booking.helperId) {
      await notifyHelper(
        booking.helperId.toString(),
        'booking',
        'Booking Cancelled',
        `The ${booking.serviceName} booking has been cancelled by the client`,
        { bookingId: booking._id, reason }
      );
    }

    logger.info(`Booking ${bookingId} cancelled by user ${userId}`);

    res.json({
      message: 'Booking cancelled successfully'
    });
  } catch (error) {
    logger.error('Cancel booking error:', error);
    res.status(500).json({ message: 'Server error cancelling booking' });
  }
};