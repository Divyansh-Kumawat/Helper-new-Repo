import { Request, Response } from 'express';
import User from '../models/User';
import Helper from '../models/Helper';
import Booking from '../models/Booking';
import { logger } from '../utils/logger';

// Get user profile
export const getUserProfile = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user?.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        address: user.address,
        wallet: user.wallet,
        avatar: user.avatar,
        isVerified: user.isVerified,
        createdAt: user.createdAt
      }
    });
  } catch (error) {
    logger.error('Get user profile error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update user profile
export const updateUserProfile = async (req: Request, res: Response) => {
  try {
    const { name, phone, address } = req.body;
    const userId = req.user?.userId;

    const user = await User.findByIdAndUpdate(
      userId,
      { name, phone, address },
      { new: true, runValidators: true }
    ).select('-password');

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    logger.info(`User profile updated: ${userId}`);

    res.json({
      message: 'Profile updated successfully',
      user
    });
  } catch (error) {
    logger.error('Update user profile error:', error);
    res.status(500).json({ message: 'Server error updating profile' });
  }
};

// Get user wallet
export const getUserWallet = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user?.userId).select('wallet');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    res.json({
      wallet: user.wallet,
      currency: 'INR'
    });
  } catch (error) {
    logger.error('Get user wallet error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Update wallet balance
export const updateWalletBalance = async (req: Request, res: Response) => {
  try {
    const { amount, type } = req.body; // type: 'credit' or 'debit'
    const userId = req.user?.userId;

    const user = await User.findById(userId);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (type === 'credit') {
      user.wallet += amount;
    } else if (type === 'debit') {
      if (user.wallet < amount) {
        return res.status(400).json({ message: 'Insufficient wallet balance' });
      }
      user.wallet -= amount;
    }

    await user.save();

    logger.info(`Wallet ${type}: ${amount} for user ${userId}`);

    res.json({
      message: `Wallet ${type}ed successfully`,
      wallet: user.wallet
    });
  } catch (error) {
    logger.error('Update wallet error:', error);
    res.status(500).json({ message: 'Server error updating wallet' });
  }
};

// Get user dashboard stats
export const getUserDashboardStats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;

    const [totalBookings, completedBookings, pendingBookings] = await Promise.all([
      Booking.countDocuments({ userId }),
      Booking.countDocuments({ userId, status: 'completed' }),
      Booking.countDocuments({ userId, status: 'pending' })
    ]);

    const recentBookings = await Booking.find({ userId })
      .populate('helperId', 'userId profession rating')
      .populate({
        path: 'helperId',
        populate: {
          path: 'userId',
          select: 'name phone'
        }
      })
      .sort({ createdAt: -1 })
      .limit(5);

    res.json({
      stats: {
        totalBookings,
        completedBookings,
        pendingBookings,
        successRate: totalBookings > 0 ? Math.round((completedBookings / totalBookings) * 100) : 0
      },
      recentBookings
    });
  } catch (error) {
    logger.error('Get user dashboard stats error:', error);
    res.status(500).json({ message: 'Server error fetching dashboard data' });
  }
};