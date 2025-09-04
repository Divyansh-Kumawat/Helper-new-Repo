import { Request, Response, NextFunction } from 'express';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import Helper from '../models/Helper';
import { logger } from '../utils/logger';

interface JwtPayload {
  userId: string;
}

declare global {
  namespace Express {
    interface Request {
      user?: {
        userId: string;
        helperId?: string;
        role: string;
      };
    }
  }
}

export const auth = async (req: Request, res: Response, next: NextFunction) => {
  try {
    const token = req.header('Authorization')?.replace('Bearer ', '');

    if (!token) {
      return res.status(401).json({ message: 'No token, authorization denied' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as JwtPayload;
    
    const user = await User.findById(decoded.userId).select('-password');
    if (!user) {
      return res.status(401).json({ message: 'Token is not valid' });
    }

    req.user = {
      userId: user._id.toString(),
      role: user.role
    };

    // If user is a helper, get helper ID
    if (user.role === 'helper') {
      const helper = await Helper.findOne({ userId: user._id });
      if (helper) {
        req.user.helperId = helper._id.toString();
      }
    }

  next();
  return;
  } catch (error) {
  logger.error('Auth middleware error:', error);
  res.status(401).json({ message: 'Token is not valid' });
  return;
  }
};

export const requireRole = (roles: string[]) => {
  return (req: Request, res: Response, next: NextFunction) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!roles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied' });
    }

  next();
  return;
  };
};