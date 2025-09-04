import mongoose, { Document, Schema } from 'mongoose';

export interface IHelper extends Document {
  userId: mongoose.Types.ObjectId;
  helperType: 'professional' | 'casual';
  profession?: string;
  skills: string[];
  experience?: number;
  aadharNumber: string;
  documents: {
    aadhar?: string;
    certificate?: string;
    photo: string;
  };
  location: {
    address: string;
    coordinates: {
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
  completedJobs: number;
  earnings: {
    total: number;
    monthly: number;
  };
  isVerified: boolean;
  verificationStatus: 'pending' | 'approved' | 'rejected';
  createdAt: Date;
  updatedAt: Date;
}

const helperSchema = new Schema<IHelper>({
  userId: {
    type: Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  helperType: {
    type: String,
    enum: ['professional', 'casual'],
    required: true
  },
  profession: {
    type: String,
    trim: true
  },
  skills: [{
    type: String,
    trim: true
  }],
  experience: {
    type: Number,
    min: 0
  },
  aadharNumber: {
    type: String,
    required: true,
    unique: true
  },
  documents: {
    aadhar: String,
    certificate: String,
    photo: {
      type: String,
      required: true
    }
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
  availability: {
    isAvailable: {
      type: Boolean,
      default: true
    },
    workingHours: {
      start: {
        type: String,
        default: '09:00'
      },
      end: {
        type: String,
        default: '18:00'
      }
    },
    workingDays: [{
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday']
    }]
  },
  rating: {
    average: {
      type: Number,
      default: 0,
      min: 0,
      max: 5
    },
    count: {
      type: Number,
      default: 0
    }
  },
  completedJobs: {
    type: Number,
    default: 0
  },
  earnings: {
    total: {
      type: Number,
      default: 0
    },
    monthly: {
      type: Number,
      default: 0
    }
  },
  isVerified: {
    type: Boolean,
    default: false
  },
  verificationStatus: {
    type: String,
    enum: ['pending', 'approved', 'rejected'],
    default: 'pending'
  }
}, {
  timestamps: true
});

export default mongoose.model<IHelper>('Helper', helperSchema);