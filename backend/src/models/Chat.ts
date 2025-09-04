import mongoose, { Document, Schema } from 'mongoose';

export interface IMessage {
  senderId: mongoose.Types.ObjectId;
  senderType: 'user' | 'helper';
  message: string;
  messageType: 'text' | 'image' | 'file' | 'system';
  timestamp: Date;
  isRead: boolean;
}

export interface IChat extends Document {
  bookingId: mongoose.Types.ObjectId;
  participants: {
    user: mongoose.Types.ObjectId;
    helper: mongoose.Types.ObjectId;
  };
  messages: IMessage[];
  lastMessage?: {
    content: string;
    timestamp: Date;
    senderId: mongoose.Types.ObjectId;
  };
  isActive: boolean;
  createdAt: Date;
  updatedAt: Date;
}

const messageSchema = new Schema<IMessage>({
  senderId: {
    type: Schema.Types.ObjectId,
    required: true
  },
  senderType: {
    type: String,
    enum: ['user', 'helper'],
    required: true
  },
  message: {
    type: String,
    required: true,
    trim: true
  },
  messageType: {
    type: String,
    enum: ['text', 'image', 'file', 'system'],
    default: 'text'
  },
  timestamp: {
    type: Date,
    default: Date.now
  },
  isRead: {
    type: Boolean,
    default: false
  }
});

const chatSchema = new Schema<IChat>({
  bookingId: {
    type: Schema.Types.ObjectId,
    ref: 'Booking',
    required: true,
    unique: true
  },
  participants: {
    user: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },
    helper: {
      type: Schema.Types.ObjectId,
      ref: 'Helper',
      required: true
    }
  },
  messages: [messageSchema],
  lastMessage: {
    content: String,
    timestamp: Date,
    senderId: Schema.Types.ObjectId
  },
  isActive: {
    type: Boolean,
    default: true
  }
}, {
  timestamps: true
});

export default mongoose.model<IChat>('Chat', chatSchema);