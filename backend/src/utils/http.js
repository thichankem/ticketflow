import * as XLSX from 'xlsx';

/**
 * Create an Error with HTTP statusCode (and optional error code).
 */
export function httpError(statusCode, message, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (code) err.code = code;
  return err;
}

/**
 * Wrap an Express route/controller handler to forward rejected promises to next(err).
 */
export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

/**
 * Serialize array-of-arrays (or object rows) to an .xlsx download response.
 */
export function sendXlsx(res, filename, sheetName, rows, colWidths) {
  const wb = XLSX.utils.book_new();
  const ws = Array.isArray(rows[0]) ? XLSX.utils.aoa_to_sheet(rows) : XLSX.utils.json_to_sheet(rows);
  if (Array.isArray(colWidths) && colWidths.length > 0) {
    ws['!cols'] = colWidths.map((wch) => ({ wch }));
  }
  XLSX.utils.book_append_sheet(wb, ws, sheetName);
  const buffer = XLSX.write(wb, { type: 'buffer', bookType: 'xlsx' });

  res.setHeader(
    'Content-Type',
    'application/vnd.openxmlformats-officedocument.spreadsheetml.sheet'
  );
  res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
  return res.status(200).send(buffer);
}

/**
 * Verify that `event` exists and `user` is permitted to manage it (ADMIN or matching account_id).
 */
export function assertEventOwnership(
  event,
  user,
  notFoundMsg = 'Event not found',
  forbiddenMsg = 'Forbidden: Access denied for this event',
  allowOrganizerId = false
) {
  if (!event) {
    throw httpError(404, notFoundMsg);
  }
  const userAccountId = user?.account_id ?? user?.accountId ?? user?.id;
  const isOwner =
    Number(event.account_id) === Number(userAccountId) ||
    (allowOrganizerId && Number(event.organizer_id) === Number(user?.id));
  if (user && user.role !== 'ADMIN' && !isOwner) {
    throw httpError(403, forbiddenMsg);
  }
  return event;
}

/**
 * Load an event by ID and verify ownership (ADMIN or matching account_id).
 */
export async function requireEventOwner(eventId, user, requireExists = true, allowOrganizerId = false) {
  const { default: eventsService } = await import('../services/events.service.js');
  const ev = await eventsService.getEventById(Number(eventId), user);
  if (requireExists || ev) {
    assertEventOwnership(ev, user, 'Event not found', 'Forbidden: Event does not belong to user account', allowOrganizerId);
  }
  return ev;
}
