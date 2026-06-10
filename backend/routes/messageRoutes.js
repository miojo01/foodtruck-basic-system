import express from 'express';
import { getMessages, createMessage, deleteMessage } from '../controllers/messageController.js';
import { authenticateToken } from '../middlewares/authMiddleware.js';

const router = express.Router();

// Pública (para envio do formulário de contato)
router.post('/', createMessage);

// Privadas (Admin)
router.get('/', authenticateToken, getMessages);
router.delete('/:id', authenticateToken, deleteMessage);

export default router;
