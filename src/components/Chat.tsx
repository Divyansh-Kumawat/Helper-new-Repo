import React, { useState, useEffect, useRef } from 'react';
import { useParams, Link } from 'react-router-dom';
import { useUser } from '../context/UserContext';
import { chatService } from '../services/chatService';
import { socketService } from '../services/socketService';
import { Send, ArrowLeft, Phone, Video, MoreVertical } from 'lucide-react';

interface Message {
  _id?: string;
  senderId: string;
  senderType: 'user' | 'helper';
  message: string;
  timestamp: Date;
  messageType: 'text' | 'system';
  isRead: boolean;
}

const Chat: React.FC = () => {
  const { chatId } = useParams();
  const { user } = useUser();
  const [messages, setMessages] = useState<Message[]>([]);
  const [newMessage, setNewMessage] = useState('');
  const [chatData, setChatData] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [typing, setTyping] = useState<string | null>(null);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  // Fetch chat data and messages
  useEffect(() => {
    const fetchChatData = async () => {
      if (!chatId) return;
      
      try {
        const response = await chatService.getChatMessages(chatId);
        setChatData(response.chat);
        setMessages(response.messages || []);
        
        // Join chat room
        socketService.joinChat(chatId);
      } catch (error) {
        console.error('Error fetching chat data:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchChatData();
  }, [chatId]);

  // Setup socket event listeners
  useEffect(() => {
    socketService.onNewMessage((data) => {
      if (data.chatId === chatId) {
        setMessages(prev => [...prev, data.message]);
      }
    });

    socketService.onUserTyping((data) => {
      if (data.chatId === chatId && data.userId !== user?.id) {
        setTyping(data.userId);
      }
    });

    socketService.onUserStoppedTyping((data) => {
      if (data.chatId === chatId) {
        setTyping(null);
      }
    });

    return () => {
      socketService.off('new_message');
      socketService.off('user_typing');
      socketService.off('user_stopped_typing');
    };
  }, [chatId, user?.id]);

  // Scroll to bottom when new messages arrive
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages]);

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newMessage.trim()) return;

    // Send message via socket
    socketService.sendMessage(chatId!, newMessage);
    setNewMessage('');
  };

  const getOtherUser = () => {
    if (!chatData) return null;
    
    if (user?.role === 'user') {
      return {
        name: chatData.participants?.helper?.userId?.name || 'Helper',
        type: chatData.participants?.helper?.profession || 'Service Provider',
        status: 'Online',
        avatar: `https://images.unsplash.com/photo-1472099645785-5ba87ac005-c9cc949eb9da?w=150&h=150&fit=crop&crop=face`
      };
    } else {
      return {
        name: chatData.participants?.user?.name || 'Client',
        type: 'Client',
        status: 'Online',
        avatar: `https://images.unsplash.com/photo-1494790108755-2616b612b786?w=150&h=150&fit=crop&crop=face`
      };
    }
  };

  const otherUser = getOtherUser();

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-[#00B9F7] border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-gray-600">Loading chat...</p>
        </div>
      </div>
    );
  }

  if (!otherUser) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center">
        <div className="text-center">
          <p className="text-gray-600">Chat not found</p>
        </div>
      </div>
    );
  }
  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-white border-b border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto flex items-center justify-between">
          <div className="flex items-center space-x-4">
            <Link
              to={user?.type === 'user' ? '/dashboard/user' : '/dashboard/helper'}
              className="text-[#00B9F7] hover:text-blue-600 transition-colors"
            >
              <ArrowLeft className="w-6 h-6" />
            </Link>
            
            <div className="flex items-center space-x-3">
              <div className="w-10 h-10 rounded-full overflow-hidden">
                <img
                  src={otherUser.avatar}
                  alt={otherUser.name}
                  className="w-full h-full object-cover"
                />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900">{otherUser.name}</h3>
                <div className="flex items-center space-x-2">
                  <div className="w-2 h-2 bg-green-500 rounded-full"></div>
                  <span className="text-sm text-gray-600">{otherUser.status}</span>
                </div>
              </div>
            </div>
          </div>

          <div className="flex items-center space-x-3">
            <button className="p-2 text-gray-600 hover:text-[#00B9F7] transition-colors">
              <Phone className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-[#00B9F7] transition-colors">
              <Video className="w-5 h-5" />
            </button>
            <button className="p-2 text-gray-600 hover:text-[#00B9F7] transition-colors">
              <MoreVertical className="w-5 h-5" />
            </button>
          </div>
        </div>
      </div>

      {/* Connection Status */}
      {chatData && (
        <div className="bg-green-50 border-b border-green-200 px-4 py-2">
          <div className="max-w-4xl mx-auto flex items-center space-x-2">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm text-green-700">Connected via WebSocket - Real-time messaging active</span>
          </div>
        </div>
      )}

      {/* Messages */}
      <div className="max-w-4xl mx-auto px-4 py-6 h-[calc(100vh-200px)] overflow-y-auto">
        <div className="space-y-4">
          {messages.map((message) => {
            if (message.messageType === 'system') {
              return (
                <div key={message._id || message.senderId + message.timestamp} className="flex justify-center">
                  <div className="bg-blue-100 text-blue-800 px-4 py-2 rounded-full text-sm">
                    {message.message}
                  </div>
                </div>
              );
            }

            const isCurrentUser = (user?.role === 'user' && message.senderType === 'user') || 
                                 (user?.role === 'helper' && message.senderType === 'helper');
            
            return (
              <div
                key={message._id || message.senderId + message.timestamp}
                className={`flex ${isCurrentUser ? 'justify-end' : 'justify-start'}`}
              >
                <div className={`max-w-xs lg:max-w-md px-4 py-3 rounded-2xl ${
                  isCurrentUser
                    ? 'bg-[#00B9F7] text-white'
                    : 'bg-white text-gray-900 border border-gray-200'
                }`}>
                  <p className="text-sm">{message.message}</p>
                  <p className={`text-xs mt-1 ${
                    isCurrentUser ? 'text-blue-100' : 'text-gray-500'
                  }`}>
                    {new Date(message.timestamp).toLocaleTimeString([], { 
                      hour: '2-digit', 
                      minute: '2-digit' 
                    })}
                  </p>
                </div>
              </div>
            );
          })}
          
          {/* Typing indicator */}
          {typing && (
            <div className="flex justify-start">
              <div className="bg-gray-200 px-4 py-3 rounded-2xl">
                <div className="flex space-x-1">
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce"></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.1s' }}></div>
                  <div className="w-2 h-2 bg-gray-500 rounded-full animate-bounce" style={{ animationDelay: '0.2s' }}></div>
                </div>
              </div>
            </div>
          )}
          
          <div ref={messagesEndRef} />
        </div>
      </div>

      {/* Message Input */}
      <div className="bg-white border-t border-gray-200 px-4 py-4">
        <div className="max-w-4xl mx-auto">
          <form onSubmit={handleSendMessage} className="flex space-x-4">
            <input
              type="text"
              value={newMessage}
              onChange={(e) => {
                setNewMessage(e.target.value);
                
                // Handle typing indicators
                if (e.target.value.trim()) {
                  socketService.startTyping(chatId!);
                } else {
                  socketService.stopTyping(chatId!);
                }
              }}
              onBlur={() => socketService.stopTyping(chatId!)}
              className="flex-1 px-4 py-3 border border-gray-300 rounded-xl focus:ring-2 focus:ring-[#00B9F7] focus:border-transparent"
              placeholder="Type your message..."
            />
            <button
              type="submit"
              className="bg-[#00B9F7] text-white p-3 rounded-xl hover:bg-blue-600 transition-colors"
            >
              <Send className="w-5 h-5" />
            </button>
          </form>
        </div>
      </div>
    </div>
  );
};

export default Chat;