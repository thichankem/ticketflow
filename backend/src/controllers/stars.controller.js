import starsService from '../services/stars.service.js';
import { asyncHandler } from '../utils/http.js';

export default {
  list: asyncHandler(async (req, res) => {
    const { search, genre, role, limit, page } = req.query;
    const result = await starsService.getStars({ search, genre, role, limit, page });
    return res.status(200).json(result);
  }),

  getMy: asyncHandler(async (req, res) => {
    const star = await starsService.getMyOrganizerStar(req.user);
    return res.status(200).json({ star });
  }),

  getById: asyncHandler(async (req, res) => {
    const star = await starsService.getStarById(req.params.id);
    if (!star) return res.status(404).json({ error: 'Nghệ sĩ hoặc ban tổ chức không tồn tại' });
    return res.status(200).json({ star });
  }),

  related: asyncHandler(async (req, res) => {
    const result = await starsService.getRelatedStars(req.params.id, { limit: req.query.limit });
    if (!result) return res.status(404).json({ error: 'Nghệ sĩ hoặc ban tổ chức không tồn tại' });
    return res.status(200).json({ stars: result.stars, algorithm: result.meta.algorithm, meta: result.meta });
  }),

  toggleFollow: asyncHandler(async (req, res) => {
    const userIdOrSession = req.user ? req.user.id : (req.headers['x-session-id'] || req.ip);
    const result = await starsService.toggleFollow(req.params.id, userIdOrSession, req.user?.id || null);
    return res.status(200).json(result);
  }),

  update: asyncHandler(async (req, res) => {
    const star = await starsService.updateStar(req.params.id, req.body, req.user);
    if (!star) return res.status(404).json({ error: 'Không tìm thấy hồ sơ để cập nhật' });
    return res.status(200).json({ success: true, star });
  }),
};
