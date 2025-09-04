import express from 'express';
import { body } from 'express-validator';
import { auth } from '../middleware/auth';
import {
  getChatMessages,
  sendMessage,
  markMessagesAsRead,
  getUserChats
} from '../controllers/chatController';

const router = express.Router();

// All routes require authentication
router.use(auth);

// Validation rules
const sendMessageValidation = [
  body('message').trim().notEmpty().withMessage('Message cannot be empty'),
  body('messageType').optional().isIn(['text', 'image', 'file']).withMessage('Invalid message type')
];

// Chat routes
router.get('/user', getUserChats);
router.get('/:bookingId', getChatMessages);
router.post('/:chatId/messages', sendMessageValidation, sendMessage);
router.put('/:chatId/read', markMessagesAsRead);

export default router;