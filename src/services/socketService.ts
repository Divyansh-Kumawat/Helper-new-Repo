import { io, Socket } from 'socket.io-client';

class SocketService {
  private socket: Socket | null = null;
  private token: string | null = null;

  connect(token: string) {
    this.token = token;
    this.socket = io('http://localhost:5000', {
      auth: {
        token: token
      }
    });

    this.socket.on('connect', () => {
      console.log('Connected to server');
    });

    this.socket.on('disconnect', () => {
      console.log('Disconnected from server');
    });

    this.socket.on('connect_error', (error) => {
      console.error('Connection error:', error);
    });

    return this.socket;
  }

  disconnect() {
    if (this.socket) {
      this.socket.disconnect();
      this.socket = null;
    }
  }

  // Join chat room
  joinChat(chatId: string) {
    if (this.socket) {
      this.socket.emit('join_chat', chatId);
    }
  }

  // Send message
  sendMessage(chatId: string, message: string, messageType = 'text') {
    if (this.socket) {
      this.socket.emit('send_message', {
        chatId,
        message,
        messageType
      });
    }
  }

  // Typing indicators
  startTyping(chatId: string) {
    if (this.socket) {
      this.socket.emit('typing_start', { chatId });
    }
  }

  stopTyping(chatId: string) {
    if (this.socket) {
      this.socket.emit('typing_stop', { chatId });
    }
  }

  // Mark messages as read
  markMessagesRead(chatId: string) {
    if (this.socket) {
      this.socket.emit('mark_messages_read', { chatId });
    }
  }

  // Event listeners
  onNewMessage(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('new_message', callback);
    }
  }

  onBookingAccepted(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('booking_accepted', callback);
    }
  }

  onBookingStatusUpdated(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('booking_status_updated', callback);
    }
  }

  onNewServiceRequest(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('new_service_request', callback);
    }
  }

  onUserTyping(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('user_typing', callback);
    }
  }

  onUserStoppedTyping(callback: (data: any) => void) {
    if (this.socket) {
      this.socket.on('user_stopped_typing', callback);
    }
  }

  // Remove event listeners
  off(event: string, callback?: any) {
    if (this.socket) {
      this.socket.off(event, callback);
    }
  }
}

export const socketService = new SocketService();