import starsService from '../services/stars.service.js';
import { asyncHandler } from '../utils/http.js';

function setPublicCacheHeaders(res, sMaxAge = 30, swr = 120) {
  res.setHeader(
    'Cache-Control',
    `public, max-age=0, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`
  );
  res.setHeader(
    'CDN-Cache-Control',
    `public, s-maxage=${sMaxAge}, stale-while-revalidate=${swr}`
  );
}

export default {
  list: asyncHandler(async (req, res) => {
    const { search, genre, role, limit, page } = req.query;
    const summary = req.query.detail !== '1';
    const result = await starsService.getStars({ search, genre, role, limit, page, summary });
    setPublicCacheHeaders(res, 30, 120);
    return res.status(200).json(result);
  }),

  getMy: asyncHandler(async (req, res) => {
    const star = await starsService.getMyOrganizerStar(req.user);
    res.setHeader('Cache-Control', 'no-store');
    return res.status(200).json({ star });
  }),

  getById: asyncHandler(async (req, res) => {
    const star = await starsService.getStarById(req.params.id);
    if (!star) return res.status(404).json({ error: 'Nghệ sĩ hoặc ban tổ chức không tồn tại' });
    setPublicCacheHeaders(res, 30, 120);
    return res.status(200).json({ star });
  }),

  related: asyncHandler(async (req, res) => {
    const result = await starsService.getRelatedStars(req.params.id, { limit: req.query.limit });
    if (!result) return res.status(404).json({ error: 'Nghệ sĩ hoặc ban tổ chức không tồn tại' });
    setPublicCacheHeaders(res, 60, 300);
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
