import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { useContentBlocks, resolvePostContent } from '../../utils/blocks';
import {
  NEWS_CATEGORIES,
  NEWS_TEMPLATES,
  getNewsCategoryMeta,
  getNewsFallbackCover,
  newsCoverImage,
  estimateReadingTime,
  startingPrice,
} from '../../utils/display';
import { ImageUploader } from '../ImageUploader';
import { EventBlocksSection } from '../events/form/EventBlocksSection';
import { PdfPreviewModal } from '../common/RichBlocksRenderer';
import { NewsArticleView } from './NewsArticleView';
import { Icon } from '../ui/Icon';

/**
 * Shared Editorial Post Create / Edit Form with 1-click Templates,
 * Organizer-scoped Event Linking, ImageUploader, and Live Card Preview.
 * Reused across OrganizerPostsTab and NewsPage.
 */
export const NewsPostForm = ({
  initialPost = null,
  lockedEventId = null,
  onSuccess,
  onCancel,
  compact = false,
}) => {
  const { user } = useAuth();
  const isEditing = Boolean(initialPost?.id);
  const isAdmin = user?.role === 'ADMIN';

  const [formData, setFormData] = useState(() => ({
    title: initialPost?.title || '',
    category: initialPost?.category || 'ANNOUNCEMENT',
    summary: initialPost?.summary || '',
    content: initialPost?.content || '',
    cover_image: initialPost?.cover_image || '',
    event_id: lockedEventId
      ? String(lockedEventId)
      : initialPost?.event_id
        ? String(initialPost.event_id)
        : '',
    is_pinned: Boolean(initialPost?.is_pinned),
    blocks: Array.isArray(initialPost?.blocks) ? initialPost.blocks : [],
  }));

  const [availableEvents, setAvailableEvents] = useState([]);
  const [loadingEvents, setLoadingEvents] = useState(false);
  const [activeTemplateId, setActiveTemplateId] = useState(null);
  const [showTemplates, setShowTemplates] = useState(true);
  const [showUrlInput, setShowUrlInput] = useState(false);
  const [showFullPreview, setShowFullPreview] = useState(false);
  const [previewPdfDoc, setPreviewPdfDoc] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  useEffect(() => {
    if (!showFullPreview) return undefined;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setShowFullPreview(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showFullPreview]);

  useEffect(() => {
    setFormData({
      title: initialPost?.title || '',
      category: initialPost?.category || 'ANNOUNCEMENT',
      summary: initialPost?.summary || '',
      content: initialPost?.content || '',
      cover_image: initialPost?.cover_image || '',
      event_id: lockedEventId
        ? String(lockedEventId)
        : initialPost?.event_id
          ? String(initialPost.event_id)
          : '',
      is_pinned: Boolean(initialPost?.is_pinned),
      blocks: Array.isArray(initialPost?.blocks) ? initialPost.blocks : [],
    });
    setActiveTemplateId(null);
    setFormError(null);
  }, [initialPost, lockedEventId]);

  useEffect(() => {
    let active = true;
    const loadOwnedEvents = async () => {
      try {
        setLoadingEvents(true);
        const res = isAdmin
          ? await api.events.list()
          : await api.events.getOrganizerDashboard();
        if (!active) return;
        const list = Array.isArray(res) ? res : res?.events || [];
        setAvailableEvents(list);
      } catch {
        if (active) setAvailableEvents([]);
      } finally {
        if (active) setLoadingEvents(false);
      }
    };
    loadOwnedEvents();
    return () => {
      active = false;
    };
  }, [isAdmin]);

  const {
    addBlock,
    removeBlock,
    moveBlock,
    updateBlock,
    addScheduleItem,
    updateScheduleItem,
    removeScheduleItem,
  } = useContentBlocks(setFormData);

  const selectedEvent = useMemo(
    () => availableEvents.find((ev) => String(ev.id) === String(formData.event_id)) || null,
    [availableEvents, formData.event_id]
  );

  const handleApplyTemplate = (tpl) => {
    setActiveTemplateId(tpl.id);
    setFormData((prev) => ({
      ...prev,
      category: tpl.category,
      title: prev.title.trim() ? prev.title : tpl.title,
      summary: prev.summary.trim() ? prev.summary : tpl.summary,
      content: prev.content.trim() ? prev.content : tpl.content,
      blocks: tpl.blocks.map((b, idx) => ({
        ...b,
        id: `tpl_${tpl.id}_${Date.now()}_${idx}`,
        items: Array.isArray(b.items) ? b.items.map((it, i) => ({ ...it, id: `it_${Date.now()}_${i}` })) : [],
      })),
    }));
  };

  const handleResetTemplate = (tpl) => {
    setActiveTemplateId(tpl.id);
    setFormData((prev) => ({
      ...prev,
      category: tpl.category,
      title: tpl.title,
      summary: tpl.summary,
      content: tpl.content,
      blocks: tpl.blocks.map((b, idx) => ({
        ...b,
        id: `tpl_${tpl.id}_${Date.now()}_${idx}`,
        items: Array.isArray(b.items) ? b.items.map((it, i) => ({ ...it, id: `it_${Date.now()}_${i}` })) : [],
      })),
    }));
  };

  const handleClearTemplate = () => {
    setActiveTemplateId('blank');
    setFormData((prev) => ({
      ...prev,
      title: '',
      summary: '',
      content: '',
      blocks: [],
    }));
  };

  const submitPostData = async () => {
    if (!formData.title.trim()) {
      setFormError('Vui lòng nhập tiêu đề bài viết.');
      setShowFullPreview(false);
      return;
    }

    const finalContent = resolvePostContent(formData.content, formData.blocks, formData.title);
    if (!finalContent) {
      setFormError('Vui lòng nhập nội dung bài viết hoặc thêm ít nhất một đoạn nội dung.');
      setShowFullPreview(false);
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      const payload = {
        ...formData,
        event_id: formData.event_id ? Number(formData.event_id) : null,
        content: finalContent,
      };
      const res = isEditing
        ? await api.news.update(initialPost.id, payload)
        : await api.news.create(payload);
      setShowFullPreview(false);
      onSuccess?.(res?.post || payload, isEditing);
    } catch (err) {
      setFormError(err.message || 'Không thể lưu bài viết. Vui lòng thử lại.');
      setShowFullPreview(false);
    } finally {
      setSubmitting(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    await submitPostData();
  };

  const eventMinPrice = selectedEvent
    ? startingPrice(selectedEvent.ticket_tiers || selectedEvent.tiers)
    : initialPost?.event_min_price ?? null;

  const previewPost = {
    ...formData,
    content: resolvePostContent(formData.content, formData.blocks, formData.title) || formData.content,
    event_id: formData.event_id ? Number(formData.event_id) : null,
    event_title: selectedEvent?.title || initialPost?.event_title || null,
    event_cover: selectedEvent?.cover || initialPost?.event_cover || null,
    event_category: selectedEvent?.category || initialPost?.event_category || null,
    event_location: selectedEvent?.location || initialPost?.event_location || null,
    event_date: selectedEvent?.start_date || selectedEvent?.starts_at || initialPost?.event_date || null,
    event_status: selectedEvent?.status || initialPost?.event_status || 'LIVE',
    event_min_price: eventMinPrice,
    author_name: user?.name || 'Ban Tổ Chức',
    author_role: user?.role || 'ORGANIZER',
  };
  const catMeta = getNewsCategoryMeta(formData.category);
  const previewCover = newsCoverImage(previewPost);
  const readingMins = estimateReadingTime(previewPost);

  return (
    <form onSubmit={handleSubmit} className={`news-post-form-shell ${compact ? 'is-compact' : ''}`}>
      {formError && (
        <div className="alert alert-danger mb-md flex items-center gap-2">
          <Icon name="alert-circle" size="sm" ariaHidden />
          <span>{formError}</span>
        </div>
      )}

      {/* 1-Click Editorial Templates (Balanced 3x2 Grid matching all 5 Categories + Blank) */}
      {!isEditing && (
        <div className="news-template-picker mb-lg">
          <div className="news-template-picker-head">
            <div>
              <span className="news-template-eyebrow">Mẫu bài viết nhanh theo chuyên mục</span>
              <p className="news-template-sub">
                Chọn 1 trong 5 mẫu tương ứng từng chuyên mục để điền sẵn bố cục, hoặc tự soạn từ đầu.
              </p>
            </div>
            <button
              type="button"
              className="btn btn-ghost btn-xs flex-shrink-0"
              onClick={() => setShowTemplates((v) => !v)}
            >
              {showTemplates ? 'Thu gọn mẫu' : 'Mở chọn mẫu'}
            </button>
          </div>

          {showTemplates && (
            <div className="news-template-grid">
              {NEWS_TEMPLATES.map((tpl) => {
                const isSelected = activeTemplateId === tpl.id;
                const tplCat = getNewsCategoryMeta(tpl.category);
                return (
                  <button
                    key={tpl.id}
                    type="button"
                    className={`news-template-card ${isSelected ? 'is-selected' : ''}`}
                    onClick={() => (formData.title.trim() || formData.content.trim() ? handleResetTemplate(tpl) : handleApplyTemplate(tpl))}
                  >
                    <div className="news-template-icon">
                      <Icon name={tpl.icon} size="sm" ariaHidden />
                    </div>
                    <div className="news-template-text">
                      <div className="news-template-head-row">
                        <span className="news-template-label">{tpl.label}</span>
                        <span className="news-template-cat-tag">{tplCat.label}</span>
                      </div>
                      <span className="news-template-desc">{tpl.desc}</span>
                    </div>
                  </button>
                );
              })}

              <button
                type="button"
                className={`news-template-card is-blank ${activeTemplateId === 'blank' ? 'is-selected' : ''}`}
                onClick={handleClearTemplate}
              >
                <div className="news-template-icon">
                  <Icon name="edit" size="sm" ariaHidden />
                </div>
                <div className="news-template-text">
                  <div className="news-template-head-row">
                    <span className="news-template-label">Tự soạn từ đầu</span>
                    <span className="news-template-cat-tag">Trống</span>
                  </div>
                  <span className="news-template-desc">Xóa nội dung mẫu để tự viết theo cấu trúc riêng của bạn</span>
                </div>
              </button>
            </div>
          )}
        </div>
      )}

      <div className="news-editor-split">
        {/* Left: Form Inputs */}
        <div className="news-editor-main space-y-lg">
          {/* Card 1: Event Linking & Basic Metadata */}
          <div className="card p-lg">
            <h2 className="card-title text-lg font-bold mb-md flex items-center gap-2">
              <Icon name="newspaper" size="sm" className="text-primary" ariaHidden />
              <span>1. Thông tin bài viết &amp; Liên kết sự kiện</span>
            </h2>

            <div className="grid grid-2 gap-md">
              <div className="form-group">
                <label htmlFor="news-form-event" className="form-label font-semibold">
                  Gắn với sự kiện của bạn
                </label>
                {lockedEventId ? (
                  <div className="news-locked-event-pill">
                    <Icon name="calendar" size="xs" ariaHidden />
                    <span>{selectedEvent?.title || `Sự kiện #${lockedEventId}`}</span>
                  </div>
                ) : (
                  <select
                    id="news-form-event"
                    className="select"
                    value={formData.event_id}
                    disabled={loadingEvents}
                    onChange={(e) => setFormData((prev) => ({ ...prev, event_id: e.target.value }))}
                  >
                    <option value="">-- Tin chung (Không gắn sự kiện cụ thể) --</option>
                    {availableEvents.map((ev) => (
                      <option key={ev.id} value={String(ev.id)}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                )}
                <span className="text-xs text-muted mt-1 block">
                  Khi gắn sự kiện, bài viết sẽ tự động hiển thị trên trang sự kiện và mục Vé của tôi.
                </span>
              </div>

              <div className="form-group">
                <label htmlFor="news-form-category" className="form-label font-semibold required">
                  Chuyên mục
                </label>
                <select
                  id="news-form-category"
                  className="select"
                  value={formData.category}
                  onChange={(e) => setFormData((prev) => ({ ...prev, category: e.target.value }))}
                >
                  {NEWS_CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group col-span-2">
                <label htmlFor="news-form-title" className="form-label font-semibold required">
                  Tiêu đề bài viết
                </label>
                <input
                  id="news-form-title"
                  type="text"
                  className="input"
                  required
                  placeholder="Ví dụ: Công bố dàn nghệ sĩ khách mời & khung giờ mở cổng check-in..."
                  value={formData.title}
                  onChange={(e) => setFormData((prev) => ({ ...prev, title: e.target.value }))}
                />
              </div>

              <div className="form-group col-span-2">
                <label htmlFor="news-form-summary" className="form-label font-semibold">
                  Đoạn dẫn / Tóm tắt ngắn (Sapo)
                </label>
                <textarea
                  id="news-form-summary"
                  className="input"
                  rows={2}
                  placeholder="1–2 câu tóm tắt điểm quan trọng nhất để hiển thị trên thẻ tin tức và phần mở đầu bài báo..."
                  value={formData.summary}
                  onChange={(e) => setFormData((prev) => ({ ...prev, summary: e.target.value }))}
                />
              </div>

              <div className="form-group col-span-2">
                <label htmlFor="news-form-content" className="form-label font-semibold">
                  Nội dung chính bài viết
                </label>
                <textarea
                  id="news-form-content"
                  className="input"
                  rows={5}
                  placeholder="Viết nội dung chi tiết bài viết tại đây. Xuống dòng để tách đoạn rõ ràng..."
                  value={formData.content}
                  onChange={(e) => setFormData((prev) => ({ ...prev, content: e.target.value }))}
                />
              </div>

              {isAdmin && (
                <div className="form-group col-span-2">
                  <label className="inline-flex items-center gap-2 cursor-pointer text-sm font-medium">
                    <input
                      type="checkbox"
                      checked={formData.is_pinned}
                      onChange={(e) => setFormData((prev) => ({ ...prev, is_pinned: e.target.checked }))}
                    />
                    <span>Ghim bài viết này lên vị trí nổi bật đầu trang Tin tức</span>
                  </label>
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Cover Image */}
          <div className="card p-lg">
            <div className="flex items-center justify-between flex-wrap gap-2 mb-md">
              <div>
                <h2 className="card-title text-lg font-bold m-0">
                  2. Ảnh bìa bài viết
                </h2>
                <p className="text-xs text-muted m-0 mt-0.5">
                  Nếu bỏ trống, hệ thống sẽ tự động dùng ảnh bìa của sự kiện liên kết.
                </p>
              </div>
              <button
                type="button"
                className="btn btn-ghost btn-xs"
                onClick={() => setShowUrlInput((v) => !v)}
              >
                {showUrlInput ? 'Ẩn nhập URL' : 'Hoặc dán URL ảnh'}
              </button>
            </div>

            {showUrlInput && (
              <div className="form-group mb-md">
                <label htmlFor="news-form-cover-url" className="form-label text-xs font-semibold">
                  URL ảnh bìa trực tiếp
                </label>
                <input
                  id="news-form-cover-url"
                  type="url"
                  className="input input-sm"
                  placeholder="https://example.com/cover.jpg"
                  value={formData.cover_image}
                  onChange={(e) => setFormData((prev) => ({ ...prev, cover_image: e.target.value }))}
                />
              </div>
            )}

            <ImageUploader
              id="post-cover-uploader"
              value={formData.cover_image}
              eventId={formData.event_id ? Number(formData.event_id) : null}
              aspect="banner"
              mediaType="banner"
              onChange={(url) => setFormData((prev) => ({ ...prev, cover_image: url }))}
            />
          </div>

          {/* Card 3: Optional Structured Blocks */}
          <EventBlocksSection
            blocks={formData.blocks}
            eventId={formData.event_id ? Number(formData.event_id) : null}
            onAddBlock={addBlock}
            onRemoveBlock={removeBlock}
            onMoveBlock={moveBlock}
            onUpdateBlock={updateBlock}
            onAddScheduleItem={addScheduleItem}
            onUpdateScheduleItem={updateScheduleItem}
            onRemoveScheduleItem={removeScheduleItem}
            saving={submitting}
            title="3. Nội dung mở rộng (Đoạn phụ, Lịch trình, Ảnh, PDF)"
          />
        </div>

        {/* Right: Sticky Live Preview Card */}
        <aside className="news-editor-preview-col">
          <div className="news-editor-preview-sticky card p-md">
            <div className="news-preview-label">
              <Icon name="eye" size="xs" ariaHidden />
              <span>Xem trước hiển thị trên bảng tin</span>
            </div>

            <div className="news-editorial-card is-preview">
              <div className="news-editorial-cover-wrap">
                <img
                  src={previewCover}
                  alt={formData.title || 'Xem trước ảnh bìa'}
                  className="news-editorial-cover"
                  onError={(e) => {
                    e.currentTarget.onerror = null;
                    e.currentTarget.src = getNewsFallbackCover(previewPost);
                  }}
                />
                <span className={`badge ${catMeta.tone || 'badge-primary'} news-cover-badge`}>
                  {catMeta.label}
                </span>
              </div>

              <div className="news-editorial-body">
                <div className="news-editorial-meta">
                  <span>Vừa xong</span>
                  <span aria-hidden="true">•</span>
                  <span>{readingMins} phút đọc</span>
                </div>
                <h3 className="news-editorial-title">
                  {formData.title.trim() || 'Tiêu đề bài viết sẽ hiển thị ở đây...'}
                </h3>
                <p className="news-editorial-summary">
                  {formData.summary.trim() || formData.content.trim() || 'Đoạn tóm tắt ngắn giúp người đọc nắm nhanh nội dung chính trước khi bấm vào bài viết.'}
                </p>

                {selectedEvent && (
                  <div className="news-event-pill mt-auto">
                    <Icon name="calendar" size="xs" ariaHidden />
                    <span>{selectedEvent.title}</span>
                  </div>
                )}
              </div>
            </div>

            <button
              type="button"
              className="btn btn-outline btn-sm btn-block mt-3 inline-flex items-center justify-center gap-1.5 font-semibold"
              onClick={() => setShowFullPreview(true)}
            >
              <Icon name="eye" size="xs" ariaHidden />
              <span>Xem trước toàn bài viết</span>
            </button>

            <div className="news-editor-tips">
              <div className="news-editor-tips-title">Mẹo viết tin hiệu quả</div>
              <ul>
                <li>Tiêu đề nên nêu rõ sự kiện hoặc thông tin mới (giờ mở cổng, line-up, ưu đãi).</li>
                <li>Gắn đúng sự kiện để bài tự xuất hiện ở trang đặt vé &amp; mục Vé của tôi.</li>
                <li>Tránh chép y nguyên đoạn tóm tắt xuống phần mở đầu.</li>
              </ul>
            </div>
          </div>
        </aside>
      </div>

      {/* Form Actions */}
      <div className="flex justify-between items-center flex-wrap gap-sm mt-xl pt-md border-t">
        <button
          type="button"
          className="btn btn-outline inline-flex items-center gap-1.5 font-semibold"
          onClick={() => setShowFullPreview(true)}
          disabled={submitting}
        >
          <Icon name="eye" size="xs" ariaHidden />
          <span>Xem trước giao diện người đọc</span>
        </button>

        <div className="flex justify-end gap-sm">
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={submitting}
          >
            Hủy bỏ
          </button>
          <button
            type="submit"
            className="btn btn-primary min-w-[160px] flex items-center justify-center gap-2 font-semibold"
            disabled={submitting}
          >
            {submitting ? (
              <>
                <span className="spinner spinner-sm" aria-hidden="true" />
                <span>Đang lưu...</span>
              </>
            ) : (
              <span>{isEditing ? 'Lưu Thay Đổi' : 'Đăng Bài Viết'}</span>
            )}
          </button>
        </div>
      </div>

      {/* Centered Full-Article Reader Preview Modal */}
      {showFullPreview && (
        <div
          className="news-article-preview-backdrop"
          onClick={() => setShowFullPreview(false)}
        >
          <div
            className="news-article-preview-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="news-full-preview-heading"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="news-article-preview-topbar">
              <div className="flex items-center gap-2 flex-wrap">
                <span className="badge badge-primary">Chế độ xem trước</span>
                <span id="news-full-preview-heading" className="text-sm font-semibold text-main">
                  Nội dung hiển thị thực tế với người đọc trên TicketFlow
                </span>
              </div>
              <div className="flex items-center gap-2">
                <button
                  type="button"
                  className="btn btn-secondary btn-sm"
                  onClick={() => setShowFullPreview(false)}
                >
                  Quay lại chỉnh sửa
                </button>
                <button
                  type="button"
                  className="btn btn-primary btn-sm font-semibold"
                  onClick={submitPostData}
                  disabled={submitting}
                >
                  {submitting ? 'Đang lưu...' : isEditing ? 'Lưu thay đổi' : 'Đăng bài ngay'}
                </button>
                <button
                  type="button"
                  className="btn-modal-close"
                  onClick={() => setShowFullPreview(false)}
                  aria-label="Đóng xem trước"
                >
                  <Icon name="close" size="sm" ariaHidden />
                </button>
              </div>
            </div>

            <div className="news-article-preview-scroll">
              <NewsArticleView
                post={previewPost}
                isPreview
                onPreviewPdf={setPreviewPdfDoc}
              />
            </div>
          </div>
        </div>
      )}

      <PdfPreviewModal doc={previewPdfDoc} onClose={() => setPreviewPdfDoc(null)} defaultTitle="Tài liệu bài viết" />
    </form>
  );
};

export default NewsPostForm;
