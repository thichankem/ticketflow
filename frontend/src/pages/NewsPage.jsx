import React, { useState, useEffect } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import { api } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useLanguage } from '../context/LanguageContext';
import { useToast } from '../context/ToastContext';
import { NEWS_CATEGORIES, getNewsCategoryMeta, formatDate, newsCoverImage, SUPABASE_DEFAULT_NEWS_COVER } from '../utils/display';
import { useContentBlocks, resolvePostContent } from '../utils/blocks';
import { Icon } from '../components/ui/Icon';
import { ConfirmModal } from '../components/common/ConfirmModal';
import { EventBlocksSection } from '../components/events/form/EventBlocksSection';

export const NewsPage = () => {
  const navigate = useNavigate();
  const { user, isAuthenticated } = useAuth();
  const { t } = useLanguage();
  const toast = useToast();

  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeCategory, setActiveCategory] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');

  // Create / Edit Modal State
  const [showEditorModal, setShowEditorModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postForm, setPostForm] = useState({
    title: '',
    category: 'ANNOUNCEMENT',
    summary: '',
    content: '',
    cover_image: '',
    event_id: '',
    is_pinned: false,
    blocks: [],
  });
  const [formSubmitting, setFormSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Available events for tagging
  const [myEvents, setMyEvents] = useState([]);

  // Delete modal state
  const [postToDelete, setPostToDelete] = useState(null);

  const canPost = isAuthenticated && (user?.role === 'ORGANIZER' || user?.role === 'ADMIN');

  // Fetch posts
  const fetchPosts = async () => {
    try {
      setLoading(true);
      setError(null);
      const res = await api.news.list({
        category: activeCategory !== 'ALL' ? activeCategory : undefined,
        search: searchQuery.trim() || undefined,
        limit: 200,
      });
      setPosts(res.posts || []);
    } catch (err) {
      setError(err.message || 'Không thể tải bảng tin tức');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchPosts();
  }, [activeCategory]);

  // Load events for selection in post editor
  useEffect(() => {
    if (canPost) {
      api.events.list()
        .then((res) => setMyEvents(res.events || []))
        .catch(() => {});
    }
  }, [canPost]);

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    fetchPosts();
  };

  const {
    addBlock,
    removeBlock,
    moveBlock,
    updateBlock,
    addScheduleItem,
    updateScheduleItem,
    removeScheduleItem,
  } = useContentBlocks(setPostForm);

  const handleOpenCreateModal = () => {
    setEditingPost(null);
    setPostForm({
      title: '',
      category: 'ANNOUNCEMENT',
      summary: '',
      content: '',
      cover_image: '',
      event_id: '',
      is_pinned: false,
      blocks: [],
    });
    setFormError(null);
    setShowEditorModal(true);
  };

  const handleOpenEditModal = (post, e) => {
    if (e) e.stopPropagation();
    setEditingPost(post);
    setPostForm({
      title: post.title || '',
      category: post.category || 'ANNOUNCEMENT',
      summary: post.summary || '',
      content: post.content || '',
      cover_image: post.cover_image || '',
      event_id: post.event_id || '',
      is_pinned: Boolean(post.is_pinned),
      blocks: Array.isArray(post.blocks) ? post.blocks : [],
    });
    setFormError(null);
    setShowEditorModal(true);
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!postForm.title.trim()) {
      setFormError('Vui lòng nhập tiêu đề bài viết');
      return;
    }

    const finalContent = resolvePostContent(postForm.content, postForm.blocks, postForm.title);

    if (!finalContent) {
      setFormError('Vui lòng nhập nội dung chi tiết hoặc thêm ít nhất một đoạn nội dung (văn bản, lịch trình, ảnh, PDF)');
      return;
    }

    try {
      setFormSubmitting(true);
      setFormError(null);
      const postPayload = {
        ...postForm,
        content: finalContent,
      };
      if (editingPost) {
        await api.news.update(editingPost.id, postPayload);
        toast.success('Đã cập nhật bài viết thành công!', 'Tin tức');
      } else {
        await api.news.create(postPayload);
        toast.success('Đã đăng bài viết mới thành công!', 'Tin tức');
      }
      setShowEditorModal(false);
      fetchPosts();
    } catch (err) {
      setFormError(err.message || 'Lỗi khi lưu bài viết');
      toast.error(err.message || 'Lỗi khi lưu bài viết', 'Tin tức');
    } finally {
      setFormSubmitting(false);
    }
  };

  const handleDeletePostConfirm = async () => {
    if (!postToDelete) return;
    try {
      await api.news.delete(postToDelete.id);
      toast.success('Đã xóa bài viết thành công!', 'Tin tức');
      setPostToDelete(null);
      fetchPosts();
    } catch (err) {
      toast.error(`Không thể xóa bài viết: ${err.message}`, 'Tin tức');
    }
  };

  return (
    <div className="home-container pt-lg pb-4xl">
      {/* Breadcrumb Navigation - Unified across Ticketflow */}
      <nav className="breadcrumb-nav">
        <Link to="/" className="text-muted no-underline">{t('nav.explore', 'Trang chủ')}</Link>
        <span>/</span>
        <span className="text-ink font-semibold">{t('nav.news', 'Tin Tức')}</span>
      </nav>

      {/* Hero Search Bar - Unified with HomePage & EventsPage */}
      <form onSubmit={handleSearchSubmit} className="hero-search-wrapper mb-175" role="search" aria-label="Tìm kiếm tin tức">
        <div className="hero-search-field">
          <Icon name="search" size="md" className="search-icon" ariaHidden />
          <label htmlFor="news-search-input" className="sr-only">Tìm kiếm tin tức</label>
          <input
            id="news-search-input"
            type="search"
            className="hero-search-input"
            placeholder={t('news.search_placeholder', 'Tìm kiếm bài viết theo tiêu đề, ban tổ chức, sự kiện...')}
            aria-label={t('news.search_placeholder', 'Tìm kiếm bài viết theo tiêu đề, ban tổ chức, sự kiện...')}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
          {searchQuery && (
            <button
              type="button"
              className="btn-clear-search flex items-center justify-center"
              onClick={() => {
                setSearchQuery('');
                setTimeout(fetchPosts, 0);
              }}
              title="Xóa tìm kiếm"
              aria-label="Xóa nội dung tìm kiếm"
            >
              <Icon name="x" size="xs" ariaHidden />
            </button>
          )}
        </div>
      </form>

      {/* News Category Filter Pills */}
      <div className="news-category-bar mb-xl" role="tablist" aria-label="Lọc chuyên mục tin tức">
        {NEWS_CATEGORIES.map((cat) => {
          const isActive = activeCategory === cat.id;
          return (
            <button
              key={cat.id}
              type="button"
              role="tab"
              aria-selected={isActive}
              className={`category-pill ${isActive ? 'active' : ''}`}
              onClick={() => setActiveCategory(cat.id)}
            >
              {cat.icon && <Icon name={cat.icon} size="xs" className="category-pill-icon" ariaHidden />}
              <span>{cat.label}</span>
            </button>
          );
        })}
      </div>

      {/* Catalog Header Section - Unified with EventsPage */}
      <div className="section-header-row section-header-flex mb-xl">
        <div>
          <h1 className="section-title catalog-title">
            Tin tức &amp; Thông báo
          </h1>
          <p className="results-count results-count-text">
            {searchQuery
              ? `Tìm thấy ${posts.length} bài viết cho "${searchQuery}"`
              : `${posts.length} bài viết`}
          </p>
        </div>

        {canPost && (
          <button
            type="button"
            className="btn btn-primary btn-sm flex items-center gap-1.5 font-semibold"
            onClick={handleOpenCreateModal}
          >
            <Icon name="plus" size="xs" ariaHidden />
            <span>Đăng bài viết mới</span>
          </button>
        )}
      </div>

      {/* Main Content Area */}
      {loading ? (
        <div className="tf-skeleton-news-grid" aria-busy="true" aria-label="Đang tải bảng tin">
          {[1, 2, 3, 4].map((idx) => (
            <div key={idx} className="tf-skeleton-news-card">
              <div className="tf-skeleton tf-skeleton-news-thumb" />
              <div className="tf-skeleton-body">
                <div className="tf-skeleton tf-skeleton-line-sm" />
                <div className="tf-skeleton tf-skeleton-line-lg" />
                <div className="tf-skeleton tf-skeleton-line-md" />
              </div>
            </div>
          ))}
        </div>
      ) : error ? (
        <div className="alert alert-error mb-lg">
          {error}. <button type="button" onClick={fetchPosts} className="underline font-bold ml-2">Thử lại</button>
        </div>
      ) : posts.length === 0 ? (
        <div className="card empty-state text-center p-12 my-8">
          <div className="empty-state-icon mx-auto mb-3 text-muted">
            <Icon name="newspaper" size="xl" ariaHidden />
          </div>
          <h2 className="text-xl font-bold mb-2">Chưa có bài viết nào</h2>
          <p className="text-sm muted max-w-md mx-auto mb-4">
            {searchQuery
              ? `Không tìm thấy kết quả phù hợp với từ khóa "${searchQuery}". Vui lòng thử tìm kiếm với từ khóa khác.`
              : 'Hiện chưa có bài viết nào. Hãy quay lại sau để cập nhật thông báo mới nhất từ Ban tổ chức!'}
          </p>
          {searchQuery && (
            <button
              type="button"
              className="btn btn-secondary btn-sm"
              onClick={() => {
                setSearchQuery('');
                setTimeout(fetchPosts, 0);
              }}
            >
              Xem tất cả bài viết
            </button>
          )}
        </div>
      ) : (
        <div className="news-feed-grid">
          {posts.map((post) => {
            const catMeta = getNewsCategoryMeta(post.category);
            return (
              <Link
                key={post.id}
                to={`/news/${post.id}`}
                className="news-feed-item no-underline"
              >
                {/* Left: Thumbnail poster */}
                <div className="news-thumbnail-box">
                  <img
                    src={newsCoverImage(post)}
                    alt={post.title}
                    className="news-thumbnail-img"
                    loading="lazy"
                    onError={(e) => {
                      e.currentTarget.onerror = null;
                      e.currentTarget.src = SUPABASE_DEFAULT_NEWS_COVER;
                    }}
                  />
                </div>

                {/* Right: Article Metadata, Title & Summary */}
                <div className="news-item-content">
                  <div className="news-item-meta-row">
                    {post.category && (
                      <span className={`badge ${catMeta.tone || 'badge-secondary'}`}>
                        {catMeta.label || post.category}
                      </span>
                    )}
                    {(post.published_at || post.created_at) && (
                      <span className="news-item-date">
                        <Icon name="calendar" size="xs" ariaHidden />
                        <span>{formatDate(post.published_at || post.created_at)}</span>
                      </span>
                    )}
                  </div>
                  <h2 className="news-item-title">{post.title}</h2>
                  {post.summary && (
                    <p className="news-item-excerpt">{post.summary}</p>
                  )}
                </div>
              </Link>
            );
          })}
        </div>
      )}

      {/* CREATE / EDIT POST MODAL */}
      {showEditorModal && (
        <div className="news-editor-backdrop" onClick={() => setShowEditorModal(false)}>
          <div
            className="news-editor-modal card"
            onClick={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-labelledby="editor-modal-title"
          >
            <div className="modal-header flex items-center justify-between pb-3 border-b">
              <h2 id="editor-modal-title" className="text-lg font-bold">
                {editingPost ? 'Chỉnh Sửa Bài Viết' : 'Đăng Bài Viết Tin Tức Mới'}
              </h2>
              <button
                type="button"
                className="btn-modal-close"
                onClick={() => setShowEditorModal(false)}
                aria-label="Đóng hộp thoại"
              >
                <Icon name="close" size="sm" ariaHidden />
              </button>
            </div>

            {formError && (
              <div className="alert alert-error mt-3">{formError}</div>
            )}

            <form onSubmit={handleSavePost} className="news-editor-form mt-4">
              <div className="form-group mb-3">
                <label htmlFor="postTitle" className="label font-bold text-sm">
                  Tiêu đề bài viết *
                </label>
                <input
                  id="postTitle"
                  type="text"
                  className="input"
                  required
                  placeholder="Ví dụ: Cập nhật lịch trình và sơ đồ khán phòng chính thức..."
                  value={postForm.title}
                  onChange={(e) => setPostForm({ ...postForm, title: e.target.value })}
                />
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-3 mb-3">
                <div className="form-group">
                  <label htmlFor="postCategory" className="label font-bold text-sm">
                    Chuyên mục bài viết *
                  </label>
                  <select
                    id="postCategory"
                    className="select"
                    value={postForm.category}
                    onChange={(e) => setPostForm({ ...postForm, category: e.target.value })}
                  >
                    {NEWS_CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.label}
                      </option>
                    ))}
                  </select>
                </div>

                <div className="form-group">
                  <label htmlFor="postEvent" className="label font-bold text-sm">
                    Gắn với sự kiện (tùy chọn)
                  </label>
                  <select
                    id="postEvent"
                    className="select"
                    value={postForm.event_id}
                    onChange={(e) => setPostForm({ ...postForm, event_id: e.target.value })}
                  >
                    <option value="">-- Không gắn sự kiện cụ thể --</option>
                    {myEvents.map((ev) => (
                      <option key={ev.id} value={ev.id}>
                        {ev.title}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div className="form-group mb-3">
                <label htmlFor="postCover" className="label font-bold text-sm">
                  URL Ảnh bìa minh họa (tùy chọn)
                </label>
                <input
                  id="postCover"
                  type="url"
                  className="input"
                  placeholder="https://example.com/cover.jpg"
                  value={postForm.cover_image}
                  onChange={(e) => setPostForm({ ...postForm, cover_image: e.target.value })}
                />
              </div>

              <div className="form-group mb-3">
                <label htmlFor="postSummary" className="label font-bold text-sm">
                  Đoạn tóm tắt ngắn (khoảng 1-2 câu)
                </label>
                <input
                  id="postSummary"
                  type="text"
                  className="input"
                  placeholder="Mô tả súc tích nội dung bài viết để hiển thị trên danh sách..."
                  value={postForm.summary}
                  onChange={(e) => setPostForm({ ...postForm, summary: e.target.value })}
                />
              </div>

              <div className="form-group mb-3">
                <label htmlFor="postContent" className="label font-bold text-sm">
                  Nội dung chi tiết bài viết
                </label>
                <textarea
                  id="postContent"
                  className="input"
                  rows={4}
                  placeholder="Nhập nội dung mở đầu hoặc mô tả tổng quan (có thể tùy biến thêm các đoạn bên dưới)..."
                  value={postForm.content}
                  onChange={(e) => setPostForm({ ...postForm, content: e.target.value })}
                />
              </div>

              {/* DYNAMIC CONTENT BLOCKS: VĂN BẢN, LỊCH TRÌNH, ẢNH & PDF (Y HỆT TẠO SỰ KIỆN) */}
              <div className="mb-4">
                <EventBlocksSection
                  blocks={postForm.blocks}
                  onAddBlock={addBlock}
                  onRemoveBlock={removeBlock}
                  onMoveBlock={moveBlock}
                  onUpdateBlock={updateBlock}
                  onAddScheduleItem={addScheduleItem}
                  onUpdateScheduleItem={updateScheduleItem}
                  onRemoveScheduleItem={removeScheduleItem}
                  saving={formSubmitting}
                  title="Các cụm nội dung bài viết (Văn bản, Lịch trình, Ảnh, PDF)"
                  description="Tùy ý thêm các cụm: Đoạn văn bản, Đoạn lịch trình (mốc thời gian), Đoạn ảnh minh họa, và Tệp PDF đính kèm. Giao diện trực quan và đồng nhất với quản trị sự kiện."
                />
              </div>

              <div className="modal-actions flex items-center justify-end gap-2 pt-3 border-t">
                <button
                  type="button"
                  className="btn btn-secondary"
                  onClick={() => setShowEditorModal(false)}
                  disabled={formSubmitting}
                >
                  Hủy bỏ
                </button>
                <button
                  type="submit"
                  className="btn btn-primary"
                  disabled={formSubmitting}
                >
                  {formSubmitting ? 'Đang lưu...' : editingPost ? 'Lưu Thay Đổi' : 'Đăng Bài Viết'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {/* CONFIRM DELETE MODAL */}
      {postToDelete && (
        <ConfirmModal
          isOpen={!!postToDelete}
          onConfirm={handleDeletePostConfirm}
          onClose={() => setPostToDelete(null)}
          title="Xóa Bài Viết"
          message={`Bạn có chắc chắn muốn xóa bài viết "${postToDelete.title}"? Thao tác này không thể hoàn tác.`}
          confirmText="Đồng ý xóa"
          cancelText="Hủy bỏ"
          isDanger
        />
      )}
    </div>
  );
};

export default NewsPage;
