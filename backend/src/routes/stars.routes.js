/**
 * Stars & Artists Routes
 * File: backend/src/routes/stars.routes.js
 */

import { Router } from 'express';
import starsController from '../controllers/stars.controller.js';
import { authenticateToken, optionalAuthenticateToken } from '../middleware/auth.middleware.js';
import { requireRole } from '../middleware/rbac.middleware.js';

const router = Router();

// Organizer's own linked Star profile (must be before /:id)
router.get('/my', authenticateToken, requireRole('ORGANIZER', 'ADMIN'), starsController.getMy);

// Public routes for attendees and visitors
router.get('/', starsController.list);
router.get('/:id/related', starsController.related);
router.get('/:id', starsController.getById);

// Update star / organizer profile (authenticated owner or admin only)
router.put('/:id', authenticateToken, requireRole('ORGANIZER', 'ADMIN'), starsController.update);

// Toggle follow artist/star
router.post('/:id/follow', optionalAuthenticateToken, starsController.toggleFollow);

export default router;
