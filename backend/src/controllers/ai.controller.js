import aiService from '../services/ai.service.js';
import { asyncHandler, httpError } from '../utils/http.js';

export default {
  chat: asyncHandler(async (req, res) => {
    const { message, previous_interaction_id, current_event_id, user_province } = req.body || {};
    if (!message || !String(message).trim()) {
      throw httpError(400, 'Vui lòng nhập nội dung câu hỏi.');
    }

    const result = await aiService.chat({
      message: String(message).trim().slice(0, 1000),
      previousInteractionId: previous_interaction_id || null,
      currentEventId: current_event_id ? Number(current_event_id) : null,
      userProvince: user_province || null,
    });

    return res.status(200).json(result);
  }),

  status: asyncHandler(async (_req, res) => {
    return res.status(200).json({
      gemini_configured: aiService.isConfigured(),
      model: process.env.GEMINI_MODEL || 'gemini-3.5-flash-lite',
    });
  }),
};
