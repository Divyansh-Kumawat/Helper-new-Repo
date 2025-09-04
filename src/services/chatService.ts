import api from '../config/api';

export const chatService = {
  // Get chat messages
  getChatMessages: async (bookingId: string, page = 1, limit = 50) => {
    const response = await api.get(`/chats/${bookingId}?page=${page}&limit=${limit}`);
    return response.data;
  },

  // Send message
  sendMessage: async (chatId: string, message: string, messageType = 'text') => {
    const response = await api.post(`/chats/${chatId}/messages`, {
      message,
      messageType
    });
    return response.data;
  },

  // Mark messages as read
  markMessagesAsRead: async (chatId: string) => {
    const response = await api.put(`/chats/${chatId}/read`);
    return response.data;
  },

  // Get user chats
  getUserChats: async () => {
    const response = await api.get('/chats/user');
    return response.data;
  }
};