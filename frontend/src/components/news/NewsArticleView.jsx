import React from 'react';
import { Link } from 'react-router-dom';
import {
  mergePdfAttachments,
  getNewsCategoryMeta,
  newsCoverImage,
  getNewsFallbackCover,
  eventCoverImage,
  SUPABASE_DEFAULT_EVENT_COVER,
  estimateReadingTime,
  formatDateTime,
  formatRelativeTime,
  money,
  getInitials,
} from '../../utils/display';
import { AttachmentsSection, PostArticleBody } from '../common/RichBlocksRenderer';
import { Icon } from '../ui/Icon';

/**
 * Shared 2-Column Editorial News Article View (Main Article + Sticky Event Companion Sidebar).
 * Reused across NewsDetailPage, OrganizerPostsTab detail view, and NewsPostForm Preview Modal.
 */
export const NewsArticleView = ({
  post,
  relatedPosts = [],
  isPreview = false,
  onShare = null,
  onPreviewPdf = null,
  footerSlot = null,
}) => {
  if (!post) return null;

  const catMeta = getNewsCategoryMeta(post.category);
  const readingMins = estimateReadingTime(post);
  const hasCompanionEvent = Boolean(post.event_id && post.event_title);
  const attachmentsList = mergePdfAttachments(post.pdf_attachments, post.blocks);

  const eventCoverSrc = eventCoverImage({
    id: post.event_id,
    title: post.event_title,
    category: post.event_category,
    cover: post.event_cover,
  });

  const formatPublishedDate = (isoString) => {
    if (!isoString) return 'Hôm nay';
    try {
      return new Date(isoString).toLocaleDateString('vi-VN', {
        weekday: 'long',
        day: '2-digit',
        month: '2-digit',
        year: 'numeric',
      });
    } catch {
      return isoString;
    }
  };

  return (
    <div className={`news-detail-layout ${!hasCompanionEvent && relatedPosts.length === 0 ? 'is-single' : ''}`}>
      <article className="news-detail-article news-detail-main">
        <header className="news-detail-header">
          <div className="news-detail-meta-row">
            {isPreview ? (
              <span className={`badge ${catMeta.tone || 'badge-primary'}`}>{catMeta.label}</span>
            ) : (
              <Link
                to={`/news?category=${encodeURIComponent(post.category || 'ANNOUNCEMENT')}`}
                className={`badge ${catMeta.tone || 'badge-primary'} no-underline`}
              >
                {catMeta.label}
              </Link>
            )}
            <span className="news-meta-sep" aria-hidden="true">•</span>
            <span>{formatPublishedDate(post.created_at)}</span>
            <span className="news-meta-sep" aria-hidden="true">•</span>
            <span>{readingMins} phút đọc</span>
            {!isPreview && (
              <>
                <span className="news-meta-sep" aria-hidden="true">•</span>
                <span className="inline-flex items-center gap-1">
                  <Icon name="eye" size={13} ariaHidden />
                  <span>{post.views_count || 1} lượt xem</span>
                </span>
              </>
            )}
          </div>

          <h1 className="news-detail-title">
            {post.title?.trim() || 'Tiêu đề bài viết chưa nhập'}
          </h1>

          <div className="news-detail-author-bar">
            <div className="news-detail-author-left">
              <div className="news-author-avatar large" aria-hidden="true">
                {getInitials(post.author_name, 'TF')}
              </div>
              <div>
                <div className="news-detail-author-name">
                  <span>{post.author_name || 'Ban Tổ Chức Sự Kiện'}</span>
                  <span className="news-detail-author-badge">
                    {post.author_role === 'ADMIN' ? 'Ban Biên Tập' : 'Ban Tổ Chức'}
                  </span>
                </div>
                <div className="news-detail-author-sub">
                  {post.created_at
                    ? `Cập nhật ${formatRelativeTime(post.updated_at || post.created_at)}`
                    : 'Bản xem trước trực tiếp'}
                </div>
              </div>
            </div>

            {onShare && !isPreview && (
              <button
                type="button"
                className="btn btn-secondary btn-sm inline-flex items-center gap-1.5"
                onClick={onShare}
              >
                <Icon name="share" size="xs" ariaHidden />
                <span>Chia sẻ</span>
              </button>
            )}
          </div>
        </header>

        <PostArticleBody
          post={post}
          coverSrc={newsCoverImage(post)}
          fallbackCover={getNewsFallbackCover(post)}
          defaultMediaAlt={post.title || 'Ảnh bài viết'}
          showInlineEventCard={false}
          onPreviewPdf={onPreviewPdf}
        />

        {attachmentsList.length > 0 && (
          <section className="news-detail-body space-y-6">
            <AttachmentsSection
              attachments={attachmentsList}
              title="Tài Liệu Đính Kèm"
              subtitle="Tài liệu và tệp đính kèm chính thức đi kèm bài viết."
              onPreview={onPreviewPdf}
            />
          </section>
        )}

        {footerSlot}
      </article>

      {(hasCompanionEvent || relatedPosts.length > 0) && (
        <aside className="news-detail-sidebar" aria-label="Thông tin liên quan">
          {hasCompanionEvent && (
            <section className="news-companion-card card">
              <div className="news-companion-eyebrow">Sự kiện liên quan</div>
              {isPreview ? (
                <div className="news-companion-cover-wrap">
                  <img
                    src={eventCoverSrc}
                    alt={post.event_title}
                    className="news-companion-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                    }}
                  />
                  <span className="badge badge-success news-companion-status">
                    {post.event_status === 'UPCOMING' || post.event_status === 'SCHEDULED' ? 'Sắp diễn ra' : 'Đang mở bán'}
                  </span>
                </div>
              ) : (
                <Link to={`/events/${post.event_id}`} className="news-companion-cover-wrap">
                  <img
                    src={eventCoverSrc}
                    alt={post.event_title}
                    className="news-companion-cover"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                    }}
                  />
                  <span className="badge badge-success news-companion-status">
                    {post.event_status === 'UPCOMING' || post.event_status === 'SCHEDULED' ? 'Sắp diễn ra' : 'Đang mở bán'}
                  </span>
                </Link>
              )}

              <div className="news-companion-body">
                <h2 className="news-companion-title">
                  {isPreview ? (
                    <span>{post.event_title}</span>
                  ) : (
                    <Link to={`/events/${post.event_id}`}>{post.event_title}</Link>
                  )}
                </h2>

                <div className="news-companion-meta">
                  {post.event_date && (
                    <div className="news-companion-meta-row">
                      <Icon name="calendar" size="xs" className="text-primary" ariaHidden />
                      <span>{formatDateTime(post.event_date)}</span>
                    </div>
                  )}
                  {post.event_location && (
                    <div className="news-companion-meta-row">
                      <Icon name="location" size="xs" className="text-primary" ariaHidden />
                      <span>{post.event_location}</span>
                    </div>
                  )}
                </div>

                <div className="news-companion-price-row">
                  <span className="text-xs text-muted">Giá vé</span>
                  <strong className="news-companion-price">
                    {post.event_min_price === null || post.event_min_price === undefined
                      ? 'Xem chi tiết'
                      : post.event_min_price === 0
                        ? 'Miễn phí'
                        : `Từ ${money(post.event_min_price)}`}
                  </strong>
                </div>

                <div className="news-companion-actions">
                  {isPreview ? (
                    <span className="btn btn-primary btn-block inline-flex items-center justify-center gap-1.5 font-semibold opacity-90">
                      <span>Xem sự kiện &amp; Đặt vé</span>
                      <Icon name="arrow-right" size="xs" ariaHidden />
                    </span>
                  ) : (
                    <>
                      <Link
                        to={`/events/${post.event_id}`}
                        className="btn btn-primary btn-block inline-flex items-center justify-center gap-1.5 font-semibold"
                      >
                        <span>Xem sự kiện &amp; Đặt vé</span>
                        <Icon name="arrow-right" size="xs" ariaHidden />
                      </Link>
                      <Link
                        to={`/news?event_id=${post.event_id}`}
                        className="news-companion-all-link"
                      >
                        Tất cả tin của sự kiện này →
                      </Link>
                    </>
                  )}
                </div>
              </div>
            </section>
          )}

          {relatedPosts.length > 0 && (
            <section className="news-sidebar-related card">
              <div className="news-sidebar-related-head">
                <h2>Tin tức liên quan</h2>
                <Link to="/news">Xem tất cả</Link>
              </div>

              <div className="news-sidebar-related-list">
                {relatedPosts.map((rel) => {
                  const relMeta = getNewsCategoryMeta(rel.category);
                  return (
                    <Link key={rel.id} to={`/news/${rel.id}`} className="news-sidebar-related-item">
                      <img
                        src={newsCoverImage(rel)}
                        alt={rel.title}
                        className="news-sidebar-related-thumb"
                        loading="lazy"
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = getNewsFallbackCover(rel);
                        }}
                      />
                      <div className="news-sidebar-related-copy">
                        <span className="news-sidebar-related-cat">{relMeta.label}</span>
                        <h3>{rel.title}</h3>
                        <span className="news-sidebar-related-date">
                          {formatRelativeTime(rel.created_at, true)}
                        </span>
                      </div>
                    </Link>
                  );
                })}
              </div>
            </section>
          )}
        </aside>
      )}
    </div>
  );
};

export default NewsArticleView;
