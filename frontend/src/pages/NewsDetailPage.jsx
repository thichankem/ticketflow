import React, { useState, useEffect } from 'react';
import { useParams, Link, useSearchParams } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { PdfPreviewModal } from '../components/common/RichBlocksRenderer';
import { NewsArticleView } from '../components/news/NewsArticleView';
import { Icon } from '../components/ui/Icon';
import { VectorSpinner } from '../components/ui/VectorAnimation';

export const NewsDetailPage = () => {
  const { id } = useParams();
  const [searchParams] = useSearchParams();
  const { user } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();
  const isPublicGuestView = searchParams.get('public') === '1';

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
            const loadedPost = res.post;
            setPost(loadedPost);

            const loadFallbackRelated = async () => {
              try {
                const relRes = await api.news.list({ limit: 12 });
                if (!isMounted) return;
                const others = (relRes.posts || []).filter((p) => String(p.id) !== String(id));
                const scored = others.sort((a, b) => {
                  const scoreA = (loadedPost.event_id && a.event_id === loadedPost.event_id ? 2 : 0) + (a.category === loadedPost.category ? 1 : 0);
                  const scoreB = (loadedPost.event_id && b.event_id === loadedPost.event_id ? 2 : 0) + (b.category === loadedPost.category ? 1 : 0);
                  return scoreB - scoreA;
                });
                setRelatedPosts(scored.slice(0, 4));
              } catch {}
            };

            try {
              const relRes = await api.news.getRelated(id, { limit: 4 });
              if (!isMounted) return;
              if (Array.isArray(relRes?.posts) && relRes.posts.length > 0) {
                setRelatedPosts(relRes.posts);
              } else {
                await loadFallbackRelated();
              }
            } catch {
              await loadFallbackRelated();
            }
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
      const shareUrl = `${window.location.origin}/news/${id}`;
      navigator.clipboard.writeText(shareUrl);
      toast.success('Đã sao chép liên kết bài viết vào bộ nhớ tạm!', 'Chia sẻ bài viết');
    }
  };

  if (loading) {
    return (
      <div className="home-container pt-xl pb-4xl flex flex-col items-center justify-center min-h-[50vh]">
        <VectorSpinner size={44} />
        <p className="muted mt-4 font-medium">Đang tải...</p>
      </div>
    );
  }

  if (error || !post) {
    return (
      <div className="home-container pt-xl pb-4xl">
        <div className="card empty-state text-center p-12 my-8 max-w-xl mx-auto">
          <div className="empty-state-icon mx-auto mb-3 text-muted">
            <Icon name="newspaper" size="xl" ariaHidden />
          </div>
          <h2 className="text-xl font-bold mb-4">Không tìm thấy bài viết</h2>
          {error && <p className="text-sm muted mb-6">{error}</p>}
          <Link to="/news" className="btn btn-primary inline-flex items-center gap-2">
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại trang Tin Tức</span>
          </Link>
        </div>
      </div>
    );
  }

  const hasCompanionEvent = Boolean(post.event_id && post.event_title);

  return (
    <div className="news-detail-page-container home-container pt-lg pb-4xl">
      {isPublicGuestView && (
        <div className="news-public-guest-banner mb-4">
          <div className="flex items-center gap-2">
            <Icon name="eye" size="xs" ariaHidden />
            <span>Chế độ xem công khai</span>
          </div>
          {user?.role === 'ORGANIZER' && (
            <Link to="/organizer/news" className="font-bold underline">
              Quay lại Quản lý tin tức
            </Link>
          )}
        </div>
      )}

      {/* Breadcrumb & Back Nav */}
      <div className="news-detail-top-bar flex items-center justify-between flex-wrap gap-3 mb-6">
        <nav className="breadcrumb-nav mb-0 min-w-0 max-w-full" aria-label="Đường dẫn">
          <Link to="/" className="text-muted no-underline">{t('nav.explore', 'Trang chủ')}</Link>
          <span>/</span>
          <Link to="/news" className="text-muted no-underline">{t('nav.news', 'Tin Tức')}</Link>
          <span>/</span>
          <span className="text-ink font-semibold truncate max-w-xs sm:max-w-md inline-block align-bottom">
            {post.title}
          </span>
        </nav>

        <div className="flex items-center gap-2">
          {!isPublicGuestView && user && (user.role === 'ORGANIZER' || user.role === 'ADMIN') && (
            <Link
              to={user.role === 'ORGANIZER' ? '/organizer/news' : '/admin'}
              className="btn btn-secondary btn-sm flex items-center gap-1.5"
            >
              <Icon name="studio" size="xs" ariaHidden />
              <span>{user.role === 'ORGANIZER' ? 'Quản lý tin tức' : 'Quản Trị Sàn'}</span>
            </Link>
          )}
          <Link to="/news" className="btn-news-back flex items-center gap-1.5 text-xs font-semibold text-muted">
            <Icon name="arrow-left" size={13} ariaHidden />
            <span>Tất cả tin tức</span>
          </Link>
        </div>
      </div>

      <NewsArticleView
        post={post}
        relatedPosts={relatedPosts}
        onShare={handleShare}
        onPreviewPdf={setPreviewDoc}
        footerSlot={(
          <footer className="news-detail-footer">
            <div className="flex items-center gap-2 flex-wrap">
              <Link to="/news" className="btn btn-secondary btn-sm inline-flex items-center gap-1.5 font-semibold">
                <Icon name="arrow-left" size="xs" ariaHidden />
                <span>Tất cả tin tức</span>
              </Link>
              {hasCompanionEvent && (
                <Link
                  to={`/news?event_id=${post.event_id}`}
                  className="btn btn-secondary btn-sm inline-flex items-center gap-1.5 font-semibold"
                >
                  <Icon name="newspaper" size="xs" ariaHidden />
                  <span>Tin khác về sự kiện này</span>
                </Link>
              )}
            </div>

            <button
              type="button"
              className="btn btn-secondary btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={handleShare}
            >
              <Icon name="share" size="xs" ariaHidden />
              <span>Sao chép liên kết</span>
            </button>
          </footer>
        )}
      />

      <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu bài viết" />
    </div>
  );
};

export default NewsDetailPage;
