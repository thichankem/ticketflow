/**
 * Domain data normalizers shared across Admin, Organizer, Checkout, and MyTickets views.
 */

export function normalizeAttendee(att = {}) {
  const displayName =
    att.name ||
    `${att.first_name || ''} ${att.last_name || ''}`.trim() ||
    'Khách vãng lai';
  const ticketCode =
    att.ticket_code ||
    att.barcode ||
    att.short_id ||
    (att.id != null ? `#${att.id}` : '—');
  const tierName =
    att.ticket_tier_name ||
    att.tier_name ||
    att.tier_title ||
    'Tiêu chuẩn';
  const isCheckedIn = Boolean(att.checked_in_at);
  const normalizedStatus = String(att.status || 'ACTIVE').toUpperCase();

  return {
    ...att,
    displayName,
    ticketCode,
    tierName,
    isCheckedIn,
    normalizedStatus,
  };
}

export function normalizeTier(tier = {}) {
  const displayName = tier.name || tier.title || 'Vé tiêu chuẩn';
  const price = Number(tier.price) || 0;
  const tierType = tier.type || tier.tier_type || (price === 0 ? 'FREE' : 'STANDARD');
  const totalQty = Number(tier.total_quantity || tier.initial_quantity) || 0;
  const remainingQty = Number(
    tier.remaining_quantity != null ? tier.remaining_quantity : totalQty
  );
  const soldQty = Math.max(0, totalQty - remainingQty);
  const revenue = soldQty * price;
  const isSoldOut = remainingQty <= 0 && totalQty > 0;

  return {
    ...tier,
    displayName,
    tierType,
    price,
    totalQty,
    remainingQty,
    soldQty,
    revenue,
    isSoldOut,
  };
}

export function computeEventTierMetrics(tiers = []) {
  let totalTickets = 0;
  let remainingTickets = 0;
  let soldTickets = 0;
  let totalRevenue = 0;

  tiers.forEach((raw) => {
    const t = normalizeTier(raw);
    totalTickets += t.totalQty;
    remainingTickets += t.remainingQty;
    soldTickets += t.soldQty;
    totalRevenue += t.revenue;
  });

  const fillRate = totalTickets > 0 ? Math.round((soldTickets / totalTickets) * 100) : 0;

  return {
    totalTickets,
    remainingTickets,
    soldTickets,
    fillRate,
    totalRevenue,
  };
}

export function normalizeOrder(ord = {}) {
  const orderCode = ord.orderShortId || (ord.id != null ? `TF-ORD-${ord.id}` : '—');
  const adminOrderCode = ord.orderShortId || (ord.id != null ? `ORD-${ord.id}` : '—');
  const buyerName = ord.buyer_name || ord.buyer?.name || ord.customer_name || 'Khách vãng lai';
  const buyerEmail = ord.buyer_email || ord.buyer?.email || ord.customer_email || '—';
  const buyerPhone = ord.buyer_phone || ord.buyer?.phone || '';
  const totalAmount = Number(ord.total || ord.total_gross || 0);
  const subtotalAmount = Number(ord.subtotal || ord.total || 0);
  const discountAmount = Number(ord.discount_amount || ord.discount || 0);
  const normalizedStatus = String(ord.status || 'COMPLETED').toUpperCase();

  return {
    ...ord,
    orderCode,
    adminOrderCode,
    buyerName,
    buyerEmail,
    buyerPhone,
    totalAmount,
    subtotalAmount,
    discountAmount,
    normalizedStatus,
  };
}

export function extractStartTime(rawStart) {
  if (!rawStart) return null;
  const d = new Date(rawStart);
  if (Number.isNaN(d.getTime())) return null;
  const h = d.getHours();
  const m = d.getMinutes();
  if (h !== 0 || m !== 0 || String(rawStart).includes('T00:00:00')) {
    return `${String(h).padStart(2, '0')}:${String(m).padStart(2, '0')}`;
  }
  return null;
}
