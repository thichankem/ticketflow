import newsService from '../services/news.service.js';
import { asyncHandler } from '../utils/http.js';

export default {
  list: asyncHandler(async (req, res) => {
    const { category, search, event_id, author_id, my, limit, page } = req.query;
    const authorId = (my === 'true' || my === true) && req.user ? req.user.id : author_id;
    const posts = await newsService.getPosts({ category, search, eventId: event_id, authorId, limit, page });
    return res.status(200).json({ posts });
  }),

  listMyPosts: asyncHandler(async (req, res) => {
    const { category, search, event_id, limit, page } = req.query;
    const posts = await newsService.getPosts({ category, search, eventId: event_id, authorId: req.user?.id, limit, page });
    return res.status(200).json({ posts });
  }),

  getById: asyncHandler(async (req, res) => {
    const post = await newsService.getPostById(req.params.id);
    return res.status(200).json({ post });
  }),

  related: asyncHandler(async (req, res) => {
    const { posts, meta } = await newsService.getRelatedPosts(req.params.id, { limit: req.query.limit });
    return res.status(200).json({ posts, algorithm: meta.algorithm, meta });
  }),

  create: asyncHandler(async (req, res) => {
    const post = await newsService.createPost(req.body, req.user);
    return res.status(201).json({ success: true, post });
  }),

  update: asyncHandler(async (req, res) => {
    const post = await newsService.updatePost(req.params.id, req.body, req.user);
    return res.status(200).json({ success: true, post });
  }),

  delete: asyncHandler(async (req, res) => {
    const result = await newsService.deletePost(req.params.id, req.user);
    return res.status(200).json(result);
  }),
};
