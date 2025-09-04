import { Server, Socket } from 'socket.io';
import jwt from 'jsonwebtoken';
import Chat from '../models/Chat';
import { logger } from '../utils/logger';

interface AuthenticatedSocket extends Socket {
  userId?: string;
  role?: string;
}

export const setupSocketIO = (io: Server) => {
  // Authentication middleware for socket connections
  io.use(async (socket: AuthenticatedSocket, next) => {
    try {
      const token = socket.handshake.auth.token;
      
      if (!token) {
        return next(new Error('Authentication error'));
      }

      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'fallback_secret') as any;
      socket.userId = decoded.userId;
      socket.role = decoded.role;
      
      next();
    } catch (error) {
      next(new Error('Authentication error'));
    }
  });

  io.on('connection', (socket: AuthenticatedSocket) => {
    logger.info(`User connected: ${socket.userId}`);

    // Join user to their personal room
    if (socket.userId && socket.role) {
      socket.join(`${socket.role}_${socket.userId}`);
    }

    // Join chat room
    socket.on('join_chat', async (chatId: string) => {
      try {
        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit('error', { message: 'Chat not found' });
          return;
        }

        // Verify user is participant in this chat
        const isParticipant = 
          chat.participants.user.toString() === socket.userId ||
          chat.participants.helper.toString() === socket.userId;

        if (!isParticipant) {
          socket.emit('error', { message: 'Unauthorized to join this chat' });
          return;
        }

        socket.join(`chat_${chatId}`);
        socket.emit('joined_chat', { chatId });
        
        logger.info(`User ${socket.userId} joined chat ${chatId}`);
      } catch (error) {
        logger.error('Join chat error:', error);
        socket.emit('error', { message: 'Error joining chat' });
      }
    });

    // Handle new message
    socket.on('send_message', async (data: {
      chatId: string;
      message: string;
      messageType?: string;
    }) => {
      try {
        const { chatId, message, messageType = 'text' } = data;

        const chat = await Chat.findById(chatId);
        if (!chat) {
          socket.emit('error', { message: 'Chat not found' });
          return;
        }

        // Verify user is participant
        const isParticipant = 
          chat.participants.user.toString() === socket.userId ||
          chat.participants.helper.toString() === socket.userId;

        if (!isParticipant) {
          socket.emit('error', { message: 'Unauthorized to send message' });
          return;
        }

        // Determine sender type
        const senderType = chat.participants.user.toString() === socket.userId ? 'user' : 'helper';

        // Create new message
        const newMessage = {
          senderId: socket.userId!,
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
          senderId: socket.userId!
        };

        await chat.save();

        // Emit message to all participants in the chat
        io.to(`chat_${chatId}`).emit('new_message', {
          chatId,
          message: newMessage
        });

        // Send push notification to offline users (implement as needed)
        
        logger.info(`Message sent in chat ${chatId} by user ${socket.userId}`);
      } catch (error) {
        logger.error('Send message error:', error);
        socket.emit('error', { message: 'Error sending message' });
      }
    });

    // Handle typing indicators
    socket.on('typing_start', (data: { chatId: string }) => {
      socket.to(`chat_${data.chatId}`).emit('user_typing', {
        userId: socket.userId,
        chatId: data.chatId
      });
    });

    socket.on('typing_stop', (data: { chatId: string }) => {
      socket.to(`chat_${data.chatId}`).emit('user_stopped_typing', {
        userId: socket.userId,
        chatId: data.chatId
      });
    });

    // Handle message read status
    socket.on('mark_messages_read', async (data: { chatId: string }) => {
      try {
        const chat = await Chat.findById(data.chatId);
        if (!chat) return;

        // Mark messages as read for the current user
        chat.messages.forEach(msg => {
          if (msg.senderId.toString() !== socket.userId && !msg.isRead) {
            msg.isRead = true;
          }
        });

        await chat.save();

        // Notify other participants
        socket.to(`chat_${data.chatId}`).emit('messages_read', {
          chatId: data.chatId,
          readBy: socket.userId
        });
      } catch (error) {
        logger.error('Mark messages read error:', error);
      }
    });

    // Handle disconnect
    socket.on('disconnect', () => {
      logger.info(`User disconnected: ${socket.userId}`);
    });
  });
};