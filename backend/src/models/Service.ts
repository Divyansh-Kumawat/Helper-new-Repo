import mongoose, { Document, Schema } from 'mongoose';

export interface IService extends Document {
  name: string;
  category: 'professional' | 'casual';
  description: string;
  basePrice: {
    min: number;
    max: number;
  };
  duration: number; // in minutes
  requirements: string[];
  isActive: boolean;
  icon?: string;
  createdAt: Date;
  updatedAt: Date;
}

const serviceSchema = new Schema<IService>({
  name: {
    type: String,
    required: true,
    trim: true,
    unique: true
  },
  category: {
    type: String,
    enum: ['professional', 'casual'],
    required: true
  },
  description: {
    type: String,
    required: true,
    trim: true
  },
  basePrice: {
    min: {
      type: Number,
      required: true,
      min: 0
    },
    max: {
      type: Number,
      required: true,
      min: 0
    }
  },
  duration: {
    type: Number,
    required: true,
    min: 30 // minimum 30 minutes
  },
  requirements: [{
    type: String,
    trim: true
  }],
  isActive: {
    type: Boolean,
    default: true
  },
  icon: {
    type: String,
    default: null
  }
}, {
  timestamps: true
});

export default mongoose.model<IService>('Service', serviceSchema);