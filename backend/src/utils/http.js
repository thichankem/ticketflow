import crypto from 'node:crypto';
import { generateShortId } from './id.js';
import * as XLSX from 'xlsx';

export function httpError(statusCode, message, code) {
  const err = new Error(message);
  err.statusCode = statusCode;
  if (code) err.code = code;
  return err;
}

export const asyncHandler = (fn) => (req, res, next) =>
  Promise.resolve(fn(req, res, next)).catch(next);

export function parseJsonValue(value, fallback = {}) {
  if (value === null || value === undefined || value === '') return fallback;
  if (typeof value === 'object') return value;
  try {
    const parsed = JSON.parse(value);
    return parsed ?? fallback;
  } catch {
    return fallback;
  }
}

export function padCatalogId(id, modulo = 200) {
  const num = Number(id);
  const index = num > 0 ? ((num - 1) % modulo) + 1 : 1;
  return String(index).padStart(3, '0');
}

export function generateTicketBarcode() {
  return `TKT-${crypto.randomBytes(6).toString('hex').toUpperCase()}`;
}

export function extractUploadPayload(req, defaultName, defaultMime = 'image/webp') {
  const fileData = req.file ? req.file.buffer : req.body?.fileData;
  if (!fileData) {
    throw httpError(400, 'Image data (uploaded file or fileData) is required.');
  }
  return {
    fileData,
    fileName: req.file?.originalname || req.body?.fileName || defaultName,
    mimeType: req.file?.mimetype || req.body?.mimeType || defaultMime,
  };
}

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

export async function requireEventOwner(eventId, user, requireExists = true, allowOrganizerId = false) {
  const { default: eventsService } = await import('../services/events.service.js');
  const ev = await eventsService.getEventById(Number(eventId), user);
  if (requireExists || ev) {
    assertEventOwnership(ev, user, 'Event not found', 'Forbidden: Event does not belong to user account', allowOrganizerId);
  }
  return ev;
}

export function normalizeTier(t) {
  return {
    ...t,
    id: Number(t.id),
    event_id: Number(t.event_id),
    price: Number(t.price),
    initial_quantity: Number(t.initial_quantity),
    remaining_quantity: Number(t.remaining_quantity),
    total_quantity: Number(t.total_quantity ?? t.initial_quantity),
    min_per_order: Number(t.min_per_order ?? 1),
    max_per_order: Number(t.max_per_order ?? 10),
    name: t.name || t.title,
    title: t.title || t.name,
    type: t.type || t.tier_type,
    tier_type: t.tier_type || t.type,
    is_hidden: Boolean(t.is_hidden),
  };
}

export async function provisionUserAccount(queryFn, { userId, name, email, role = null }) {
  const accRes = await queryFn(
    `INSERT INTO accounts (name, email, short_id, currency_code, timezone, created_at, updated_at)
     VALUES ($1, $2, $3, 'VND', 'UTC', NOW(), NOW()) RETURNING id`,
    [name, email, generateShortId('acc')]
  );
  if (accRes.rowCount === 0) return null;
  const accountId = Number(accRes.rows[0].id);
  await queryFn('UPDATE users SET account_id = $1 WHERE id = $2', [accountId, userId]);
  if (role) {
    await queryFn(
      `INSERT INTO account_users (account_id, user_id, role, is_account_owner, status)
       VALUES ($1, $2, $3, true, 'ACTIVE')`,
      [accountId, userId, role]
    );
  }
  return accountId;
}
