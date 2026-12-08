import React, { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { mergePdfAttachments, getNewsCategoryMeta, newsCoverImage, SUPABASE_DEFAULT_NEWS_COVER } from '../utils/display';
import { AttachmentsSection, PdfPreviewModal, PostArticleBody } from '../components/common/RichBlocksRenderer';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';

export const NewsDetailPage = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();

  const [post, setPost] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [relatedPosts, setRelatedPosts] = useState([]);
  const [previewDoc, setPreviewDoc] = useState(null);

  useEffect(() => {
    let isMounted = true;
    window.scrollTo({ top: 0, behavior: 'instant' });

    const fetchPostData = async () => {
      try {
        setLoading(true);
        setError(null);
        const res = await api.news.getById(id);
        if (isMounted) {
          if (res?.post) {
            setPost(res.post);
            // Fetch related posts
            api.news.list({ limit: 6 })
              .then((relRes) => {
                if (isMounted) {
                  const filtered = (relRes.posts || []).filter((p) => String(p.id) !== String(id));
                  setRelatedPosts(filtered.slice(0, 3));
                }
              })
              .catch(() => {});
          } else {
            setError('Không tìm thấy thông tin bài viết.');
          }
        }
      } catch (err) {
        if (isMounted) {
          setError(err.message || 'Không thể tải chi tiết bài viết');
        }
      } finally {
        if (isMounted) setLoading(false);
      }
    };

    fetchPostData();
    return () => {
      isMounted = false;
    };
  }, [id]);

  const handleShare = () => {
    if (navigator.clipboard) {
      navigator.clipboard.writeText(window.location.href);
      toast.success('Đã sao chép liên kết bài viết vào bộ nhớ tạm!', 'Chia sẻ bài viết');
    }
  };

  const formatDate = (isoString) => {
    if (!isoString) return '';
    try {
      return new Date(isoString).toLocaleDateString('vi-VN', {
        weekday: 'long', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit',
      });
    } catch {
      return isoString;
    }
  };

  if (loading) {
    return (
      <div className="home-container pt-xl pb-4xl flex flex-col items-center justify-center min-h-[50vh]">
        <VectorSpinner size={44} />
        <p className="muted mt-4 font-medium">Đang tải bài viết chi tiết...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="home-container pt-xl pb-4xl">
        <div className="card empty-state text-center p-12 my-8 max-w-xl mx-auto">
          <div className="empty-state-icon mx-auto mb-3 text-muted"><Icon name="newspaper" size="xl" ariaHidden /></div>
          <h2 className="text-xl font-bold mb-2">Không tìm thấy bài viết</h2>
          <p className="text-sm muted mb-6">{error || 'Bài viết bạn đang tìm kiếm không tồn tại hoặc đã bị xóa.'}</p>
          <Link to="/news" className="btn btn-primary inline-flex items-center gap-2">
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại trang Tin Tức</span>
          </Link>
        </div>
      </div>
    );
  }

  const catMeta = getNewsCategoryMeta(post.category);
  const attachmentsList = mergePdfAttachments(post.pdf_attachments, post.blocks);

  return (
    <div className="news-detail-page-container home-container pt-lg pb-4xl">
      {/* 1. BREADCRUMB & BACK NAV */}
      <div className="news-detail-top-bar flex items-center justify-between flex-wrap gap-3 mb-6">
        <nav className="breadcrumb-nav mb-0" aria-label="Đường dẫn">
          <Link to="/" className="text-muted no-underline">{t('nav.explore', 'Trang chủ')}</Link>
          <span>/</span>
          <Link to="/news" className="text-muted no-underline">{t('nav.news', 'Tin Tức')}</Link>
          <span>/</span>
          <span className="text-ink font-semibold truncate max-w-xs sm:max-w-md inline-block align-bottom">
            {post.title}
          </span>
        </nav>

        <div className="flex items-center gap-2">
          {user && (user.role === 'ORGANIZER' || user.role === 'ADMIN') && (
            <Link
              to="/organizer"
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
              title="Quay lại Studio Ban Tổ Chức"
            >
              <Icon name="studio" size="xs" ariaHidden />
              <span>Studio Ban Tổ Chức</span>
            </Link>
          )}
          <Link to="/news" className="btn-news-back flex items-center gap-1.5 text-xs font-semibold text-muted hover:text-foreground">
            <Icon name="arrow-left" size={13} ariaHidden />
            <span>Tất cả tin tức</span>
          </Link>
        </div>
      </div>

      {/* 2. MAIN EDITORIAL ARTICLE CONTAINER */}
      <article className="news-detail-article mx-auto max-w-4xl">
        {/* Article Header Meta Chips */}
        <header className="news-detail-header mb-8">
          <div className="flex items-center gap-2.5 flex-wrap mb-4">
            <span className={`badge ${catMeta.tone || 'badge-primary'} text-xs font-semibold`}>
              {catMeta.label}
            </span>
            <span className="text-xs text-muted font-medium">
              {formatDate(post.created_at)}
            </span>
            <span className="text-muted opacity-40">•</span>
            <span className="text-xs text-muted flex items-center gap-1">
              <Icon name="eye" size={13} ariaHidden />
              <span>{post.views_count || 1} lượt đọc</span>
            </span>
            {post.event_title && (
              <>
                <span className="text-muted opacity-40">•</span>
                <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                  <Icon name="calendar" size={13} ariaHidden />
                  <span>Sự kiện: {post.event_title}</span>
                </span>
              </>
            )}
          </div>

          {/* Article Main Headline */}
          <h1 className="news-detail-title text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mb-6">
            {post.title}
          </h1>

          {/* Author Strip */}
          <div className="news-detail-author-bar">
            <div className="news-detail-author-left">
              <div className="news-author-avatar large">
                <Icon name="user" size="sm" ariaHidden />
              </div>
              <div>
                <div className="news-detail-author-name">
                  <span>{post.author_name || 'Ban Tổ Chức Sự Kiện'}</span>
                </div>
                <div className="news-detail-author-sub">
                  Ban tổ chức
                </div>
              </div>
            </div>
          </div>
        </header>

        <PostArticleBody
          post={post}
          coverSrc={newsCoverImage(post)}
          fallbackCover={SUPABASE_DEFAULT_NEWS_COVER}
          defaultMediaAlt="Hình ảnh sự kiện"
          eventAction={post.event_id && (
            <Link to={`/events/${post.event_id}`} className="btn btn-primary btn-sm inline-flex items-center gap-1.5 font-semibold">
              <span>Xem sự kiện &amp; Đặt vé</span>
              <Icon name="arrow-right" size="xs" ariaHidden />
            </Link>
          )}
        />

        <section className="news-detail-body space-y-6">
          <AttachmentsSection
            attachments={attachmentsList}
            title="Tài Liệu Đính Kèm"
            subtitle="Tài liệu và tệp đính kèm chính thức đi kèm bài viết."
            onPreview={setPreviewDoc}
          />
        </section>

        {/* 7. ARTICLE FOOTER ACTIONS */}
        <footer className="news-detail-footer mt-10 pt-6 border-t border-slate-200 dark:border-slate-800 flex items-center justify-between flex-wrap gap-4">
          <Link
            to="/news"
            className="btn btn-secondary inline-flex items-center gap-2 font-semibold"
          >
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại danh sách tin tức</span>
          </Link>

          <button
            type="button"
            className="btn btn-secondary inline-flex items-center gap-1.5 font-semibold text-xs"
            onClick={handleShare}
          >
            <Icon name="share" size="xs" ariaHidden />
            <span>Chia sẻ bài viết</span>
          </button>
        </footer>
      </article>

      {/* 8. RELATED ARTICLES GRID */}
      {relatedPosts.length > 0 && (
        <section className="news-related-section mt-16 pt-10 border-t border-slate-200 dark:border-slate-800 max-w-4xl mx-auto">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-xl font-extrabold text-slate-900 dark:text-white">
              Bài Viết &amp; Thông Báo Khác
            </h2>
            <Link to="/news" className="text-xs font-bold text-teal-600 dark:text-teal-400 hover:underline">
              Xem tất cả ({relatedPosts.length}+) &rarr;
            </Link>
          </div>

          <div className="news-related-grid">
            {relatedPosts.map((rel) => (
              <Link
                key={rel.id}
                to={`/news/${rel.id}`}
                className="card news-card-rel p-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900/60 hover:shadow-lg transition-all flex flex-col no-underline group"
              >
                <div className="w-full h-36 rounded-xl overflow-hidden bg-slate-900 mb-3 relative">
                  <img
                    src={newsCoverImage(rel)}
                    alt={rel.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = SUPABASE_DEFAULT_NEWS_COVER;
                    }}
                  />
                </div>
                <h3 className="font-bold text-sm text-slate-900 dark:text-white line-clamp-2 group-hover:text-teal-500 transition-colors leading-snug">
                  {rel.title}
                </h3>
                <span className="text-[11px] text-muted mt-2 block">
                  {new Date(rel.created_at).toLocaleDateString('vi-VN')}
                </span>
              </Link>
            ))}
          </div>
        </section>
      )}

      {/* Interactive PDF Document Preview Modal */}
      <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu bài viết" />
    </div>
  );
};

export default NewsDetailPage;
