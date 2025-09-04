import { Request, Response } from 'express';
import Chat from '../models/Chat';
import Booking from '../models/Booking';
import { logger } from '../utils/logger';

// Get chat messages
export const getChatMessages = async (req: Request, res: Response) => {
  try {
    const { bookingId } = req.params;
    const { page = 1, limit = 50 } = req.query;

    // Verify user has access to this chat
    const booking = await Booking.findById(bookingId);
    if (!booking) {
      return res.status(404).json({ message: 'Booking not found' });
    }

    const userId = req.user?.userId;
    const isParticipant = booking.userId.toString() === userId || 
                         booking.helperId?.toString() === req.user?.helperId;

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied to this chat' });
    }

    const chat = await Chat.findOne({ bookingId })
      .populate('participants.user', 'name avatar')
      .populate('participants.helper', 'userId profession')
      .populate({
        path: 'participants.helper',
        populate: {
          path: 'userId',
          select: 'name avatar'
        }
      });

    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Get paginated messages
    const startIndex = (Number(page) - 1) * Number(limit);
    const endIndex = startIndex + Number(limit);
    const messages = chat.messages
      .sort((a, b) => new Date(a.timestamp).getTime() - new Date(b.timestamp).getTime())
      .slice(startIndex, endIndex);

    res.json({
      chat: {
        id: chat._id,
        bookingId: chat.bookingId,
        participants: chat.participants,
        lastMessage: chat.lastMessage,
        isActive: chat.isActive
      },
      messages,
      pagination: {
        page: Number(page),
        limit: Number(limit),
        total: chat.messages.length,
        hasMore: endIndex < chat.messages.length
      }
    });
  } catch (error) {
    logger.error('Get chat messages error:', error);
    res.status(500).json({ message: 'Server error fetching messages' });
  }
};

// Send message
export const sendMessage = async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;
    const { message, messageType = 'text' } = req.body;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    // Verify user has access to this chat
    const userId = req.user?.userId;
    const helperId = req.user?.helperId;
    
    const isParticipant = chat.participants.user.toString() === userId || 
                         chat.participants.helper.toString() === helperId;

    if (!isParticipant) {
      return res.status(403).json({ message: 'Access denied to this chat' });
    }

    // Determine sender type
    const senderType = chat.participants.user.toString() === userId ? 'user' : 'helper';
    const senderId = senderType === 'user' ? userId : helperId;

    // Create new message
    const newMessage = {
      senderId,
      senderType,
      message,
      messageType,
      timestamp: new Date(),
      isRead: false
    };

    // Add message to chat
    chat.messages.push(newMessage as any);
    chat.lastMessage = {
      content: message,
      timestamp: new Date(),
      senderId: senderId!
    };

    await chat.save();

    logger.info(`Message sent in chat ${chatId} by ${senderType} ${senderId}`);

    res.status(201).json({
      message: 'Message sent successfully',
      messageData: newMessage
    });
  } catch (error) {
    logger.error('Send message error:', error);
    res.status(500).json({ message: 'Server error sending message' });
  }
};

// Mark messages as read
export const markMessagesAsRead = async (req: Request, res: Response) => {
  try {
    const { chatId } = req.params;

    const chat = await Chat.findById(chatId);
    if (!chat) {
      return res.status(404).json({ message: 'Chat not found' });
    }

    const userId = req.user?.userId;
    const helperId = req.user?.helperId;

    // Mark messages as read for the current user
    chat.messages.forEach(msg => {
      const isOwnMessage = (msg.senderType === 'user' && msg.senderId.toString() === userId) ||
                          (msg.senderType === 'helper' && msg.senderId.toString() === helperId);
      
      if (!isOwnMessage && !msg.isRead) {
        msg.isRead = true;
      }
    });

    await chat.save();

    res.json({ message: 'Messages marked as read' });
  } catch (error) {
    logger.error('Mark messages as read error:', error);
    res.status(500).json({ message: 'Server error' });
  }
};

// Get user chats
export const getUserChats = async (req: Request, res: Response) => {
  try {
    const userId = req.user?.userId;
    const helperId = req.user?.helperId;

    const filter = req.user?.role === 'user' 
      ? { 'participants.user': userId }
      : { 'participants.helper': helperId };

    const chats = await Chat.find(filter)
      .populate('participants.user', 'name avatar')
      .populate('participants.helper', 'userId profession')
      .populate({
        path: 'participants.helper',
        populate: {
          path: 'userId',
          select: 'name avatar'
        }
      })
      .populate('bookingId', 'serviceName status')
      .sort({ 'lastMessage.timestamp': -1 });

    res.json({ chats });
  } catch (error) {
    logger.error('Get user chats error:', error);
    res.status(500).json({ message: 'Server error fetching chats' });
  }
};