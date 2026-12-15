import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { formatRange, money, toneClass, eventCoverImage, mergePdfAttachments, EVENT_CATEGORIES, SUPABASE_DEFAULT_EVENT_COVER } from '../utils/display';
import { getDistanceInfo, eventProvinceLabel } from '../utils/location';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import { StatusBadge } from '../components/common/StatusBadge';
import SliderSection, { EventSliderCard } from '../components/SliderSection';
import { RichBlocksRenderer, AttachmentsSection, PdfPreviewModal } from '../components/common/RichBlocksRenderer';
import { EventNewsSection, EventVenueSection, EventSeatMapSection } from '../components/events/detail/EventDetailSections';

export const EventDetailsPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const toast = useToast();
  const { user, isAuthenticated } = useAuth();
  const {
    selectedEventId,
    selectedTickets,
    updateQuantity,
    applyPromoCode,
    reserveTickets,
    promoCode,
    discountAmount,
    total,
    activeOrder,
    remainingSeconds,
  } = useBooking();

  const [event, setEvent] = useState(null);
  const [eventNews, setEventNews] = useState([]);
  const [recommendations, setRecommendations] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [promoInput, setPromoInput] = useState('');
  const [promoStatus, setPromoStatus] = useState(null);
  const [reserving, setReserving] = useState(false);
  const [previewDoc, setPreviewDoc] = useState(null);

  const userProvince = localStorage.getItem('tf_user_province');
  const distanceOriginProvince = userProvince && userProvince !== 'ALL' ? userProvince : 'Hà Nội';

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPromoInput('');
    setPromoStatus(null);
    setError(null);

    const loadFallbackRecs = async () => {
      try {
        const allRes = await api.events.list();
        const allList = allRes?.events || allRes || [];
        if (isMounted) {
          setRecommendations(
            (Array.isArray(allList) ? allList : [])
              .filter((e) => Number(e.id) !== Number(id) && (e.status === 'LIVE' || !e.status))
              .slice(0, 8)
          );
        }
      } catch {}
    };

    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await api.events.getById(id);
        if (!isMounted) return;
        const ev = res.event || res;
        setEvent(ev);

        api.news.list({ event_id: id, limit: 4 })
          .then((newsRes) => {
            if (isMounted) setEventNews(Array.isArray(newsRes?.posts) ? newsRes.posts : []);
          })
          .catch(() => { if (isMounted) setEventNews([]); });

        try {
          const recsRes = await api.events.getRecommendations({
            current_id: id,
            mode: 'content_based',
            category: ev.category,
            tags: Array.isArray(ev.tags) && ev.tags.length > 0 ? ev.tags.join(',') : undefined,
            province: userProvince && userProvince !== 'ALL' ? userProvince : undefined,
            limit: 8,
          });
          if (!isMounted) return;
          const recsList = recsRes?.recommendations || recsRes || [];
          if (Array.isArray(recsList) && recsList.length > 0) setRecommendations(recsList);
          else await loadFallbackRecs();
        } catch {
          await loadFallbackRecs();
        }
      } catch (err) {
        if (isMounted) setError(err.message);
      } finally {
        if (isMounted) setLoading(false);
      }
    };
    fetchEvent();
    return () => { isMounted = false; };
  }, [id, userProvince]);

  const handleApplyPromo = async (e) => {
    e.preventDefault();
    if (!promoInput.trim()) return;
    try {
      setPromoStatus('Đang kiểm tra mã ưu đãi...');
      const res = await applyPromoCode(id, promoInput.trim().toUpperCase());
      const successMsg = `Áp dụng thành công! Tiết kiệm ${money(res.discount)}`;
      setPromoStatus(successMsg);
      toast.success(successMsg, 'Mã ưu đãi');
    } catch (err) {
      const errMsg = err.message || 'Mã ưu đãi không hợp lệ';
      setPromoStatus(`Lỗi: ${errMsg}`);
      toast.error(errMsg, 'Mã ưu đãi');
    }
  };

  const isCurrentEventSelection = selectedEventId === null || Number(selectedEventId) === Number(id);
  const eventSelectedTickets = isCurrentEventSelection ? selectedTickets : [];
  const totalTicketsSelected = eventSelectedTickets.reduce((sum, item) => sum + item.quantity, 0);
  const effectiveDiscount = isCurrentEventSelection ? discountAmount : 0;
  const effectiveTotal = isCurrentEventSelection ? total : 0;
  const isEventEnded = Boolean(
    event?.end_date && !isNaN(new Date(event.end_date).getTime()) && new Date(event.end_date).getTime() <= Date.now()
  );

  const handleReserve = async () => {
    if (user?.role === 'ORGANIZER') {
      toast.warning('Tài khoản Ban tổ chức không có quyền đặt vé như khách.', 'Không có quyền');
      return;
    }
    if (!isAuthenticated) {
      toast.info('Vui lòng đăng nhập để tiếp tục đặt vé.', 'Yêu cầu đăng nhập');
      navigate(`/login?redirect=${encodeURIComponent(`/events/${id}`)}`);
      return;
    }
    if (isEventEnded) {
      toast.info('Sự kiện này đã kết thúc mở bán vé.', 'Sự kiện đã kết thúc');
      return;
    }
    if (totalTicketsSelected === 0) return;
    try {
      setReserving(true);
      setError(null);
      await reserveTickets(id, {
        title: event?.title,
        location: event?.location,
        starts_at: event?.starts_at || event?.start_date,
      });
      toast.success('Đã giữ vé thành công! Chuyển sang thanh toán...', 'Giữ chỗ vé');
      navigate('/checkout');
    } catch (err) {
      const errMsg = err.message || 'Không thể giữ chỗ. Vui lòng kiểm tra số lượng vé còn lại.';
      setError(errMsg);
      toast.error(errMsg, 'Lỗi giữ chỗ');
    } finally {
      setReserving(false);
    }
  };

  const distInfo = useMemo(() => {
    const locForDist = event?.province || event?.province_code || event?.location;
    return locForDist ? getDistanceInfo(distanceOriginProvince, locForDist) : null;
  }, [event?.province, event?.province_code, event?.location, distanceOriginProvince]);

  const contentBlocks = useMemo(() => {
    const raw = event?.blocks || event?.blog_blocks || event?.location_details?.blog_blocks;
    return Array.isArray(raw) ? raw : [];
  }, [event]);

  const scheduleTimeline = useMemo(() => {
    if (event?.blocks?.schedule) return event.blocks.schedule;
    if (Array.isArray(event?.schedule)) return event.schedule;
    const sch = contentBlocks.find((b) => b && (b.type === 'schedule' || b.type === 'timeline'));
    return sch && Array.isArray(sch.items)
      ? sch.items.map((it) => ({ time: it.time || '', title: it.title || '', desc: it.desc || it.description || '' }))
      : [];
  }, [event, contentBlocks]);

  const attachmentsList = useMemo(
    () => mergePdfAttachments(event?.pdf_attachments, contentBlocks),
    [event?.pdf_attachments, contentBlocks]
  );

  const sanitizeRichText = (html) =>
    DOMPurify.sanitize(html || '', {
      ALLOWED_TAGS: ['b', 'i', 'em', 'strong', 'a', 'p', 'br', 'ul', 'ol', 'li', 'h1', 'h2', 'h3', 'h4', 'span', 'blockquote', 'img'],
      ALLOWED_ATTR: ['href', 'title', 'target', 'class', 'src', 'alt'],
    });

  if (loading) {
    return (
      <div className="card loading-state tf-loading-center">
        <VectorSpinner size={36} />
        <p className="muted m-0">Đang tải...</p>
      </div>
    );
  }

  if (error || !event) {
    return (
      <div className="alert alert-error">
        Không thể tải sự kiện: {error || 'Không tìm thấy sự kiện'}. <Link to="/">Quay về trang chủ</Link>
      </div>
    );
  }

  const sanitizedDescription = sanitizeRichText(event.description || '');
  const rawEvStatus = String(event.status || 'LIVE').toUpperCase();
  const isUpcoming = rawEvStatus === 'UPCOMING' || rawEvStatus === 'SCHEDULED';

  return (
    <article className="event-details-layout">
      <header className={`event-banner ${toneClass(event.category)}`}>
        <img
          src={eventCoverImage(event)}
          alt={event.title}
          className="event-banner-img"
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER; }}
        />
        <div className="event-banner-copy">
          <div className="banner-badges-row">
            <StatusBadge
              status={isUpcoming ? 'UPCOMING' : (rawEvStatus === 'PUBLISHED' ? 'LIVE' : rawEvStatus)}
              tone={isUpcoming ? 'warning' : 'success'}
              label={isUpcoming ? 'Sắp diễn ra' : (rawEvStatus === 'LIVE' || rawEvStatus === 'PUBLISHED' ? 'Đang mở bán' : event.status || 'Đang mở bán')}
            />
          </div>

          <h1 className="event-details-headline">{event.title}</h1>

          <div className="banner-facts">
            {event.category && (
              <span>
                {EVENT_CATEGORIES.find((c) => c.id.toLowerCase() === event.category.toLowerCase())?.label ||
                  event.category.charAt(0).toUpperCase() + event.category.slice(1).toLowerCase()}
              </span>
            )}
            <span>{formatRange(event)}</span>
            <span>{eventProvinceLabel(event)}</span>
          </div>
        </div>
      </header>

      {error && <div className="alert alert-error">{error}</div>}

      <div className="event-content-split">
        <div className="event-main-prose">
          {sanitizedDescription && !contentBlocks.some((b) => (b.type === 'paragraph' || b.type === 'text') && (b.content || b.text)) && (
            <section className="card blog-article-card">
              <h2 className="section-title">{t('event.about_title', 'Giới thiệu sự kiện')}</h2>
              <div className="prose blog-body" dangerouslySetInnerHTML={{ __html: sanitizedDescription }} />
            </section>
          )}

          {contentBlocks.length > 0 ? (
            <RichBlocksRenderer
              blocks={contentBlocks}
              sanitizeHtml={sanitizeRichText}
              fallbackTitle="Giới thiệu sự kiện"
              defaultMediaAlt={event.title}
            />
          ) : (
            scheduleTimeline.length > 0 && (
              <section className="card timeline-card">
                <h2 className="section-title">{t('event.agenda_title', 'Lịch trình chi tiết (Agenda)')}</h2>
                <div className="timeline-flow">
                  {scheduleTimeline.map((item, idx) => (
                    <div key={idx} className="timeline-item">
                      <div className="timeline-time-badge">{item.time}</div>
                      <div className="timeline-body">
                        <h4>{item.title}</h4>
                        <p>{item.desc || item.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </section>
            )
          )}

          <AttachmentsSection
            attachments={attachmentsList}
            title={t('event.attachments_title', 'Tài liệu & Tệp đính kèm')}
            onPreview={setPreviewDoc}
          />

          <EventNewsSection eventId={id} posts={eventNews} />
          <EventVenueSection event={event} distInfo={distInfo} distanceOriginProvince={distanceOriginProvince} />
          <EventSeatMapSection seatMapUrl={event.seat_map_url} />
        </div>

        <aside className="event-sidebar">
          <div className="card ticket-panel sticky-panel">
            <div className="panel-header">
              <h2 className="panel-title">{t('event.sidebar_title', 'Chọn hạng vé & Số lượng')}</h2>
            </div>

            {activeOrder?.id && remainingSeconds > 0 && Number(activeOrder.event_id) !== Number(id) && (
              <div className="alert alert-info mb-sm text-sm">
                Bạn đang có một phiên giữ vé chưa thanh toán cho sự kiện khác.{' '}
                <Link to="/checkout" style={{ fontWeight: 700, color: 'var(--primary)' }}>
                  Tiếp tục thanh toán →
                </Link>
              </div>
            )}

            <div className="tier-selection-stack">
              {(!event.ticket_tiers || event.ticket_tiers.length === 0) && (
                <p className="muted">{t('event.no_tiers', 'Hiện chưa có hạng vé nào được mở bán.')}</p>
              )}

              {event.ticket_tiers?.map((tier) => {
                const selectedItem = eventSelectedTickets.find((it) => it.tier.id === tier.id);
                const currentQty = selectedItem ? selectedItem.quantity : 0;
                const isSoldOut = tier.remaining_quantity <= 0;

                return (
                  <div
                    key={tier.id}
                    className={`tier-card ${isSoldOut ? 'tier-sold-out' : ''} ${currentQty > 0 ? 'tier-selected' : ''}`}
                  >
                    <div className="tier-header-row">
                      <div className="tier-info">
                        <div className="tier-name">{tier.name || tier.title}</div>
                        <div className="tier-stock-status">
                          {isSoldOut ? (
                            <span className="sold-tag">{t('event.sold_out', 'Đã hết vé')}</span>
                          ) : (
                            <span className="stock-count">Còn {tier.remaining_quantity} vé</span>
                          )}
                        </div>
                      </div>
                      <div className="tier-price-tag">
                        {tier.price === 0 ? t('event.free_ticket', 'Miễn phí') : money(tier.price)}
                      </div>
                    </div>

                    {!isSoldOut && !isEventEnded && (
                      <div className="tier-qty-controls">
                        <label className="qty-label" htmlFor={`tier-select-${tier.id}`}>Số lượng vé:</label>
                        <select
                          id={`tier-select-${tier.id}`}
                          className="select select-compact"
                          value={currentQty}
                          aria-label={`Số lượng vé cho hạng vé ${tier.name || tier.title}`}
                          onChange={(e) => updateQuantity(tier, e.target.value, event.id)}
                        >
                          <option value="0">0 vé</option>
                          {Array.from(
                            { length: Math.min(tier.max_per_order || 10, tier.remaining_quantity || 10) },
                            (_, i) => i + 1
                          ).map((num) => (
                            <option key={num} value={num}>
                              {num} vé {tier.price > 0 && `(${money(tier.price * num)})`}
                            </option>
                          ))}
                        </select>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>

            <form onSubmit={handleApplyPromo} className="promo-form-box">
              <label htmlFor="promoCodeInput" className="promo-label">{t('event.promo_label', 'Mã giảm giá ưu đãi:')}</label>
              <div className="promo-input-group">
                <input
                  id="promoCodeInput"
                  type="text"
                  className="input promo-input"
                  placeholder={t('event.promo_placeholder', 'Nhập mã (ví dụ: SAVE20)')}
                  value={promoInput}
                  onChange={(e) => setPromoInput(e.target.value)}
                />
                <button type="submit" className="btn btn-secondary btn-sm">{t('action.apply', 'Áp dụng')}</button>
              </div>
              {promoStatus && (
                <div className={`promo-status-msg ${promoStatus.includes('Lỗi') ? 'error' : 'success'}`}>
                  {promoStatus}
                </div>
              )}
            </form>

            <div className="order-summary-block">
              {effectiveDiscount > 0 && (
                <div className="summary-line discount-line">
                  <span>Mã giảm giá ({promoCode}):</span>
                  <strong>−{money(effectiveDiscount)}</strong>
                </div>
              )}
              <div className="summary-line total-line">
                <span>{t('event.total_label', 'Tổng cộng')} ({totalTicketsSelected} vé):</span>
                <span className={`grand-total ${totalTicketsSelected === 0 ? 'is-empty' : ''}`}>
                  {totalTicketsSelected === 0 ? '0 ₫' : money(effectiveTotal)}
                </span>
              </div>
            </div>

            <button
              type="button"
              className="btn btn-primary btn-block btn-lg"
              disabled={totalTicketsSelected === 0 || reserving || isEventEnded}
              onClick={handleReserve}
            >
              {isEventEnded ? (
                <span>Sự kiện đã kết thúc</span>
              ) : reserving ? (
                <span>{t('event.reserve_btn_submitting', 'Đang xử lý...')}</span>
              ) : !isAuthenticated ? (
                <span>
                  {totalTicketsSelected > 0 ? `Đăng nhập để đặt ${totalTicketsSelected} vé` : t('event.reserve_btn_empty', 'Vui lòng chọn vé')}
                </span>
              ) : totalTicketsSelected === 0 ? (
                t('event.reserve_btn_empty', 'Vui lòng chọn vé')
              ) : (
                `Đặt ${totalTicketsSelected} vé`
              )}
            </button>
          </div>
        </aside>
      </div>

      {recommendations.length > 0 && (
        <section className="event-recommendations-wrapper" aria-label={t('event.recommended_title', 'Có thể bạn sẽ thích')}>
          <SliderSection
            id="section-event-recommendations"
            title={t('event.recommended_title', 'Có thể bạn sẽ thích')}
            subtitle="Gợi ý theo nội dung, chủ đề và khu vực tương đồng với sự kiện đang xem"
            cardBasis="default"
            actionButton={
              <Link to="/events" className="tkb-view-all-link flex items-center gap-1">
                <span>{t('home.view_all', 'Xem tất cả')}</span>
                <Icon name="arrow-right" size="xs" ariaHidden />
              </Link>
            }
          >
            {recommendations.map((item) => (
              <EventSliderCard key={`rec-detail-${item.id}`} event={item} ctaLabel="Đặt vé ngay" />
            ))}
          </SliderSection>
        </section>
      )}

      <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu sự kiện" />
    </article>
  );
};

export default EventDetailsPage;
