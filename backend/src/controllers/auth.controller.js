import authService from '../services/auth.service.js';
import storageService from '../services/storage.service.js';
import { recordUserActivity, activeUserSessions } from '../middleware/auth.middleware.js';
import { asyncHandler } from '../utils/http.js';

const setRefreshCookie = (res, refreshToken) => {
  res.cookie('refreshToken', refreshToken, {
    httpOnly: true,
    path: '/api/auth',
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
};

export default {
  register: asyncHandler(async (req, res) => {
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({ error: 'Missing required registration fields' });
    }
    const { user, token, refreshToken } = await authService.register({ name, email, password, role });
    if (user?.id) recordUserActivity(user.id);
    setRefreshCookie(res, refreshToken);
    return res.status(201).json({ success: true, message: 'Account registered successfully', user, token, accessToken: token });
  }),

  login: asyncHandler(async (req, res) => {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password required' });
    }
    const { user, token, refreshToken } = await authService.login({ email, password });
    if (user?.id) recordUserActivity(user.id);
    setRefreshCookie(res, refreshToken);
    return res.status(200).json({ success: true, user, token, accessToken: token });
  }),

  refresh: asyncHandler(async (req, res) => {
    const refreshToken = req.cookies?.refreshToken;
    if (!refreshToken) return res.status(401).json({ error: 'Unauthorized', message: 'Missing refresh token' });
    const { token } = await authService.refreshToken(refreshToken);
    return res.status(200).json({ success: true, token, accessToken: token });
  }),

  me: asyncHandler(async (req, res) => {
    if (!req.user) return res.status(401).json({ error: 'Unauthorized' });
    const user = await authService.getUserById(req.user.id);
    if (!user) return res.status(404).json({ error: 'User not found' });
    return res.status(200).json({
      user: {
        id: user.id, name: user.name, email: user.email, phone: user.phone || '',
        role: user.role, account_id: user.account_id || null, avatar_url: user.avatar_url || user.avatar || '', description: user.description || '',
      },
    });
  }),

  uploadAvatar: asyncHandler(async (req, res) => {
    const fileData = req.file ? req.file.buffer : req.body.fileData;
    if (!fileData) return res.status(400).json({ error: 'Image data (uploaded file or fileData) is required.' });

    const result = await storageService.uploadUserAvatar({
      fileData,
      fileName: req.file?.originalname || req.body.fileName || 'avatar.webp',
      mimeType: req.file?.mimetype || req.body.mimeType || 'image/webp',
      user: req.user,
    });

    return res.status(200).json({
      success: true,
      message: 'Avatar uploaded successfully',
      url: result.url,
      path: result.path,
      key: result.key,
      metadata: result.metadata,
    });
  }),

  updateProfile: asyncHandler(async (req, res) => {
    if (!req.user?.id) return res.status(401).json({ error: 'Unauthorized' });
    const { name, email, phone, avatar_url, avatar, description, cover_url, cover, genre, location, quote, website, office } = req.body;
    const result = await authService.updateProfile(req.user.id, {
      name, email, phone, description, genre, location, quote, website, office,
      avatar_url: avatar_url !== undefined ? avatar_url : avatar,
      cover_url: cover_url !== undefined ? cover_url : cover,
    });
    return res.status(200).json({ success: true, message: 'Profile updated successfully', user: result.user || result, token: result.token });
  }),

  changePassword: asyncHandler(async (req, res) => {
    if (!req.user?.id) return res.status(401).json({ error: 'Unauthorized' });
    const { currentPassword, newPassword } = req.body;
    return res.status(200).json(await authService.changePassword(req.user.id, { currentPassword, newPassword }));
  }),

  heartbeat: asyncHandler(async (req, res) => {
    if (req.user?.id) recordUserActivity(req.user.id);
    return res.status(200).json({ success: true, timestamp: Date.now() });
  }),

  logout: asyncHandler(async (req, res) => {
    if (req.user?.id) activeUserSessions.delete(Number(req.user.id));
    res.clearCookie('refreshToken', { path: '/api/auth' });
    return res.status(200).json({ success: true, message: 'Logged out successfully' });
  }),
};
