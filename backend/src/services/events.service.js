import { query } from '../config/db.js';
import {
  httpError,
  assertEventOwnership,
  normalizeTier,
  padCatalogId,
  parseJsonValue,
  requireEventOwner,
} from '../utils/http.js';
import storageService from './storage.service.js';
import locationService from './location.service.js';
import ticketsService from './tickets.service.js';
import refundService from './refund.service.js';

export function resolveImageUrl(pathOrUrl) {
  if (!pathOrUrl || typeof pathOrUrl !== 'string') return null;
  const trimmed = pathOrUrl.trim();
  if (!trimmed) return null;
  if (trimmed.startsWith('http://') || trimmed.startsWith('https://') || trimmed.startsWith('/uploads/')) {
    return trimmed;
  }
  if (trimmed.startsWith('/')) {
    return null;
  }
  return storageService.getPublicUrl('event-images', trimmed);
}

const eventCatalogMediaUrl = (id, kind = 'cover') =>
  storageService.getPublicUrl('event-images', `catalog/events/${padCatalogId(id)}/${kind}.webp`);

const defaultRefundPolicy = {
  allow_refund: true,
  max_days_after_order: 7,
  min_days_before_event: 3,
  refund_percentage: 100,
};

function formatEvent(r) {
  const locDetails = parseJsonValue(r.location_details, {});
  const rawCover = r.cover || r.image_url || locDetails.cover || locDetails.image_url;
  const coverImg = resolveImageUrl(rawCover) || eventCatalogMediaUrl(r.id, 'cover');
  const rawBanner = r.banner || r.banner_url || locDetails.banner || locDetails.banner_url;
  const bannerImg = resolveImageUrl(rawBanner) || eventCatalogMediaUrl(r.id, 'banner') || coverImg;
  const rawSeatMap = r.seat_map_url || locDetails.seat_map_url;
  const resolvedProv =
    locationService.getProvinceByCode(r.province_code) ||
    locationService.findProvince(locDetails.province_name || r.province) ||
    locationService.findProvince(r.location);
  const fallbackBlocks = r.description ? [{ type: 'paragraph', text: r.description }] : [];
  const resolvedBlocks = r.blocks || r.blog_blocks || locDetails.blog_blocks || fallbackBlocks;

  return {
    ...r,
    id: Number(r.id),
    account_id: Number(r.account_id),
    category: r.category || 'TECH',
    province_code: resolvedProv?.code || r.province_code || 'HCM',
    province: resolvedProv?.name || locDetails.province_name || 'TP. Hồ Chí Minh',
    location: r.location || 'TP. Hồ Chí Minh',
    venue_name: locDetails.venue_name || locDetails.venue || r.location_name || null,
    street_address: locDetails.street_address || null,
    checkin_note: locDetails.checkin_note || null,
    map_query: locDetails.map_query || r.location || r.location_name || 'TP. Hồ Chí Minh',
    cover: coverImg,
    image_url: coverImg,
    banner: bannerImg,
    banner_url: bannerImg,
    tags: r.tags || locDetails.tags || ['Event', r.category || 'Tech'],
    blog_blocks: r.blog_blocks || locDetails.blog_blocks || fallbackBlocks,
    blocks: resolvedBlocks,
    pdf_attachments: Array.isArray(r.pdf_attachments) && r.pdf_attachments.length > 0
      ? r.pdf_attachments
      : (Array.isArray(locDetails.pdf_attachments) ? locDetails.pdf_attachments : []),
    refund_policy: r.refund_policy || locDetails.refund_policy || defaultRefundPolicy,
    seat_map_url: resolveImageUrl(rawSeatMap) || null,
    ticket_tiers: (r.ticket_tiers || []).map(normalizeTier),
  };
}

const buildEventSelectSql = (whereSql, tierFilterSql) => `
  SELECT
    e.*,
    e.start_date AS starts_at,
    e.end_date AS ends_at,
    COALESCE(
      json_agg(
        json_build_object(
          'id', t.id, 'event_id', t.event_id, 'name', t.title, 'title', t.title,
          'type', t.type, 'tier_type', t.type, 'price', t.price,
          'total_quantity', t.initial_quantity, 'initial_quantity', t.initial_quantity,
          'remaining_quantity', t.remaining_quantity,
          'min_per_order', t.min_per_order, 'max_per_order', t.max_per_order,
          'is_hidden', t.is_hidden
        )
      ) FILTER (WHERE t.id IS NOT NULL AND ${tierFilterSql}),
      '[]'::json
    ) AS ticket_tiers
  FROM events e
  LEFT JOIN ticket_tiers t ON e.id = t.event_id
  WHERE ${whereSql}
  GROUP BY e.id
`;

class EventsService {
  async listEvents() {
    const sql = `${buildEventSelectSql('e.deleted_at IS NULL', 't.is_hidden = false')} ORDER BY e.id ASC`;
    const res = await query(sql);
    return (res.rows || []).map(formatEvent);
  }

  async getEventById(id, user = null) {
    const numId = Number(id);
    const includeHidden = Boolean(user && (user.role === 'ADMIN' || user.role === 'ORGANIZER'));
    const sql = buildEventSelectSql('e.id = $1 AND e.deleted_at IS NULL', '(t.is_hidden = false OR $2 = true)');
    const res = await query(sql, [numId, includeHidden]);
    return res.rowCount > 0 ? formatEvent(res.rows[0]) : null;
  }

  async createEvent(user, eventData) {
    const {
      title,
      description,
      starts_at,
      start_date,
      ends_at,
      end_date,
      status = 'LIVE',
      category = 'TECH',
      location = 'TP. Hồ Chí Minh',
      location_name,
      province_code = 'HCM',
      tags = [],
      blog_blocks = [],
      blocks = [],
      cover,
      image_url,
      banner,
      banner_url,
      pdf_attachments = [],
      refund_policy = defaultRefundPolicy,
      seat_map_url = null,
      commission_rate = 5.00,
    } = eventData;

    if (!title) throw httpError(400, 'Event title is required');

    const accountId = user.account_id || 1;
    const finalStartDate = start_date || starts_at || new Date().toISOString();
    const finalEndDate = end_date || ends_at || new Date(Date.now() + 86400000).toISOString();

    const requestedProvince = eventData.province;
    const matchedProv =
      locationService.getProvinceByCode(province_code) ||
      locationService.findProvince(requestedProvince) ||
      locationService.findProvince(location_name || location);

    if (!matchedProv && (requestedProvince || (location && location !== 'TP. Hồ Chí Minh'))) {
      throw httpError(400, 'Vị trí tổ chức bắt buộc phải là một trong 34 tỉnh thành hợp lệ của Việt Nam.');
    }

    const assignedProv = matchedProv || locationService.getProvinceByCode('HCM');
    const incomingLocDetails = parseJsonValue(eventData.location_details, {});
    const finalVenueName =
      eventData.venue_name ||
      incomingLocDetails.venue_name ||
      location_name ||
      location ||
      assignedProv.name;
    const finalLocationFull = location || finalVenueName || assignedProv.name;
    const finalProvinceCode = assignedProv.code || 'HCM';
    const finalTags = tags && tags.length > 0 ? tags : ['Event', category];
    const finalRefundPolicy = refund_policy || defaultRefundPolicy;
    const finalCover = cover || image_url || null;
    const finalBanner = banner || banner_url || finalCover || null;
    const finalAttachments = Array.isArray(pdf_attachments) ? pdf_attachments : [];

    const locationDetails = JSON.stringify({
      ...incomingLocDetails,
      venue: finalVenueName,
      venue_name: finalVenueName,
      location_name: finalVenueName,
      street_address: eventData.street_address || incomingLocDetails.street_address || finalLocationFull,
      checkin_note: eventData.checkin_note ?? incomingLocDetails.checkin_note ?? '',
      province_code: finalProvinceCode,
      province_name: assignedProv.name,
      map_query: incomingLocDetails.map_query || finalLocationFull,
      tags: finalTags,
      blog_blocks: (blog_blocks && blog_blocks.length > 0)
        ? blog_blocks
        : ((blocks && blocks.length > 0)
          ? blocks
          : [{ type: 'paragraph', text: description || '' }]),
      cover: finalCover,
      banner: finalBanner,
      pdf_attachments: finalAttachments,
      refund_policy: finalRefundPolicy,
      seat_map_url: resolveImageUrl(seat_map_url) || null,
    });

    const slug = title.toLowerCase().replace(/[^a-z0-9]+/g, '-').replace(/(^-|-$)/g, '') || `event-${Date.now()}`;
    const shortId = `ev_${Date.now()}`;
    const sql = `
      INSERT INTO events (
        account_id, title, slug, description, status, start_date, end_date,
        short_id, category, location, location_name, province_code, tags,
        refund_policy, commission_rate, location_details, cover, banner, created_at, updated_at
      )
      VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15, $16, $17, $18, NOW(), NOW())
      RETURNING *, start_date AS starts_at, end_date AS ends_at
    `;
    const res = await query(sql, [
      accountId,
      title,
      slug,
      description || '',
      status,
      finalStartDate,
      finalEndDate,
      shortId,
      category,
      finalLocationFull,
      finalVenueName,
      finalProvinceCode,
      finalTags,
      JSON.stringify(finalRefundPolicy),
      commission_rate,
      locationDetails,
      finalCover,
      finalBanner,
    ]);
    const created = res.rows[0];

    await query(
      `UPDATE event_media_assets
       SET event_id = $1
       WHERE event_id IS NULL AND account_id = $2
         AND (public_url = $3 OR public_url = $4 OR storage_path = $3 OR storage_path = $4)`,
      [created.id, accountId, finalCover, finalBanner]
    ).catch((linkErr) => console.warn('[EventsService.createEvent] Error linking media assets:', linkErr.message));

    await query(
      `INSERT INTO escrow_accounts (event_id, gross_revenue, refunded_amount, current_balance, commission_held, payout_status, updated_at)
       VALUES ($1, 0, 0, 0, 0, 'HOLDING', NOW())
       ON CONFLICT (event_id) DO NOTHING`,
      [created.id]
    ).catch(() => {});

    const rawTiers = eventData.ticket_tiers || eventData.tiers;
    if (Array.isArray(rawTiers) && rawTiers.length > 0) {
      for (const t of rawTiers) {
        try {
          await ticketsService.createTier(created.id, t, user);
        } catch (tierErr) {
          console.warn('[EventsService.createEvent] Error auto-creating tier:', tierErr.message);
        }
      }
    }

    return formatEvent(created);
  }

  async updateEvent(user, id, updates) {
    const numId = Number(id);
    const existing = await requireEventOwner(numId, user);

    const currentDetails = parseJsonValue(existing.location_details, {});
    const updatedCover = updates.cover !== undefined ? updates.cover : (updates.image_url !== undefined ? updates.image_url : existing.cover);
    const updatedBanner = updates.banner !== undefined ? updates.banner : (updates.banner_url !== undefined ? updates.banner_url : (existing.banner || updatedCover));
    const nextStartDate = updates.start_date || updates.starts_at || null;
    const nextEndDate = updates.end_date || updates.ends_at || null;
    const nextCategory = updates.category || null;
    const nextTags = updates.tags || existing.tags || currentDetails.tags;
    const nextBlocks = updates.blog_blocks || updates.blocks || existing.blog_blocks || currentDetails.blog_blocks;
    const nextRefundPolicy = updates.refund_policy || existing.refund_policy || currentDetails.refund_policy;
    const nextSeatMap = updates.seat_map_url !== undefined ? updates.seat_map_url : (existing.seat_map_url || currentDetails.seat_map_url);
    const nextAttachments = Array.isArray(updates.pdf_attachments) ? updates.pdf_attachments : (existing.pdf_attachments || currentDetails.pdf_attachments);

    let nextLocation = updates.location !== undefined ? updates.location : null;
    let nextLocationName = updates.location_name !== undefined ? updates.location_name : null;
    let nextProvinceCode = updates.province_code !== undefined ? updates.province_code : null;

    if (updates.province || updates.province_code || updates.location_name || updates.location) {
      const matchedProv =
        locationService.getProvinceByCode(updates.province_code) ||
        locationService.findProvince(updates.province) ||
        locationService.findProvince(updates.location_name || updates.location);
      if (matchedProv) {
        nextProvinceCode = nextProvinceCode || matchedProv.code;
        nextLocationName = nextLocationName || updates.location_name || updates.location || matchedProv.name;
        nextLocation = nextLocation || updates.location || matchedProv.name;
      }
    }

    const incomingLocDetails = parseJsonValue(updates.location_details, {});
    const mergedDetails = JSON.stringify({
      ...currentDetails,
      ...incomingLocDetails,
      venue: updates.venue_name || nextLocationName || nextLocation || currentDetails.venue,
      venue_name: updates.venue_name || incomingLocDetails.venue_name || nextLocationName || currentDetails.venue_name,
      location_name: nextLocationName || currentDetails.location_name,
      street_address: updates.street_address || incomingLocDetails.street_address || currentDetails.street_address,
      checkin_note: updates.checkin_note !== undefined ? updates.checkin_note : (incomingLocDetails.checkin_note ?? currentDetails.checkin_note),
      map_query: incomingLocDetails.map_query || nextLocation || currentDetails.map_query,
      province_code: nextProvinceCode || currentDetails.province_code,
      cover: updatedCover,
      banner: updatedBanner,
      tags: nextTags,
      blog_blocks: nextBlocks,
      pdf_attachments: nextAttachments,
      refund_policy: nextRefundPolicy,
      seat_map_url: resolveImageUrl(nextSeatMap) || nextSeatMap || null,
    });

    const sql = `
      UPDATE events
      SET title = COALESCE($1, title),
          description = COALESCE($2, description),
          status = COALESCE($3, status),
          category = COALESCE($4, category),
          start_date = COALESCE($5, start_date),
          end_date = COALESCE($6, end_date),
          location = COALESCE($7, location),
          location_name = COALESCE($8, location_name),
          province_code = COALESCE($9, province_code),
          tags = COALESCE($10, tags),
          refund_policy = COALESCE($11, refund_policy),
          pdf_attachments = COALESCE($12, pdf_attachments),
          location_details = $13,
          cover = COALESCE($14, cover),
          banner = COALESCE($15, banner),
          updated_at = NOW()
      WHERE id = $16
      RETURNING *, start_date AS starts_at, end_date AS ends_at
    `;
    const res = await query(sql, [
      updates.title ?? null,
      updates.description ?? null,
      updates.status ? String(updates.status).toUpperCase().trim() : null,
      nextCategory,
      nextStartDate,
      nextEndDate,
      nextLocation,
      nextLocationName,
      nextProvinceCode,
      Array.isArray(updates.tags) ? updates.tags : null,
      updates.refund_policy ? JSON.stringify(updates.refund_policy) : null,
      Array.isArray(updates.pdf_attachments) ? JSON.stringify(updates.pdf_attachments) : null,
      mergedDetails,
      updatedCover ?? null,
      updatedBanner ?? null,
      numId,
    ]);

    for (const [prevUrl, nextUrl] of [[existing.cover, updatedCover], [existing.banner, updatedBanner]]) {
      if (prevUrl && prevUrl !== nextUrl) {
        const oldPath = storageService.extractStoragePath(prevUrl);
        if (oldPath && oldPath.startsWith('events/')) {
          storageService.deleteFile('event-images', oldPath).catch(() => {});
          query('DELETE FROM event_media_assets WHERE storage_path = $1', [oldPath]).catch(() => {});
        }
      }
    }

    await query(
      `UPDATE event_media_assets
       SET event_id = $1
       WHERE event_id IS NULL AND (public_url = $2 OR public_url = $3 OR storage_path = $2 OR storage_path = $3)`,
      [numId, updatedCover, updatedBanner]
    ).catch(() => {});

    return formatEvent(res.rows[0]);
  }

  async deleteEvent(user, id) {
    const numId = Number(id);
    const existing = await this.getEventById(numId, user);
    assertEventOwnership(
      existing && !existing.deleted_at ? existing : null,
      user,
      'Event not found',
      'Forbidden: Event does not belong to user account'
    );

    let refundedOrdersCount = 0;
    let refundedAmount = 0;
    let massRefundResult = null;
    let refundError = null;
    try {
      massRefundResult = await refundService.massRefundEvent(numId, user);
      if (massRefundResult) {
        refundedOrdersCount = Number(massRefundResult.succeeded_count || 0);
        refundedAmount = Number(massRefundResult.total_refunded || 0);
      }
    } catch (refErr) {
      console.warn('[deleteEvent] massRefundEvent error:', refErr.message);
      refundError = refErr;
    }

    if (refundError || (massRefundResult && massRefundResult.failed_count > 0)) {
      await query("UPDATE events SET status = 'CANCELLED', updated_at = NOW() WHERE id = $1", [numId]);
      return {
        success: false,
        status: 'PARTIALLY_REFUNDED',
        event_status: 'CANCELLED',
        message: 'Sự kiện chuyển sang trạng thái CANCELLED, nhưng một số đơn hàng chưa thể hoàn tiền tự động. Nghĩa vụ hoàn tiền được bảo lưu (Refund obligations remain pending).',
        mass_refund: massRefundResult || { error: refundError?.message },
      };
    }

    const anyOrdersRes = await query('SELECT COUNT(*) AS cnt FROM orders WHERE event_id = $1', [numId]);
    const anyOrdersCount = Number(anyOrdersRes?.rows?.[0]?.cnt || 0);

    if (anyOrdersCount > 0) {
      await query(
        "UPDATE events SET deleted_at = NOW(), status = 'CANCELLED', updated_at = NOW() WHERE id = $1",
        [numId]
      );
    } else {
      try {
        const { rows: mediaRows } = await query('SELECT storage_path FROM event_media_assets WHERE event_id = $1', [numId]);
        for (const m of mediaRows) {
          if (m.storage_path) storageService.deleteFile('event-images', m.storage_path).catch(() => {});
        }
      } catch {}
      await query('DELETE FROM event_settings WHERE event_id = $1', [numId]).catch(() => {});
      await query('DELETE FROM event_favorites WHERE event_id = $1', [numId]).catch(() => {});
      await query('DELETE FROM promo_codes WHERE event_id = $1', [numId]).catch(() => {});
      await query('DELETE FROM escrow_accounts WHERE event_id = $1', [numId]).catch(() => {});
      await query('DELETE FROM ticket_tiers WHERE event_id = $1', [numId]).catch(() => {});
      await query('DELETE FROM events WHERE id = $1', [numId]);
    }

    return {
      success: true,
      message: refundedOrdersCount > 0
        ? `Event deleted successfully with 100% automatic refund processed for ${refundedOrdersCount} orders (${refundedAmount.toLocaleString('en-US')} VND).`
        : 'Event deleted successfully.',
      refunded_orders_count: refundedOrdersCount,
      refunded_amount: refundedAmount,
    };
  }

  async getAllEventsWithMetrics() {
    const sql = `
      SELECT 
        e.id, e.title, e.slug, e.status, e.organizer_id,
        org.name AS organizer_name,
        e.start_date AS starts_at, e.end_date AS ends_at, e.created_at,
        COALESCE(COUNT(DISTINCT t.id), 0)::int AS tiers_count,
        COALESCE(SUM(t.initial_quantity), 0)::int AS total_tickets,
        COALESCE(
          (SELECT SUM(oi.quantity) FROM order_items oi JOIN orders o ON oi.order_id = o.id WHERE o.event_id = e.id AND o.status IN ('COMPLETED', 'PAID')),
          0
        )::int AS sold_tickets,
        COALESCE(
          (SELECT SUM(total_gross) FROM orders o WHERE o.event_id = e.id AND o.status IN ('COMPLETED', 'PAID')),
          0
        )::numeric AS revenue
      FROM events e
      LEFT JOIN organizers org ON e.organizer_id = org.id
      LEFT JOIN ticket_tiers t ON e.id = t.event_id AND t.deleted_at IS NULL
      WHERE e.deleted_at IS NULL AND UPPER(e.status) != 'DRAFT'
      GROUP BY e.id, org.name
      ORDER BY e.id ASC
    `;
    const res = await query(sql);
    return (res.rows || []).map((r) => ({
      id: Number(r.id),
      title: r.title,
      slug: r.slug,
      status: r.status,
      organizer_id: r.organizer_id ? Number(r.organizer_id) : null,
      organizer_name: r.organizer_name || null,
      tiers_count: Number(r.tiers_count || 0),
      starts_at: r.starts_at,
      ends_at: r.ends_at,
      total_tickets: Number(r.total_tickets),
      sold_tickets: Number(r.sold_tickets),
      revenue: Number(r.revenue),
      created_at: r.created_at,
    }));
  }

  async updateEventStatus(id, status) {
    const numId = Number(id);
    const validStatuses = ['LIVE', 'OPEN', 'PUBLISHED', 'DRAFT', 'PAUSED', 'COMPLETED', 'ENDED', 'CANCELLED', 'ARCHIVED'];
    const normalizedStatus = (status || '').toUpperCase().trim();
    if (!validStatuses.includes(normalizedStatus)) {
      throw httpError(400, `Invalid status: ${status}. Must be one of ${validStatuses.join(', ')}`);
    }

    const res = await query(
      'UPDATE events SET status = $1, updated_at = NOW() WHERE id = $2 RETURNING *',
      [normalizedStatus, numId]
    );
    if (res.rowCount === 0) throw httpError(404, 'Event not found');
    return { ...res.rows[0], id: Number(res.rows[0].id), account_id: Number(res.rows[0].account_id) };
  }

  async adminDeleteEvent(id) {
    return this.deleteEvent({ role: 'ADMIN', account_id: 1 }, id);
  }

  async getOrganizerDashboard(user) {
    const accountId = Number(user.account_id || 1);
    const isAdmin = user.role === 'ADMIN';
    const sql = `
      SELECT 
        e.*,
        e.start_date AS starts_at,
        e.end_date AS ends_at,
        GREATEST(
          COALESCE(SUM(t.initial_quantity - t.remaining_quantity), 0),
          COALESCE((SELECT SUM(oi.quantity) FROM order_items oi JOIN orders o ON oi.order_id = o.id WHERE o.event_id = e.id AND o.status IN ('COMPLETED', 'PAID')), 0)
        )::int AS tickets_sold,
        COALESCE(
          (SELECT SUM(total_gross) FROM orders o WHERE o.event_id = e.id AND o.status IN ('COMPLETED', 'PAID')),
          0
        )::numeric AS gross_revenue,
        COALESCE(
          (SELECT COUNT(*) FROM attendees a WHERE a.event_id = e.id AND a.status != 'CANCELLED'),
          0
        )::int AS attendee_count
      FROM events e
      LEFT JOIN ticket_tiers t ON e.id = t.event_id AND t.deleted_at IS NULL
      WHERE ($1 = TRUE OR e.account_id = $2) AND e.deleted_at IS NULL
      GROUP BY e.id
      ORDER BY e.id ASC
    `;
    const res = await query(sql, [isAdmin, accountId]);
    return (res.rows || []).map((r) => {
      const resolvedCover = resolveImageUrl(r.cover) || eventCatalogMediaUrl(r.id, 'cover');
      const resolvedBanner = resolveImageUrl(r.banner) || eventCatalogMediaUrl(r.id, 'banner') || resolvedCover;
      return {
        ...r,
        id: Number(r.id),
        account_id: Number(r.account_id),
        cover: resolvedCover,
        banner: resolvedBanner,
        tickets_sold: Number(r.tickets_sold),
        gross_revenue: Number(r.gross_revenue),
        attendee_count: Number(r.attendee_count),
      };
    });
  }

  async getOrganizerFinance(user, { event_id = null, provider = null } = {}) {
    if (!user) throw httpError(401, 'Unauthorized');
    const accountId = Number(user.account_id || 1);
    const isAdmin = user.role === 'ADMIN';

    let payoutConfig = {
      payout_bank_code: '',
      payout_bank_name: '',
      payout_account_number: '',
      payout_account_holder: '',
      payout_branch: '',
      payout_updated_at: null,
    };

    try {
      const orgRes = await query(
        `SELECT payout_bank_code, payout_bank_name, payout_account_number, payout_account_holder, payout_branch, payout_updated_at
         FROM organizers WHERE account_id = $1 LIMIT 1`,
        [accountId]
      );
      if (orgRes.rowCount > 0) {
        payoutConfig = {
          payout_bank_code: orgRes.rows[0].payout_bank_code || '',
          payout_bank_name: orgRes.rows[0].payout_bank_name || '',
          payout_account_number: orgRes.rows[0].payout_account_number || '',
          payout_account_holder: orgRes.rows[0].payout_account_holder || '',
          payout_branch: orgRes.rows[0].payout_branch || '',
          payout_updated_at: orgRes.rows[0].payout_updated_at || null,
        };
      }
    } catch {}

    const filterEventId = event_id ? Number(event_id) : null;
    const filterProvider = provider ? String(provider).toUpperCase().trim() : null;

    const escrowRes = await query(
      `SELECT e.id AS event_id, e.title AS event_title,
              COALESCE(ea.gross_revenue, 0)::numeric AS gross_revenue,
              COALESCE(ea.refunded_amount, 0)::numeric AS refunded_amount,
              COALESCE(ea.commission_held, 0)::numeric AS commission_held,
              COALESCE(ea.current_balance, 0)::numeric AS current_balance,
              COALESCE(ea.payout_status, 'HOLDING') AS payout_status
       FROM events e
       LEFT JOIN escrow_accounts ea ON ea.event_id = e.id
       WHERE ($1 = TRUE OR e.account_id = $2) AND e.deleted_at IS NULL
         AND ($3::bigint IS NULL OR e.id = $3)
       ORDER BY e.id ASC`,
      [isAdmin, accountId, filterEventId]
    );

    const perEventEscrow = (escrowRes.rows || []).map((r) => ({
      event_id: Number(r.event_id),
      event_title: r.event_title,
      gross_revenue: Number(r.gross_revenue),
      refunded_amount: Number(r.refunded_amount),
      commission_held: Number(r.commission_held),
      current_balance: Number(r.current_balance),
      payout_status: r.payout_status,
    }));

    const escrowSummary = perEventEscrow.reduce(
      (acc, item) => ({
        gross_revenue: acc.gross_revenue + item.gross_revenue,
        refunded_amount: acc.refunded_amount + item.refunded_amount,
        commission_held: acc.commission_held + item.commission_held,
        current_balance: acc.current_balance + item.current_balance,
      }),
      { gross_revenue: 0, refunded_amount: 0, commission_held: 0, current_balance: 0 }
    );

    // Fetch payment history across completed/paid/refunded orders + payment_transactions
    const txRes = await query(
      `SELECT o.id AS order_id,
              o.short_id AS order_short_id,
              o.event_id,
              e.title AS event_title,
              COALESCE(o.first_name, '') AS buyer_name,
              COALESCE(o.email, '') AS buyer_email,
              COALESCE(pt.amount, o.total_gross, 0)::numeric AS amount,
              COALESCE(pt.provider, o.payment_gateway, CASE WHEN o.total_gross = 0 THEN 'FREE' ELSE 'VNPAY' END) AS provider,
              COALESCE(pt.bank_code, o.vnp_bank_code, '') AS bank_code,
              COALESCE(pt.transaction_reference, o.payment_transaction_id, '') AS transaction_reference,
              COALESCE(pt.provider_txn_ref, o.provider_txn_ref, o.short_id, '') AS provider_txn_ref,
              COALESCE(pt.status, CASE WHEN o.status IN ('COMPLETED', 'PAID') THEN 'SUCCESS' ELSE o.status END) AS tx_status,
              o.status AS order_status,
              COALESCE(pt.created_at, o.updated_at, o.created_at) AS created_at
       FROM orders o
       INNER JOIN events e ON o.event_id = e.id
       LEFT JOIN LATERAL (
         SELECT amount, provider, bank_code, transaction_reference, provider_txn_ref, status, created_at
         FROM payment_transactions
         WHERE order_id = o.id
         ORDER BY id DESC
         LIMIT 1
       ) pt ON TRUE
       WHERE ($1 = TRUE OR e.account_id = $2)
         AND e.deleted_at IS NULL
         AND o.status IN ('COMPLETED', 'PAID', 'REFUNDED', 'PENDING_PAYMENT', 'EXPIRED_PAYMENT_PENDING_REFUND')
         AND ($3::bigint IS NULL OR o.event_id = $3)
       ORDER BY COALESCE(pt.created_at, o.updated_at, o.created_at) DESC, o.id DESC
       LIMIT 250`,
      [isAdmin, accountId, filterEventId]
    );

    const allTransactions = (txRes.rows || []).map((r) => ({
      order_id: Number(r.order_id),
      order_short_id: r.order_short_id || `TF-ORD-${r.order_id}`,
      event_id: Number(r.event_id),
      event_title: r.event_title,
      buyer_name: r.buyer_name,
      buyer_email: r.buyer_email,
      amount: Number(r.amount),
      provider: String(r.provider || 'VNPAY').toUpperCase(),
      bank_code: r.bank_code || '',
      transaction_reference: r.transaction_reference || '',
      provider_txn_ref: r.provider_txn_ref || '',
      tx_status: r.tx_status,
      order_status: r.order_status,
      created_at: r.created_at,
    }));

    const methodMap = {
      VIETQR: { provider: 'VIETQR', label: 'Chuyển khoản VietQR', count: 0, amount: 0 },
      VNPAY: { provider: 'VNPAY', label: 'Cổng VNPay', count: 0, amount: 0 },
      FREE: { provider: 'FREE', label: 'Vé miễn phí (0 ₫)', count: 0, amount: 0 },
    };

    for (const tx of allTransactions) {
      if (tx.order_status !== 'COMPLETED' && tx.order_status !== 'PAID') continue;
      const key = methodMap[tx.provider] ? tx.provider : (tx.amount === 0 ? 'FREE' : 'VNPAY');
      methodMap[key].count += 1;
      methodMap[key].amount += tx.amount;
    }

    const transactions = filterProvider && filterProvider !== 'ALL'
      ? allTransactions.filter((tx) => tx.provider === filterProvider)
      : allTransactions;

    return {
      payoutConfig,
      escrowSummary,
      perEventEscrow,
      methodBreakdown: Object.values(methodMap),
      transactions,
    };
  }

  async updateOrganizerPayoutSettings(user, payload = {}) {
    if (!user) throw httpError(401, 'Unauthorized');
    const accountId = Number(user.account_id || 1);
    const {
      payout_bank_code = '',
      payout_bank_name = '',
      payout_account_number = '',
      payout_account_holder = '',
      payout_branch = '',
    } = payload;

    const cleanAccNo = String(payout_account_number || '').replace(/\s+/g, '').trim();
    const cleanHolder = String(payout_account_holder || '').trim().toUpperCase();
    const cleanBankName = String(payout_bank_name || '').trim();
    const cleanBankCode = String(payout_bank_code || '').trim().toUpperCase();
    const cleanBranch = String(payout_branch || '').trim();

    if (!cleanBankName || !cleanAccNo || !cleanHolder) {
      throw httpError(400, 'Vui lòng nhập đầy đủ Tên ngân hàng, Số tài khoản và Tên chủ tài khoản.');
    }
    if (!/^[0-9A-Za-z]{6,32}$/.test(cleanAccNo)) {
      throw httpError(400, 'Số tài khoản ngân hàng không hợp lệ (tối thiểu 6 ký tự).');
    }

    const existingOrg = await query('SELECT id FROM organizers WHERE account_id = $1 LIMIT 1', [accountId]);
    if (existingOrg.rowCount === 0) {
      await query(
        `INSERT INTO organizers (
           account_id, name, email, payout_bank_code, payout_bank_name,
           payout_account_number, payout_account_holder, payout_branch, payout_updated_at, created_at, updated_at
         ) VALUES ($1, $2, $3, $4, $5, $6, $7, $8, NOW(), NOW(), NOW())`,
        [accountId, user.name || 'Organizer', user.email || '', cleanBankCode, cleanBankName, cleanAccNo, cleanHolder, cleanBranch]
      );
    } else {
      await query(
        `UPDATE organizers
         SET payout_bank_code = $1,
             payout_bank_name = $2,
             payout_account_number = $3,
             payout_account_holder = $4,
             payout_branch = $5,
             payout_updated_at = NOW(),
             updated_at = NOW()
         WHERE account_id = $6`,
        [cleanBankCode, cleanBankName, cleanAccNo, cleanHolder, cleanBranch, accountId]
      );
    }

    return {
      payoutConfig: {
        payout_bank_code: cleanBankCode,
        payout_bank_name: cleanBankName,
        payout_account_number: cleanAccNo,
        payout_account_holder: cleanHolder,
        payout_branch: cleanBranch,
        payout_updated_at: new Date().toISOString(),
      },
      message: 'Đã cập nhật tài khoản nhận thanh toán thành công!',
    };
  }
}

export default new EventsService();
