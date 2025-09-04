import { Request, Response } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Helper from '../models/Helper';
import { logger } from '../utils/logger';
import { sendEmail } from '../services/emailService';
import { geocodeAddress } from '../services/locationService';

// Generate JWT Token
const generateToken = (userId: string): string => {
  return jwt.sign({ userId }, process.env.JWT_SECRET || 'fallback_secret', {
    expiresIn: '7d'
  });
};

// Register User
export const registerUser = async (req: Request, res: Response) => {
  try {

    const { name, email, phone, password } = req.body;

    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'User already exists with this email or phone'
      });
    }

    // Create new user
    const user = new User({
      name,
      email,
      phone,
      password,
      role: 'user',
      wallet: 500 // Welcome bonus
    });

    await user.save();

    // Generate token
    const token = generateToken(user._id.toString());

    // Send welcome email
    await sendEmail({
      to: email,
      subject: 'Welcome to Helper!',
      template: 'welcome',
      data: { name }
    });

    logger.info(`New user registered: ${email}`);

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        wallet: user.wallet
      }
    });
  } catch (error) {
    logger.error('User registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
    return;
  }
  return;
};

// Register Helper
export const registerHelper = async (req: Request, res: Response) => {
  try {

    const {
      name,
      email,
      phone,
      password,
      helperType,
      profession,
      address,
      aadharNumber
    } = req.body;

    // Handle file uploads
    const files = req.files as { [fieldname: string]: Express.Multer.File[] };
    const photoFile = files?.photo?.[0];
    const aadharFile = files?.aadhar?.[0];
    const certificateFile = files?.certificate?.[0];
    // Check if user already exists
    const existingUser = await User.findOne({
      $or: [{ email }, { phone }]
    });

    if (existingUser) {
      return res.status(400).json({
        message: 'User already exists with this email or phone'
      });
    }

    // Create user account
    const user = new User({
      name,
      email,
      phone,
      password,
      role: 'helper',
      address
    });

    await user.save();

    // Geocode address for location coordinates
    const coordinates = await geocodeAddress(address);
    // Create helper profile
    const helper = new Helper({
      userId: user._id,
      helperType,
      profession: helperType === 'professional' ? profession : undefined,
      aadharNumber,
      location: {
        address,
        coordinates
      },
      documents: {
        photo: photoFile?.filename || 'default-avatar.jpg',
        aadhar: aadharFile?.filename,
        certificate: certificateFile?.filename
      },
      availability: {
        workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday']
      }
    });

    await helper.save();

    const token = generateToken(user._id.toString());

    logger.info(`New helper registered: ${email} (${helperType})`);

    res.status(201).json({
      message: 'Helper registered successfully',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        helperType: helper.helperType,
        profession: helper.profession
      }
    });
  } catch (error) {
    logger.error('Helper registration error:', error);
    res.status(500).json({ message: 'Server error during registration' });
    return;
  }
  return;
};

// Login
export const login = async (req: Request, res: Response) => {
  try {

    const { email, password } = req.body;

    // Find user
    const user = await User.findOne({ email });
    if (!user) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Check password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(400).json({ message: 'Invalid credentials' });
    }

    // Generate token
    const token = generateToken(user._id.toString());

    // Get helper profile if user is a helper
    let helperProfile = null;
    if (user.role === 'helper') {
      helperProfile = await Helper.findOne({ userId: user._id });
    }

    logger.info(`User logged in: ${email}`);

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        wallet: user.wallet,
        helperType: helperProfile?.helperType,
        profession: helperProfile?.profession
      }
    });
  } catch (error) {
    logger.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
    return;
  }
  return;
};

// Get current user
export const getCurrentUser = async (req: Request, res: Response) => {
  try {
    const user = await User.findById(req.user?.userId).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    let helperProfile = null;
    if (user.role === 'helper') {
      helperProfile = await Helper.findOne({ userId: user._id });
    }

    res.json({
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        phone: user.phone,
        role: user.role,
        wallet: user.wallet,
        helperType: helperProfile?.helperType,
        profession: helperProfile?.profession
      }
    });
  } catch (error) {
    logger.error('Get current user error:', error);
    res.status(500).json({ message: 'Server error' });
    return;
  }
  return;
};