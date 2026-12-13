import React from 'react';
import { Icon } from '../ui/Icon';
import { Modal } from '../Modal';
import { SUPABASE_DEFAULT_EVENT_COVER } from '../../utils/display';

/**
 * Shared modular content block renderer (paragraph, schedule, media, pdf)
 * reused across EventDetailsPage, NewsDetailPage, and OrganizerPostsTab.
 */
export const RichBlocksRenderer = ({
  blocks = [],
  sanitizeHtml = null,
  fallbackTitle = 'Giới thiệu',
  defaultMediaAlt = 'Hình ảnh sự kiện',
  onPreviewPdf = null,
  renderPdfExtra = null,
}) => {
  if (!Array.isArray(blocks) || blocks.length === 0) return null;

  return blocks.map((b, idx) => {
    if (!b) return null;

    if (b.type === 'paragraph' || b.type === 'text') {
      const textContent = b.content || b.text || '';
      if (!textContent.trim()) return null;
      const hasHtml = sanitizeHtml && /<[a-z][\s\S]*>/i.test(textContent);
      return (
        <section key={b.id || idx} className="card blog-article-card mb-md">
          {(b.title || fallbackTitle) && (
            <h2 className="section-title blog-section-heading">
              {b.title || fallbackTitle}
            </h2>
          )}
          {hasHtml ? (
            <div className="prose blog-body" dangerouslySetInnerHTML={{ __html: sanitizeHtml(textContent) }} />
          ) : (
            <div className="prose blog-body blog-body-paragraphs">
              {String(textContent)
                .split(/\n{2,}/)
                .map((para, pIdx) => (
                  <p key={pIdx} className="whitespace-pre-line">{para.trim()}</p>
                ))}
            </div>
          )}
        </section>
      );
    }

    if (b.type === 'schedule' || b.type === 'timeline') {
      const items = b.items || [];
      if (items.length === 0) return null;
      return (
        <section key={b.id || idx} className="card timeline-card mb-md p-lg">
          <h2 className="section-title text-xl font-bold mb-md text-slate-900 dark:text-white flex items-center gap-2">
            <Icon name="clock" size="sm" className="text-teal-600 dark:text-teal-400" ariaHidden />
            <span>{b.title || 'Lịch trình sự kiện (Agenda)'}</span>
          </h2>
          <div className="timeline-flow">
            {items.map((item, itemIdx) => (
              <div key={item.id || itemIdx} className="timeline-item">
                <div className="timeline-time-badge">{item.time || '00:00'}</div>
                <div className="timeline-body">
                  <h4>{item.title}</h4>
                  {(item.desc || item.description) && <p>{item.desc || item.description}</p>}
                </div>
              </div>
            ))}
          </div>
        </section>
      );
    }

    if (b.type === 'media' || b.type === 'image') {
      const mediaSrc = b.url || b.media_url;
      if (!mediaSrc && !b.caption) return null;
      return (
        <section key={b.id || idx} className="card blog-media-section mb-md p-lg">
          {(b.title || defaultMediaAlt) && (
            <h2 className="section-title text-xl font-bold mb-md text-slate-900 dark:text-white flex items-center gap-2">
              <Icon name="image" size="sm" className="text-teal-600 dark:text-teal-400" ariaHidden />
              <span>{b.title || 'Sơ đồ & Hình ảnh sự kiện'}</span>
            </h2>
          )}
          {mediaSrc && (
            <figure className="blog-media-figure blog-media-item m-0 rounded-xl overflow-hidden border mb-3">
              <img
                src={mediaSrc}
                alt={b.caption || b.title || `${defaultMediaAlt} ${idx + 1}`}
                className="blog-media-img w-full object-cover rounded-xl"
                style={{ maxHeight: '480px', width: '100%', objectFit: 'cover' }}
                loading="lazy"
                onError={(e) => {
                  e.currentTarget.onerror = null;
                  e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                }}
              />
            </figure>
          )}
          {b.caption && (
            <div className="blog-media-caption p-3 border rounded-xl bg-slate-50 dark:bg-slate-900/60 text-slate-700 dark:text-slate-300 text-sm flex items-start gap-2.5">
              <Icon name="info" size="sm" className="open-seating-alert-icon text-teal-600 dark:text-teal-400 mt-0.5 flex-shrink-0" ariaHidden />
              <div className="flex-1 leading-relaxed">{b.caption}</div>
            </div>
          )}
        </section>
      );
    }

    if (b.type === 'pdf' && onPreviewPdf) {
      const pdfUrl = b.url || b.media_url;
      const docObj = {
        id: b.id || idx,
        title: b.title || 'Tài liệu & Tệp đính kèm (PDF)',
        filename: b.filename || b.title || 'Tai-lieu.pdf',
        size: b.size,
        description: b.caption || b.desc || b.description,
        url: pdfUrl,
      };
      if (renderPdfExtra) return renderPdfExtra(docObj, onPreviewPdf, idx);
      return (
        <section key={b.id || idx} className="card attachments-card mb-md p-5 rounded-2xl border border-slate-200/80 dark:border-slate-800 shadow-sm hover:shadow-md transition-shadow">
          <div className="flex items-center justify-between gap-3 mb-2 flex-wrap">
            <h2 className="section-title text-xl font-bold flex items-center gap-2 m-0 text-slate-900 dark:text-white">
              <div className="p-2 rounded-lg bg-teal-500/10 text-teal-600 dark:text-teal-400">
                <Icon name="file" size="sm" ariaHidden />
              </div>
              <span>{docObj.title}</span>
            </h2>
          </div>
          <div className="group flex items-center justify-between p-4 rounded-xl border border-slate-200/80 dark:border-slate-800 bg-slate-50/50 dark:bg-slate-900/50 hover:bg-white dark:hover:bg-slate-900 hover:border-teal-500/40 hover:shadow-sm transition-all gap-4 flex-wrap sm:flex-nowrap">
            <div
              className="flex items-center gap-3.5 cursor-pointer flex-1 min-w-[220px]"
              onClick={() => pdfUrl && onPreviewPdf(docObj)}
              title="Nhấp để xem tài liệu trực tiếp"
            >
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-rose-500/10 via-rose-500/15 to-rose-600/20 border border-rose-500/30 text-rose-600 dark:text-rose-400 flex flex-col items-center justify-center flex-shrink-0 shadow-sm group-hover:scale-105 transition-transform">
                <Icon name="file" size={20} ariaHidden />
                <span className="text-[9px] font-black uppercase tracking-wider leading-none mt-0.5">PDF</span>
              </div>
              <div className="flex-1 min-w-0">
                <div className="font-semibold text-sm text-foreground group-hover:text-primary transition-colors truncate">
                  {docObj.title}
                </div>
                <div className="flex items-center gap-2 mt-1 text-xs text-muted flex-wrap">
                  <span className="font-mono text-[11px] px-1.5 py-0.5 rounded bg-slate-100 dark:bg-slate-800 text-slate-600 dark:text-slate-300">
                    {docObj.filename}
                  </span>
                  {docObj.size && (
                    <span className="font-medium text-slate-500 dark:text-slate-400">
                      • {docObj.size}
                    </span>
                  )}
                  <span className="text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    • <Icon name="check" size={12} ariaHidden /> Đã xác thực
                  </span>
                </div>
                {docObj.description && (
                  <div className="text-xs text-muted mt-1 line-clamp-1">{docObj.description}</div>
                )}
              </div>
            </div>
            {pdfUrl && (
              <div className="flex items-center gap-2 flex-shrink-0 w-full sm:w-auto justify-end">
                <button
                  type="button"
                  onClick={() => onPreviewPdf(docObj)}
                  className="btn btn-sm btn-primary flex items-center gap-1.5 px-3.5 py-2 font-medium shadow-sm hover:shadow transition-all"
                  title="Xem trực tiếp tài liệu"
                >
                  <Icon name="eye" size="xs" ariaHidden />
                  <span>Xem tài liệu</span>
                </button>
                <a
                  href={pdfUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  download={docObj.filename}
                  className="btn btn-sm btn-secondary flex items-center gap-1.5 px-3 py-2 text-slate-700 dark:text-slate-200 border border-slate-200 dark:border-slate-700 hover:bg-slate-100 dark:hover:bg-slate-800 transition-colors"
                  title="Tải về máy"
                >
                  <Icon name="download" size="xs" ariaHidden />
                  <span>Tải về</span>
                </a>
              </div>
            )}
          </div>
        </section>
      );
    }

    return null;
  });
};

export const AttachmentsSection = ({
  attachments = [],
  title = 'Tài liệu & Tệp đính kèm',
  subtitle = 'Tài liệu hướng dẫn và thông tin chính thức từ Ban tổ chức sự kiện.',
  onPreview,
}) => {
  if (!attachments?.length) return null;
  return (
    <section className="attachments-card">
      <div className="attachments-card-header">
        <h2 className="attachments-card-title">
          <span className="attachments-card-icon-badge" aria-hidden="true">
            <Icon name="file" size="sm" ariaHidden />
          </span>
          <span>{title}</span>
        </h2>
        <span className="attachments-count-badge">{attachments.length} tài liệu</span>
      </div>
      {subtitle && <p className="attachments-card-subtitle">{subtitle}</p>}
      <div className="attachments-list">
        {attachments.map((docObj, idx) => (
          <div
            key={docObj.id || idx}
            className="attachment-item-row"
            onClick={() => docObj.url && onPreview?.(docObj)}
            title="Nhấp để xem tài liệu trực tiếp"
          >
            <div className="attachment-item-main">
              <div className="attachment-icon-box">
                <Icon name="file" size={20} ariaHidden />
                <span className="attachment-icon-label">PDF</span>
              </div>
              <div className="attachment-meta-content">
                <div className="attachment-meta-title">{docObj.title}</div>
                <div className="attachment-meta-badges">
                  <span className="attachment-filename-chip">{docObj.filename}</span>
                  {docObj.size && <span>• {docObj.size}</span>}
                  <span className="attachment-verified-tag">
                    • <Icon name="check" size={12} ariaHidden /> Đã xác thực
                  </span>
                </div>
                {docObj.description && <div className="text-2xs text-muted mt-xs">{docObj.description}</div>}
              </div>
            </div>
            {docObj.url && (
              <div className="attachment-action-col">
                <button
                  type="button"
                  onClick={(e) => {
                    e.stopPropagation();
                    onPreview?.(docObj);
                  }}
                  className="attachment-view-btn"
                  title="Xem trực tiếp tài liệu"
                >
                  <Icon name="eye" size="xs" ariaHidden />
                  <span>Xem tài liệu</span>
                </button>
              </div>
            )}
          </div>
        ))}
      </div>
    </section>
  );
};

export const PdfPreviewModal = ({ doc, onClose, defaultTitle = 'Tài liệu đính kèm' }) => {
  if (!doc) return null;
  return (
    <Modal
      isOpen={Boolean(doc)}
      onClose={onClose}
      title={doc.title || doc.filename || defaultTitle}
      size="xl"
      footer={
        <div className="flex flex-wrap items-center justify-between gap-sm w-full">
          <div className="text-2xs text-muted">
            <span>{doc.filename || 'document.pdf'} {doc.size && `(${doc.size})`}</span>
          </div>
          <div className="flex items-center gap-xs">
            {doc.url && (
              <a
                href={doc.url}
                target="_blank"
                rel="noopener noreferrer"
                download={doc.filename || 'document.pdf'}
                className="btn btn-primary btn-sm flex items-center gap-1.5"
                title="Tải tệp về máy tính"
              >
                <Icon name="download" size="xs" ariaHidden />
                <span>Tải về máy</span>
              </a>
            )}
            <button type="button" className="btn btn-secondary btn-sm" onClick={onClose}>
              Đóng
            </button>
          </div>
        </div>
      }
    >
      <div className="doc-preview-modal-body">
        <div className="doc-preview-toolbar">
          <div className="doc-preview-meta">
            <span className="doc-preview-badge">PDF</span>
            <span className="doc-preview-filename">{doc.filename || 'document.pdf'}</span>
            {doc.size && <span className="text-muted font-medium">({doc.size})</span>}
          </div>
          {doc.url && (
            <a
              href={doc.url}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
              title="Mở tài liệu trong tab riêng"
            >
              <Icon name="external-link" size="xs" ariaHidden />
              <span>Mở tab mới</span>
            </a>
          )}
        </div>
        {doc.description && <p className="doc-preview-desc">{doc.description}</p>}
        <div className="doc-preview-frame-wrap">
          <iframe src={doc.url} title={doc.filename || doc.title || 'Tài liệu đính kèm'} className="doc-preview-iframe" />
        </div>
      </div>
    </Modal>
  );
};

export const PostArticleBody = ({
  post,
  coverSrc,
  fallbackCover = SUPABASE_DEFAULT_EVENT_COVER,
  defaultMediaAlt = 'Ảnh minh họa',
  eventAction = null,
  showInlineEventCard = true,
  onPreviewPdf,
}) => {
  const hasBlocks = Array.isArray(post.blocks) && post.blocks.length > 0;
  const trimmedContent = (post.content || '').trim();
  const isContentDerivedFromBlocks =
    hasBlocks &&
    trimmedContent &&
    post.blocks.some((b) => {
      const snippet = (b?.content || b?.text || '').trim().slice(0, 60);
      return snippet && trimmedContent.includes(snippet);
    });
  const showOpeningProse = Boolean(trimmedContent) && !isContentDerivedFromBlocks;

  return (
    <>
      {post.cover_image && (
        <figure className="news-detail-hero-cover mb-8 rounded-2xl overflow-hidden border border-slate-200 dark:border-slate-800 shadow-xl bg-slate-900">
          <img
            src={coverSrc || post.cover_image}
            alt={post.title}
            className="w-full h-auto max-h-[500px] object-cover object-center block"
            onError={(e) => {
              e.currentTarget.onerror = null;
              e.currentTarget.src = fallbackCover;
            }}
          />
        </figure>
      )}

      {post.summary && (
        <div className="news-detail-lead-summary mb-8">
          {post.summary}
        </div>
      )}

      {showInlineEventCard && post.event_title && (
        <section className="card news-linked-event-card mb-8 p-5 rounded-2xl bg-gradient-to-r from-teal-500/10 via-emerald-500/5 to-transparent border border-teal-500/30 flex items-center justify-between flex-wrap gap-4 shadow-sm">
          <div className="flex items-center gap-3.5">
            <div className="w-12 h-12 rounded-xl bg-teal-500/20 text-teal-700 dark:text-teal-300 flex items-center justify-center flex-shrink-0">
              <Icon name="calendar" size="md" ariaHidden />
            </div>
            <div>
              <span className="text-xs font-bold uppercase tracking-wider text-teal-600 dark:text-teal-400 block mb-0.5">
                Sự kiện liên kết chính thức
              </span>
              <h3 className="text-base sm:text-lg font-bold text-slate-900 dark:text-white m-0">{post.event_title}</h3>
            </div>
          </div>
          {eventAction}
        </section>
      )}

      <section className="news-detail-body space-y-6">
        {showOpeningProse && (
          <div className="news-editorial-lead-prose">
            {trimmedContent.split(/\n{2,}/).map((para, pIdx) => (
              <p key={pIdx} className="whitespace-pre-line">{para.trim()}</p>
            ))}
          </div>
        )}

        {hasBlocks && (
          <RichBlocksRenderer
            blocks={post.blocks}
            fallbackTitle=""
            defaultMediaAlt={defaultMediaAlt}
            onPreviewPdf={onPreviewPdf}
          />
        )}
      </section>
    </>
  );
};
