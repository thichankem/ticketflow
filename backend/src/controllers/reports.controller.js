import reportsService from '../services/reports.service.js';
import { asyncHandler } from '../utils/http.js';

export const reportsController = {
  createReport: asyncHandler(async (req, res) => {
    const user = req.user || null;
    const { target_type = 'EVENT', target_id = null, target_title = null, reason, description, reporter_name = null, reporter_email = null } = req.body;

    const report = await reportsService.createReport({
      reporterId: user?.id || null,
      reporterName: user ? (user.name || user.email) : reporter_name,
      reporterEmail: user ? user.email : reporter_email,
      reporterRole: user ? (user.role || 'ATTENDEE') : 'ATTENDEE',
      targetType: target_type,
      targetId: target_id,
      targetTitle: target_title,
      reason,
      description,
    });

    return res.status(201).json({
      success: true,
      message: 'Your report has been submitted successfully. Administrators will review it shortly.',
      report,
    });
  }),

  getMyReports: asyncHandler(async (req, res) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Unauthorized', message: 'Please log in to view submitted reports' });
    }
    const reports = await reportsService.getUserReports(req.user.id);
    return res.status(200).json({ success: true, reports });
  }),

  getReports: asyncHandler(async (req, res) => {
    const { status = 'ALL', role = 'ALL', target_type = 'ALL', search = '', limit = 100, offset = 0 } = req.query;
    const reports = await reportsService.getReports({
      status, role, targetType: target_type, search,
      limit: Number(limit) || 100,
      offset: Number(offset) || 0,
    });
    return res.status(200).json({ success: true, reports });
  }),

  getReportStats: asyncHandler(async (_req, res) => {
    const stats = await reportsService.getReportStats();
    return res.status(200).json({ success: true, stats });
  }),

  getReportById: asyncHandler(async (req, res) => {
    const report = await reportsService.getReportById(req.params.id);
    if (!report) return res.status(404).json({ error: 'Not Found', message: 'Report not found' });
    return res.status(200).json({ success: true, report });
  }),

  updateReport: asyncHandler(async (req, res) => {
    const { status, admin_notes } = req.body;
    const report = await reportsService.updateReport(req.params.id, {
      status, adminNotes: admin_notes, resolvedBy: req.user?.id || null,
    });
    return res.status(200).json({ success: true, message: 'Report status updated successfully', report });
  }),
};

export default reportsController;
