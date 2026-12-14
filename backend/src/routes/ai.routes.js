import { Router } from 'express';
import aiController from '../controllers/ai.controller.js';
import { optionalAuthenticateToken } from '../middleware/auth.middleware.js';
import { aiChatRateLimiter } from '../middleware/rate-limiter.middleware.js';

const router = Router();

router.get('/status', aiController.status);
router.post('/chat', aiChatRateLimiter, optionalAuthenticateToken, aiController.chat);

export default router;
