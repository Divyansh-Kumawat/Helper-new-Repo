import mongoose, { Document, Schema } from 'mongoose';

export interface IBooking extends Document {
  userId: mongoose.Types.ObjectId;
  helperId?: mongoose.Types.ObjectId;
  serviceId: mongoose.Types.ObjectId;
  serviceName: string;
  description: string;
  location: {
    address: string;
    coordinates?: {
      latitude: number;
      longitude: number;
    };
  };
  scheduledDate?: Date;
  urgency: 'low' | 'medium' | 'high' | 'emergency';
  status: 'pending' | 'accepted' | 'in_progress' | 'completed' | 'cancelled';
  pricing: {
    quotedAmount?: number;
    finalAmount?: number;
    paymentStatus: 'pending' | 'paid' | 'refunded';
  };
  timeline: {
    requestedAt: Date;
    acceptedAt?: Date;
    startedAt?: Date;
    completedAt?: Date;
  };
  rating?: {
    score: number;
    review?: string;
    ratedAt: Date;
  };
  chatId?: mongoose.Types.ObjectId;
  createdAt: Date;
  updatedAt: Date;
}

const bookingSchema = new Schema<IBooking>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  helperId: {
    type: Schema.Types.ObjectId,
    ref: 'Helper',
    default: null
  },
  serviceId: {
    type: Schema.Types.ObjectId,
    ref: 'Service',
    required: true
  },
  serviceName: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  location: {
    address: {
      type: String,
      required: true
    },
    coordinates: {
      latitude: Number,
      longitude: Number
    }
  },
  scheduledDate: {
    type: Date
  },
  urgency: {
    type: String,
    enum: ['low', 'medium', 'high', 'emergency'],
    default: 'medium'
  },
  status: {
    type: String,
    enum: ['pending', 'accepted', 'in_progress', 'completed', 'cancelled'],
    default: 'pending'
  },
  pricing: {
    quotedAmount: {
      type: Number,
      min: 0
    },
    finalAmount: {
      type: Number,
      min: 0
    },
    paymentStatus: {
      type: String,
      enum: ['pending', 'paid', 'refunded'],
      default: 'pending'
    }
  },
  timeline: {
    requestedAt: {
      type: Date,
      default: Date.now
    },
    acceptedAt: Date,
    startedAt: Date,
    completedAt: Date
  },
  rating: {
    score: {
      type: Number,
      min: 1,
      max: 5
    },
    review: String,
    ratedAt: Date
  },
  chatId: {
    type: Schema.Types.ObjectId,
    ref: 'Chat'
  }
}, {
  timestamps: true
});

export default mongoose.model<IBooking>('Booking', bookingSchema);