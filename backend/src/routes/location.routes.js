import { Router } from 'express';
import locationService from '../services/location.service.js';

const router = Router();

router.get('/provinces', (_req, res) => {
  res.status(200).json({ provinces: locationService.getProvinces() });
});

export default router;
