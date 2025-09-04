// Application constants
export const APP_CONFIG = {
  NAME: 'Helper',
  VERSION: '1.0.0',
  DESCRIPTION: 'Professional Service Provider Platform',
  TAGLINE: 'Book your service at your doorstep'
};

// User roles
export const USER_ROLES = {
  USER: 'user',
  HELPER: 'helper',
  ADMIN: 'admin'
} as const;

// Helper types
export const HELPER_TYPES = {
  PROFESSIONAL: 'professional',
  CASUAL: 'casual'
} as const;

// Booking statuses
export const BOOKING_STATUS = {
  PENDING: 'pending',
  ACCEPTED: 'accepted',
  IN_PROGRESS: 'in_progress',
  COMPLETED: 'completed',
  CANCELLED: 'cancelled'
} as const;

// Payment statuses
export const PAYMENT_STATUS = {
  PENDING: 'pending',
  PAID: 'paid',
  REFUNDED: 'refunded'
} as const;

// Message types
export const MESSAGE_TYPES = {
  TEXT: 'text',
  IMAGE: 'image',
  FILE: 'file',
  SYSTEM: 'system'
} as const;

// Urgency levels
export const URGENCY_LEVELS = {
  LOW: 'low',
  MEDIUM: 'medium',
  HIGH: 'high',
  EMERGENCY: 'emergency'
} as const;

// Service categories
export const SERVICE_CATEGORIES = {
  PROFESSIONAL: 'professional',
  CASUAL: 'casual'
} as const;

// File upload limits
export const UPLOAD_LIMITS = {
  MAX_FILE_SIZE: 5 * 1024 * 1024, // 5MB
  MAX_FILES: 5,
  ALLOWED_IMAGE_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'image/gif'],
  ALLOWED_DOCUMENT_TYPES: ['image/jpeg', 'image/jpg', 'image/png', 'application/pdf']
};

// Rate limiting
export const RATE_LIMITS = {
  GENERAL: { windowMs: 15 * 60 * 1000, max: 100 },
  AUTH: { windowMs: 15 * 60 * 1000, max: 5 },
  CHAT: { windowMs: 1 * 60 * 1000, max: 30 },
  UPLOAD: { windowMs: 60 * 60 * 1000, max: 10 },
  PAYMENT: { windowMs: 15 * 60 * 1000, max: 3 }
};

// Commission rates
export const COMMISSION_RATES = {
  PROFESSIONAL: 0.15, // 15%
  CASUAL: 0.10 // 10%
};

// Default values
export const DEFAULTS = {
  USER_WALLET_BONUS: 500,
  HELPER_WALLET_INITIAL: 0,
  WORKING_HOURS: { start: '09:00', end: '18:00' },
  WORKING_DAYS: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
  MAX_SEARCH_DISTANCE: 10, // kilometers
  NOTIFICATION_RETENTION: 100 // maximum notifications per user
};

// Error messages
export const ERROR_MESSAGES = {
  USER_NOT_FOUND: 'User not found',
  HELPER_NOT_FOUND: 'Helper profile not found',
  BOOKING_NOT_FOUND: 'Booking not found',
  CHAT_NOT_FOUND: 'Chat not found',
  SERVICE_NOT_FOUND: 'Service not found',
  UNAUTHORIZED: 'Unauthorized access',
  INVALID_CREDENTIALS: 'Invalid email or password',
  USER_EXISTS: 'User already exists with this email or phone',
  INSUFFICIENT_BALANCE: 'Insufficient wallet balance',
  BOOKING_NOT_AVAILABLE: 'Booking is no longer available',
  INVALID_STATUS: 'Invalid status transition',
  FILE_TOO_LARGE: 'File size exceeds limit',
  INVALID_FILE_TYPE: 'Invalid file type'
};

// Success messages
export const SUCCESS_MESSAGES = {
  USER_REGISTERED: 'User registered successfully',
  HELPER_REGISTERED: 'Helper registered successfully',
  LOGIN_SUCCESS: 'Login successful',
  PROFILE_UPDATED: 'Profile updated successfully',
  BOOKING_CREATED: 'Booking created successfully',
  BOOKING_ACCEPTED: 'Booking accepted successfully',
  BOOKING_UPDATED: 'Booking status updated successfully',
  MESSAGE_SENT: 'Message sent successfully',
  PAYMENT_SUCCESS: 'Payment processed successfully',
  RATING_SUBMITTED: 'Rating submitted successfully'
};