import ticketsService from '../services/tickets.service.js';
import { asyncHandler } from '../utils/http.js';

export default {
  list: asyncHandler(async (req, res) => {
    const includeHidden = req.user?.role === 'ORGANIZER' || req.user?.role === 'ADMIN';
    const tiers = await ticketsService.listByEventId(req.params.id, includeHidden);
    return res.status(200).json({ tiers });
  }),

  create: asyncHandler(async (req, res) => {
    const tier = await ticketsService.createTier(req.params.id, req.body, req.user);
    return res.status(201).json({ tier });
  }),

  update: asyncHandler(async (req, res) => {
    const tier = await ticketsService.updateTier(req.params.id, req.params.tierId, req.body, req.user);
    return res.status(200).json({ message: 'Ticket tier updated successfully', tier });
  }),

  delete: asyncHandler(async (req, res) => {
    await ticketsService.deleteTier(req.params.id, req.params.tierId, req.user);
    return res.status(200).json({ message: 'Ticket tier deleted successfully' });
  }),
};
