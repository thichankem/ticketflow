import promosService from '../services/promos.service.js';
import { asyncHandler } from '../utils/http.js';

export default {
  create: asyncHandler(async (req, res) => {
    const promo = await promosService.createPromo(req.params.id, req.body, req.user);
    return res.status(201).json({ promo });
  }),

  validate: asyncHandler(async (req, res) => {
    const result = await promosService.validatePromo(req.params.id, req.body.code, req.body.subtotal);
    return res.status(200).json(result);
  }),

  list: asyncHandler(async (req, res) => {
    const promos = await promosService.listPromos(req.params.id, req.user);
    return res.status(200).json({ promos });
  }),

  update: asyncHandler(async (req, res) => {
    const promo = await promosService.updatePromo(req.params.id, req.params.promoId, req.body, req.user);
    return res.status(200).json({ promo });
  }),

  delete: asyncHandler(async (req, res) => {
    await promosService.deletePromo(req.params.id, req.params.promoId, req.user);
    return res.status(200).json({ message: 'Promo code deleted successfully' });
  }),
};
