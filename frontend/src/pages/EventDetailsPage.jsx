import React, { useState, useEffect, useMemo } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import DOMPurify from 'dompurify';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useBooking } from '../context/BookingContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { formatRange, money, toneClass, eventCoverImage, mergePdfAttachments, EVENT_CATEGORIES, SUPABASE_DEFAULT_EVENT_COVER, getNewsCategoryMeta, newsCoverImage, getNewsFallbackCover, formatRelativeTime } from '../utils/display';
import { getDistanceInfo, eventProvinceLabel } from '../utils/location';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';
import SliderSection, { EventSliderCard } from '../components/SliderSection';
import { RichBlocksRenderer, AttachmentsSection, PdfPreviewModal } from '../components/common/RichBlocksRenderer';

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
  const [seatMapImgError, setSeatMapImgError] = useState(false);

  const userProvince = localStorage.getItem('tf_user_province');
  const distanceOriginProvince = userProvince && userProvince !== 'ALL' ? userProvince : 'Hà Nội';

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'smooth' });
    setPromoInput('');
    setPromoStatus(null);
    setSeatMapImgError(false);
    setError(null);

    const fetchEvent = async () => {
      try {
        setLoading(true);
        const res = await api.get(`/events/${id}`);
        if (isMounted) {
          const ev = res.event || res;
          setEvent(ev);

          // Fetch organizer news & updates linked to this event
          api.news.list({ event_id: id, limit: 4 })
            .then((newsRes) => {
              if (isMounted) setEventNews(Array.isArray(newsRes?.posts) ? newsRes.posts : []);
            })
            .catch(() => {
              if (isMounted) setEventNews([]);
            });

          // Fetch recommended events (Có thể bạn sẽ thích)
          try {
            const recsRes = await api.events.getRecommendations({
              current_id: id,
              category: ev.category,
              province: userProvince,
              limit: 8,
            });
            if (isMounted) {
              const recsList = recsRes?.recommendations || recsRes || [];
              if (Array.isArray(recsList) && recsList.length > 0) {
                setRecommendations(recsList);
              } else {
                const allRes = await api.events.list();
                const allList = allRes?.events || allRes || [];
                setRecommendations(
                  (Array.isArray(allList) ? allList : [])
                    .filter((e) => Number(e.id) !== Number(id) && (e.status === 'LIVE' || !e.status))
                    .slice(0, 8)
                );
              }
            }
          } catch (recErr) {
            console.error('Failed to load event recommendations:', recErr);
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
            } catch {
              // Ignore fallback errors
            }
          }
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

  const isCurrentEventSelection =
    selectedEventId === null || Number(selectedEventId) === Number(id);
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

  // Distance computation
  const distInfo = useMemo(() => {
    const locForDist = event?.province || event?.province_code || event?.location;
    if (!locForDist) return null;
    return getDistanceInfo(distanceOriginProvince, locForDist);
  }, [event?.province, event?.province_code, event?.location, distanceOriginProvince]);

  // Dynamic content blocks from payload
  const contentBlocks = useMemo(() => {
    const raw = event?.blocks || event?.blog_blocks || event?.location_details?.blog_blocks;
    if (Array.isArray(raw)) return raw;
    return [];
  }, [event]);

  // Schedule / timeline blocks from payload
  const scheduleTimeline = useMemo(() => {
    if (event?.blocks?.schedule) return event.blocks.schedule;
    if (event?.schedule && Array.isArray(event.schedule)) return event.schedule;
    const sch = contentBlocks.find((b) => b && (b.type === 'schedule' || b.type === 'timeline'));
    if (sch && Array.isArray(sch.items)) {
      return sch.items.map((it) => ({
        time: it.time || '',
        title: it.title || '',
        desc: it.desc || it.description || '',
      }));
    }
    return [];
  }, [event, contentBlocks]);

  // Media / image blocks from blog content
  const blogMediaBlocks = useMemo(() => {
    return contentBlocks.filter(
      (b) => b && (b.type === 'media' || b.type === 'image') && (b.media_url || b.url)
    );
  }, [contentBlocks]);

  // Unified & deduplicated PDF attachments from both `pdf_attachments` and `pdf` blocks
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
      <div className="card loading-state flex flex-col items-center justify-center p-8 text-center">
        <VectorSpinner size={36} />
        <p className="muted mt-3">Đang tải thông tin chi tiết sự kiện và sơ đồ khán phòng...</p>
      </div>
    );
  }

  if (error && !event) {
    return (
      <div className="alert alert-error">
        Không thể tải sự kiện: {error}. <Link to="/">Quay về trang chủ</Link>
      </div>
    );
  }

  const sanitizedDescription = sanitizeRichText(event.description || '');

  return (
    <article className="event-details-layout">
      {/* Hero Header Banner */}
      <header className={`event-banner ${toneClass(event.category)}`}>
        <img
          src={eventCoverImage(event)}
          alt={event.title}
          className="event-banner-img"
          onError={(e) => { e.currentTarget.onerror = null; e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER; }}
        />
        <div className="event-banner-copy">
          <div className="banner-badges-row">
            <span className={`badge ${
              String(event.status).toUpperCase() === 'UPCOMING' || String(event.status).toUpperCase() === 'SCHEDULED'
                ? 'badge-warning'
                : 'badge-success'
            }`}>
              {String(event.status).toUpperCase() === 'UPCOMING' || String(event.status).toUpperCase() === 'SCHEDULED'
                ? 'Sắp diễn ra'
                : event.status === 'LIVE' || event.status === 'PUBLISHED'
                ? 'Đang mở bán'
                : event.status || 'Đang mở bán'}
            </span>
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
        {/* Main Content Area (Dynamic Blog Style Presentation) */}
        <div className="event-main-prose">
          {/* About Event - Fallback when no structured paragraph blocks are defined */}
          {sanitizedDescription && !contentBlocks.some((b) => (b.type === 'paragraph' || b.type === 'text') && (b.content || b.text)) && (
            <section className="card blog-article-card">
              <h2 className="section-title">{t('event.about_title', 'Giới thiệu sự kiện')}</h2>
              <div className="prose blog-body" dangerouslySetInnerHTML={{ __html: sanitizedDescription }} />
            </section>
          )}

          {/* Dynamic Content Blocks (Đoạn văn bản, Đoạn lịch trình, Đoạn ảnh) */}
          {contentBlocks.length > 0 ? (
            <RichBlocksRenderer
              blocks={contentBlocks}
              sanitizeHtml={sanitizeRichText}
              fallbackTitle="Giới thiệu sự kiện"
              defaultMediaAlt={event.title}
            />
          ) : (
            <>
              {/* Fallback Blog Media Gallery */}
              {blogMediaBlocks && blogMediaBlocks.length > 0 && (
                <section className="card blog-media-section">
                  <h2 className="section-title">{t('event.gallery_title', 'Hình ảnh sự kiện')}</h2>
                  <div className="grid grid-cols-2 gap-sm">
                    {blogMediaBlocks.map((b, idx) => {
                      const mediaSrc = b.media_url || b.url;
                      return (
                        <figure key={idx} className="blog-media-figure">
                          <img
                            src={mediaSrc}
                            alt={b.caption || `${event.title} - ảnh ${idx + 1}`}
                            className="blog-media-img"
                            loading="lazy"
                            onError={(e) => {
                              e.currentTarget.onerror = null;
                              e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                            }}
                          />
                          {b.caption && (
                            <figcaption className="p-sm text-sm text-center text-muted">
                              {b.caption}
                            </figcaption>
                          )}
                        </figure>
                      );
                    })}
                  </div>
                </section>
              )}

              {/* Fallback Schedule / Timeline Blocks */}
              {scheduleTimeline && scheduleTimeline.length > 0 && (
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
              )}
            </>
          )}

          {/* Unified Event PDF Attachments */}
          <AttachmentsSection
            attachments={attachmentsList}
            title={t('event.attachments_title', 'Tài liệu & Tệp đính kèm')}
            onPreview={setPreviewDoc}
          />

          {/* Event-linked News & Updates from Organizer */}
          {eventNews.length > 0 && (
            <section className="card event-news-updates-card" aria-label="Cập nhật và tin tức từ Ban tổ chức">
              <div className="event-news-updates-header">
                <div>
                  <h2 className="section-title m-0">Cập nhật &amp; Tin tức từ Ban tổ chức</h2>
                  <p className="text-xs text-muted m-0 mt-1">
                    Thông báo mới nhất, lịch trình và cẩm nang dành cho người tham dự sự kiện này.
                  </p>
                </div>
                <Link to={`/news?event_id=${id}`} className="tkb-view-all-link flex items-center gap-1">
                  <span>Xem tất cả</span>
                  <Icon name="arrow-right" size="xs" ariaHidden />
                </Link>
              </div>

              <div className="event-news-updates-list">
                {eventNews.slice(0, 3).map((post) => {
                  const catMeta = getNewsCategoryMeta(post.category);
                  return (
                    <Link key={post.id} to={`/news/${post.id}`} className="event-news-update-item">
                      <div className="event-news-update-thumb-wrap">
                        <img
                          src={newsCoverImage(post)}
                          alt={post.title}
                          className="event-news-update-thumb"
                          loading="lazy"
                          onError={(e) => {
                            e.currentTarget.onerror = null;
                            e.currentTarget.src = getNewsFallbackCover(post);
                          }}
                        />
                      </div>
                      <div className="event-news-update-copy">
                        <div className="event-news-update-meta">
                          <span className={`badge ${catMeta.tone || 'badge-primary'}`}>{catMeta.label}</span>
                          <span>{formatRelativeTime(post.created_at, true)}</span>
                        </div>
                        <h3 className="event-news-update-title">{post.title}</h3>
                        {(post.summary || post.content) && (
                          <p className="event-news-update-summary">{post.summary || post.content}</p>
                        )}
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}

          {/* Venue & Directions Card */}
          <section className="card event-venue-detail-card" aria-label="Địa điểm tổ chức và chỉ đường">
            <div className="event-venue-header">
              <div>
                <h2 className="section-title m-0">Địa điểm tổ chức</h2>
                <p className="event-venue-name">
                  {event.venue_name || event.location_name || event.location || 'Đang cập nhật địa điểm'}
                </p>
              </div>
              {event.location && (
                <a
                  href={`https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(event.map_query || event.location)}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
                >
                  <Icon name="map-pin" size="xs" ariaHidden />
                  <span>Mở Google Maps</span>
                </a>
              )}
            </div>

            <div className="event-venue-meta-grid">
              <div className="event-venue-row">
                <Icon name="location" size="sm" className="text-primary shrink-0" ariaHidden />
                <div>
                  <span className="event-venue-label">Địa chỉ đầy đủ</span>
                  <div className="event-venue-val">{event.location || 'Đang cập nhật'}</div>
                </div>
              </div>

              {event.checkin_note && (
                <div className="event-venue-row">
                  <Icon name="info" size="sm" className="text-primary shrink-0" ariaHidden />
                  <div>
                    <span className="event-venue-label">Lưu ý cổng vào &amp; Gửi xe</span>
                    <div className="event-venue-val">{event.checkin_note}</div>
                  </div>
                </div>
              )}

              {distInfo?.label && (
                <div className="event-venue-row">
                  <Icon name="compass" size="sm" className="text-primary shrink-0" ariaHidden />
                  <div>
                    <span className="event-venue-label">Ước tính từ vị trí của bạn ({distanceOriginProvince})</span>
                    <div className="event-venue-val">{distInfo.label}</div>
                  </div>
                </div>
              )}
            </div>
          </section>

          {/* Open Seating & Venue Layout */}
          <section className="card seatmap-card">
            <h2 className="section-title">{t('event.seatmap_title', 'Sơ đồ phân khu & Không gian')}</h2>
            <div className="open-seating-alert">
              <Icon name="info" size="sm" ariaHidden className="open-seating-alert-icon" />
              <div>
                <strong>Nguyên tắc Open Seating:</strong> Sự kiện áp dụng quy chế ngồi/đứng tự do theo khu vực hạng vé đã mua. Vui lòng có mặt sớm trước giờ mở cửa để có vị trí quan sát tốt nhất trong phân khu của bạn.
              </div>
            </div>
            <div className="seat-map-preview-box">
              {event.seat_map_url && !seatMapImgError ? (
                <img
                  src={event.seat_map_url}
                  alt="Sơ đồ phân khu sự kiện"
                  className="seat-map-custom-img"
                  onError={() => setSeatMapImgError(true)}
                />
              ) : (
                <div className="seat-map-stage-diagram">
                  <div className="seat-map-stage-banner">
                    {t('event.seatmap_stage', 'Sân khấu chính')}
                  </div>
                  <div className="seat-map-zone-stack">
                    <div className="seat-map-zone-pill is-vip">
                      <Icon name="crown" size="sm" ariaHidden />
                      <span>Khu vực Hạng Vé VIP</span>
                    </div>
                    <div className="seat-map-zone-pill is-standard">
                      <Icon name="ticket" size="sm" ariaHidden />
                      <span>Khu vực Hạng Vé Tiêu Chuẩn / Phổ Thông</span>
                    </div>
                  </div>
                  <p className="seat-map-legend-text">
                    * Sơ đồ phân khu tham khảo theo quy chế Open Seating của sự kiện.
                  </p>
                </div>
              )}
            </div>
          </section>

          {/* Refund Policy Information */}
          <section className="card policy-card">
            <h2 className="policy-title">{t('event.policy_title', 'Chính sách hoàn hủy vé')}</h2>
            <div className="policy-details">
              <p>
                • {t('event.policy_self_service', 'Bạn có thể gửi yêu cầu hủy vé tại trang Vé của tôi nếu đáp ứng điều kiện hoàn vé của sự kiện.')}
              </p>
              <p>
                • {t('event.policy_refund', 'Hoàn tiền 100% nếu sự kiện bị hoãn hoặc hủy bỏ.')}
              </p>
            </div>
          </section>
        </div>

        {/* Sidebar: Multi-tier Ticket Selector & Order Summary */}
        <aside className="event-sidebar">
          <div className="card ticket-panel sticky-panel">
            <div className="panel-header">
              <h2 className="panel-title">{t('event.sidebar_title', 'Chọn hạng vé & Số lượng')}</h2>
            </div>

            {activeOrder?.id && remainingSeconds > 0 && Number(activeOrder.event_id) !== Number(id) && (
              <div className="alert alert-info mb-3" style={{ fontSize: '0.84rem' }}>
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
                        <label className="qty-label" htmlFor={`tier-select-${tier.id}`}>
                          Số lượng vé:
                        </label>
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

            {/* Promo Code Input */}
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
                <button type="submit" className="btn btn-secondary btn-sm">
                  {t('action.apply', 'Áp dụng')}
                </button>
              </div>
              {promoStatus && (
                <div className={`promo-status-msg ${promoStatus.includes('Lỗi') ? 'error' : 'success'}`}>
                  {promoStatus}
                </div>
              )}
            </form>

            {/* Real-time Order Summary */}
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
                  {totalTicketsSelected > 0
                    ? `Đăng nhập để đặt ${totalTicketsSelected} vé`
                    : t('event.reserve_btn_empty', 'Vui lòng chọn số lượng vé')}
                </span>
              ) : totalTicketsSelected === 0 ? (
                t('event.reserve_btn_empty', 'Vui lòng chọn số lượng vé')
              ) : (
                `Đặt ${totalTicketsSelected} vé`
              )}
            </button>
            {!isAuthenticated && (
              <div className="unauth-buy-prompt">
                <Icon name="info" size={15} className="unauth-prompt-icon" ariaHidden />
                <p className="unauth-prompt-text">
                  Bạn cần{' '}
                  <Link
                    to={`/login?redirect=${encodeURIComponent(`/events/${id}`)}`}
                    className="unauth-login-link"
                  >
                    đăng nhập
                  </Link>{' '}
                  để hoàn tất đặt vé &amp; thanh toán.
                </p>
              </div>
            )}
          </div>
        </aside>
      </div>

      {/* "Có thể bạn sẽ thích" / Recommended Events */}
      {recommendations.length > 0 && (
        <section className="event-recommendations-wrapper" aria-label={t('event.recommended_title', 'Có thể bạn sẽ thích')}>
          <SliderSection
            id="section-event-recommendations"
            title={t('event.recommended_title', 'Có thể bạn sẽ thích')}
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

      {/* Event Document Viewer Modal */}
      <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu sự kiện" />
    </article>
  );
};

export default EventDetailsPage;
