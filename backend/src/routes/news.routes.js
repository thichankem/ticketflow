/**
 * News & Organizer Posts Routes
 * File: backend/src/routes/news.routes.js
 */

import { Router } from 'express';
import newsController from '../controllers/news.controller.js';
import { authenticateToken } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/rbac.middleware.js';

const router = Router();

// Organizer route to get own posts (must be before /:id)
router.get('/my', authenticateToken, requireRole('ORGANIZER', 'ADMIN'), newsController.listMyPosts);

// Public routes for attendees and visitors
router.get('/', newsController.list);
router.get('/:id/related', newsController.related);
router.get('/:id', newsController.getById);

// Protected routes for Organizers and Platform Admins
router.post('/', authenticateToken, requireRole('ORGANIZER', 'ADMIN'), newsController.create);
router.put('/:id', authenticateToken, requireRole('ORGANIZER', 'ADMIN'), newsController.update);
router.delete('/:id', authenticateToken, requireRole('ORGANIZER', 'ADMIN'), newsController.delete);

export default router;
