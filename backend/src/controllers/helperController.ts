import { Request, Response } from 'express';
import Helper from '../models/Helper';
import User from '../models/User';
import Booking from '../models/Booking';
import { logger } from '../utils/logger';

// Get helper profile
export const getHelperProfile = async (req: Request, res: Response) => {
  try {
    const helper = await Helper.findOne({ userId: req.user?.userId })
      .populate('userId', '-password');
    
    if (!helper) {
      return res.status(404).json({ message: 'Helper profile not found' });
    }

    res.json({
      helper: {
        id: helper._id,
        user: helper.userId,
        helperType: helper.helperType,
        profession: helper.profession,
        skills: helper.skills,
        experience: helper.experience,
        location: helper.location,
        availability: helper.availability,
        rating: helper.rating,
        completedJobs: helper.completedJobs,
        earnings: helper.earnings,
        isVerified: helper.isVerified,
        verificationStatus: helper.verificationStatus
      }
    });
  } catch (error) {
    logger.error('Get helper profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update helper profile
export const updateHelperProfile = async (req: Request, res: Response) => {
  try {
    const {
      profession,
      skills,
      experience,
      location,
      workingHours,
      workingDays
    } = req.body;

    const helper = await Helper.findOneAndUpdate(
      { userId: req.user?.userId },
      {
        profession,
        skills,
        experience,
        location,
        'availability.workingHours': workingHours,
        'availability.workingDays': workingDays
      },
      { new: true, runValidators: true }
    ).populate('userId', '-password');

    if (!helper) {
      return res.status(404).json({ message: 'Helper profile not found' });
    }

    logger.info(`Helper profile updated: ${helper._id}`);

    res.json({
      message: 'Profile updated successfully',
      helper
    });
  } catch (error) {
    logger.error('Update helper profile error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// Update availability
export const updateAvailability = async (req: Request, res: Response) => {
  try {
    const { isAvailable, workingHours, workingDays } = req.body;

    const helper = await Helper.findOneAndUpdate(
      { userId: req.user?.userId },
      {
        'availability.isAvailable': isAvailable,
        'availability.workingHours': workingHours,
        'availability.workingDays': workingDays
      },
      { new: true }
    );

    if (!helper) {
      return res.status(404).json({ message: 'Helper profile not found' });
    }

    logger.info(`Helper availability updated: ${helper._id}`);

    res.json({
      message: 'Availability updated successfully',
      availability: helper.availability
    });
  } catch (error) {
    logger.error('Update availability error:', error);
    res.status(500).json({ message: 'Server error updating availability' });
  }
};

// Get helper earnings
export const getHelperEarnings = async (req: Request, res: Response) => {
  try {
    const helper = await Helper.findOne({ userId: req.user?.userId });
    if (!helper) {
      return res.status(404).json({ message: 'Helper profile not found' });
    }

    // Get completed bookings for earnings calculation
    const completedBookings = await Booking.find({
      helperId: helper._id,
      status: 'completed'
    }).sort({ createdAt: -1 });

    // Calculate monthly earnings
    const currentMonth = new Date().getMonth();
    const currentYear = new Date().getFullYear();
    
    const monthlyEarnings = completedBookings
      .filter(booking => {
        const bookingDate = new Date(booking.timeline.completedAt!);
        return bookingDate.getMonth() === currentMonth && 
               bookingDate.getFullYear() === currentYear;
      })
      .reduce((total, booking) => total + (booking.pricing.finalAmount || 0), 0);

    // Calculate weekly earnings
    const oneWeekAgo = new Date();
    oneWeekAgo.setDate(oneWeekAgo.getDate() - 7);
    
    const weeklyEarnings = completedBookings
      .filter(booking => new Date(booking.timeline.completedAt!) >= oneWeekAgo)
      .reduce((total, booking) => total + (booking.pricing.finalAmount || 0), 0);

    res.json({
      earnings: {
        total: helper.earnings.total,
        monthly: monthlyEarnings,
        weekly: weeklyEarnings,
        completedJobs: helper.completedJobs,
        averagePerJob: helper.completedJobs > 0 ? Math.round(helper.earnings.total / helper.completedJobs) : 0
      },
      recentBookings: completedBookings.slice(0, 10)
    });
  } catch (error) {
    logger.error('Get helper earnings error:', error);
    res.status(500).json({ message: 'Server error fetching earnings' });
  }
};

// Get helper dashboard stats
export const getHelperDashboardStats = async (req: Request, res: Response) => {
  try {
    const helper = await Helper.findOne({ userId: req.user?.userId });
    if (!helper) {
      return res.status(404).json({ message: 'Helper profile not found' });
    }

    const [totalJobs, pendingJobs, inProgressJobs] = await Promise.all([
      Booking.countDocuments({ helperId: helper._id }),
      Booking.countDocuments({ helperId: helper._id, status: 'pending' }),
      Booking.countDocuments({ helperId: helper._id, status: 'in_progress' })
    ]);

    const recentJobs = await Booking.find({ helperId: helper._id })
      .populate('userId', 'name phone')
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        totalJobs,
        pendingJobs,
        inProgressJobs,
        completedJobs: helper.completedJobs,
        rating: helper.rating.average,
        totalEarnings: helper.earnings.total
      },
      recentJobs,
      availability: helper.availability
    });
  } catch (error) {
    logger.error('Get helper dashboard stats error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
};

// Get nearby service requests
export const getNearbyRequests = async (req: Request, res: Response) => {
  try {
    const helper = await Helper.findOne({ userId: req.user?.userId });
    if (!helper) {
      return res.status(404).json({ message: 'Helper profile not found' });
    }

    // Find pending bookings that match helper's type
    const serviceCategory = helper.helperType;
    
    const pendingBookings = await Booking.find({
      status: 'pending',
      helperId: null
    })
    .populate('userId', 'name phone')
    .populate('serviceId')
    .sort({ createdAt: -1 })
    .limit(20);

    // Filter by service category (you might want to add service category to Service model)
    const matchingRequests = pendingBookings.filter(booking => {
      // For now, professional helpers get all requests, casual helpers get basic services
      if (serviceCategory === 'professional') return true;
      
      const casualServices = ['House Cleaning', 'Gardening', 'Car Washing', 'Package Delivery'];
      return casualServices.includes(booking.serviceName);
    });

    res.json({
      requests: matchingRequests,
      total: matchingRequests.length
    });
  } catch (error) {
    logger.error('Get nearby requests error:', error);
    res.status(500).json({ message: 'Server error fetching requests' });
  }
};