import { Document } from 'mongoose';

// User types
export interface UserType {
  id: string;
  name: string;
  email: string;
  phone: string;
  role: 'user' | 'helper' | 'admin';
  wallet: number;
  avatar?: string;
  address?: string;
  isVerified: boolean;
}

// Helper types
export interface HelperType {
  id: string;
  userId: string;
  helperType: 'professional' | 'casual';
  profession?: string;
  skills: string[];
  experience?: number;
  location: {
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  availability: {
    isAvailable: boolean;
    workingHours: {
      start: string;
      end: string;
    };
    workingDays: string[];
  };
  rating: {
    average: number;
    count: number;
  };
  earnings: {
    total: number;
    monthly: number;
  };
  isVerified: boolean;
}

// Booking types
export interface BookingType {
  id: string;
  userId: string;
  helperId?: string;
  serviceId: string;
  serviceName: string;
  description: string;
  location: {
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  pricing: {
    quotedAmount?: number;
    finalAmount?: number;
    paymentStatus: 'pending' | 'paid' | 'refunded';
  };
}

// Chat types
export interface MessageType {
  id: string;
  senderId: string;
  senderType: 'user' | 'helper';
  message: string;
  messageType: 'text' | 'image' | 'file' | 'system';
  timestamp: Date;
  isRead: boolean;
}

export interface ChatType {
  id: string;
  bookingId: string;
  participants: {
    user: string;
    helper: string;
  };
  messages: MessageType[];
  lastMessage?: {
    content: string;
    timestamp: Date;
    senderId: string;
  };
  isActive: boolean;
}

// API Response types
export interface ApiResponse<T = any> {
  success: boolean;
  message: string;
  data?: T;
  errors?: any[];
}

export interface PaginationResponse<T = any> {
  data: T[];
  pagination: {
    page: number;
    limit: number;
    total: number;
    pages: number;
    hasMore: boolean;
  };
}

// Socket event types
export interface SocketEvents {
  // Client to server
  join_chat: (chatId: string) => void;
  send_message: (data: { chatId: string; message: string; messageType?: string }) => void;
  typing_start: (data: { chatId: string }) => void;
  typing_stop: (data: { chatId: string }) => void;
  mark_messages_read: (data: { chatId: string }) => void;

  // Server to client
  new_message: (data: { chatId: string; message: MessageType }) => void;
  new_service_request: (data: any) => void;
  booking_accepted: (data: any) => void;
  booking_status_updated: (data: any) => void;
  notification: (data: any) => void;
  user_typing: (data: { userId: string; chatId: string }) => void;
  user_stopped_typing: (data: { userId: string; chatId: string }) => void;
  messages_read: (data: { chatId: string; readBy: string }) => void;
}

// Environment variables type
export interface EnvConfig {
  NODE_ENV: string;
  PORT: number;
  CLIENT_URL: string;
  MONGODB_URI: string;
  JWT_SECRET: string;
  JWT_EXPIRE: string;
  SMTP_HOST: string;
  SMTP_PORT: number;
  SMTP_USER: string;
  SMTP_PASS: string;
  STRIPE_SECRET_KEY: string;
  STRIPE_WEBHOOK_SECRET: string;
  TWILIO_ACCOUNT_SID: string;
  TWILIO_AUTH_TOKEN: string;
  TWILIO_PHONE_NUMBER: string;
  GOOGLE_MAPS_API_KEY: string;
}