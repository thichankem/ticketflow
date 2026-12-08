import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { useAuth } from '../../context/AuthContext';
import { Icon } from '../ui/Icon';
import { VectorSpinner } from '../ui/VectorAnimation';
import { ConfirmModal } from '../common/ConfirmModal';
import { EventBlocksSection } from '../events/form/EventBlocksSection';
import { ImageUploader } from '../ImageUploader';
import { SearchInput } from '../common/FormControls';
import { PdfPreviewModal, PostArticleBody } from '../common/RichBlocksRenderer';
import { formatDateTime, NEWS_CATEGORIES, getNewsCategoryMeta, SUPABASE_DEFAULT_NEWS_COVER } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { useContentBlocks, resolvePostContent } from '../../utils/blocks';

export const OrganizerPostsTab = ({ selectedEventId = null, notify = () => {} }) => {
  const { user } = useAuth();
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Detail view state for Organizer (dedicated in-app view without guest navigation)
  const [viewingPost, setViewingPost] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);

  // Modal create/edit state
  const [showModal, setShowModal] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    category: 'ANNOUNCEMENT',
    summary: '',
    content: '',
    cover_image: '',
    is_pinned: false,
    blocks: [],
  });
  const [submitting, setSubmitting] = useState(false);
  const [formError, setFormError] = useState(null);

  // Delete modal state
  const [postToDelete, setPostToDelete] = useState(null);

  // Fetch organizer posts
  const loadPosts = async () => {
    try {
      setLoading(true);
      const res = await api.news.getMyPosts({
        category: categoryFilter !== 'ALL' ? categoryFilter : undefined,
        search: search.trim() || undefined,
        event_id: selectedEventId || undefined,
      });
      setPosts(res.posts || []);
    } catch (err) {
      console.warn('Error loading organizer posts:', err.message);
      notify(`Không thể tải danh sách bài viết: ${err.message}`, 'error');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadPosts();
  }, [categoryFilter, selectedEventId]);

  const {
    addBlock,
    removeBlock,
    moveBlock,
    updateBlock,
    addScheduleItem,
    updateScheduleItem,
    removeScheduleItem,
  } = useContentBlocks(setFormData);

  const handleOpenCreate = () => {
    setEditingPost(null);
    setFormData({
      title: '',
      category: 'ANNOUNCEMENT',
      summary: '',
      content: '',
      cover_image: '',
      is_pinned: false,
      blocks: [],
    });
    setFormError(null);
    setShowModal(true);
  };

  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setFormData({
      title: post.title || '',
      category: post.category || 'ANNOUNCEMENT',
      summary: post.summary || '',
      content: post.content || '',
      cover_image: post.cover_image || '',
      is_pinned: Boolean(post.is_pinned),
      blocks: Array.isArray(post.blocks) ? post.blocks : [],
    });
    setFormError(null);
    setViewingPost(null);
    setShowModal(true);
  };

  const handleSavePost = async (e) => {
    e.preventDefault();
    if (!formData.title.trim()) {
      setFormError('Vui lòng nhập tiêu đề bài viết.');
      return;
    }

    const finalContent = resolvePostContent(formData.content, formData.blocks, formData.title);

    if (!finalContent) {
      setFormError('Vui lòng nhập nội dung chi tiết hoặc thêm ít nhất một đoạn nội dung (văn bản, lịch trình, ảnh, PDF).');
      return;
    }

    try {
      setSubmitting(true);
      setFormError(null);
      const postPayload = {
        ...formData,
        content: finalContent,
      };
      if (editingPost) {
        await api.news.update(editingPost.id, postPayload);
        notify(`Bài viết "${formData.title}" đã được cập nhật thành công!`);
        if (viewingPost && viewingPost.id === editingPost.id) {
          setViewingPost((prev) => ({ ...prev, ...postPayload }));
        }
      } else {
        await api.news.create(postPayload);
        notify(`Bài viết "${formData.title}" đã được đăng tải thành công!`);
      }
      setShowModal(false);
      loadPosts();
    } catch (err) {
      setFormError(err.message || 'Lỗi khi lưu bài viết.');
    } finally {
      setSubmitting(false);
    }
  };

  const handleDeleteConfirm = async () => {
    if (!postToDelete) return;
    try {
      await api.news.delete(postToDelete.id);
      notify(`Đã xóa bài viết "${postToDelete.title}".`, 'success');
      if (viewingPost && viewingPost.id === postToDelete.id) {
        setViewingPost(null);
      }
      setPostToDelete(null);
      loadPosts();
    } catch (err) {
      notify(`Không thể xóa bài viết: ${err.message}`, 'error');
    }
  };

  const formatDateStr = (iso) => formatDateTime(iso) || iso || '';

  const getCategoryMeta = getNewsCategoryMeta;

  const filteredPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          (categoryFilter === 'ALL' || p.category === categoryFilter) &&
          matchesSearchTokens(search, [p.title, p.summary, p.content])
      ),
    [posts, search, categoryFilter]
  );

  // View: Organizer Dedicated Post Detail View (Thiết kế đồng nhất 100% với giao diện khách NewsDetailPage)
  if (viewingPost) {
    const catMeta = getCategoryMeta(viewingPost.category);
    return (
      <div className="organizer-post-detail-view stack space-y-6">
        {/* Top Navigation & Action Toolbar */}
        <div className="card p-md flex items-center justify-between flex-wrap gap-md shadow-sm">
          <button
            type="button"
            className="btn btn-secondary btn-sm inline-flex items-center gap-xs font-semibold"
            onClick={() => setViewingPost(null)}
          >
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại danh sách tin tức</span>
          </button>

          <div className="flex items-center gap-sm flex-wrap">
            <a
              href={`/news/${viewingPost.id}`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-outline btn-sm inline-flex items-center gap-1.5 font-semibold"
              title="Xem trang công khai của bài viết trên sàn (giao diện khách tham dự)"
            >
              <Icon name="external-link" size="xs" ariaHidden />
              <span>Xem trang công khai</span>
            </a>
            <button
              type="button"
              className="btn btn-primary btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={() => {
                const target = viewingPost;
                setViewingPost(null);
                handleOpenEdit(target);
              }}
              title="Chỉnh sửa bài viết này"
            >
              <Icon name="edit" size="xs" ariaHidden />
              <span>Chỉnh Sửa Bài Viết</span>
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={() => {
                setPostToDelete(viewingPost);
              }}
              title="Xóa bài viết này"
            >
              <Icon name="trash" size="xs" ariaHidden />
              <span>Xóa Bài</span>
            </button>
          </div>
        </div>

        {/* Main Editorial Article Container - MATCHES NewsDetailPage 100% */}
        <article className="news-detail-article mx-auto w-full max-w-4xl">
          {/* Article Header Meta Chips */}
          <header className="news-detail-header mb-8">
            <div className="flex items-center gap-2.5 flex-wrap mb-4">
              <span className={`badge ${catMeta.tone || 'badge-primary'} text-xs font-semibold`}>
                {catMeta.label}
              </span>
              <span className="text-xs text-muted font-medium">
                {formatDateStr(viewingPost.created_at)}
              </span>
              <span className="text-muted opacity-40">•</span>
              <span className="text-xs text-muted flex items-center gap-1">
                <Icon name="eye" size={13} ariaHidden />
                <span>{viewingPost.views_count || 0} lượt đọc</span>
              </span>
              {viewingPost.event_title && (
                <>
                  <span className="text-muted opacity-40">•</span>
                  <span className="text-xs text-emerald-600 dark:text-emerald-400 font-medium flex items-center gap-1">
                    <Icon name="calendar" size={13} ariaHidden />
                    <span>Sự kiện: {viewingPost.event_title}</span>
                  </span>
                </>
              )}
            </div>

            {/* Article Main Headline */}
            <h1 className="news-detail-title text-2xl sm:text-3xl md:text-4xl font-extrabold tracking-tight text-slate-900 dark:text-white leading-tight mb-6">
              {viewingPost.title}
            </h1>

            {/* Author Strip */}
            <div className="news-detail-author-bar">
              <div className="news-detail-author-left">
                <div className="news-author-avatar large">
                  <Icon name="user" size="sm" ariaHidden />
                </div>
                <div>
                  <div className="news-detail-author-name">
                    <span>{viewingPost.author_name || user?.name || user?.email || 'Ban Tổ Chức'}</span>
                    <span className="news-detail-author-badge">
                      Chính thức
                    </span>
                  </div>
                  <div className="news-detail-author-sub">
                    Đăng bởi Ban Tổ Chức • Cổng thông tin TicketFlow
                  </div>
                </div>
              </div>
            </div>
          </header>

          <PostArticleBody
            post={viewingPost}
            defaultMediaAlt="Ảnh minh họa"
            onPreviewPdf={setPreviewDoc}
          />

          {/* Organizer Meta Footer */}
          <footer className="news-detail-footer mt-8 pt-5 border-t flex items-center justify-between flex-wrap gap-md text-xs text-muted">
            <div className="flex items-center gap-4 flex-wrap">
              <span>Được tạo lúc: <strong>{formatDateStr(viewingPost.created_at)}</strong></span>
              {viewingPost.updated_at && (
                <span>• Cập nhật lần cuối: <strong>{formatDateStr(viewingPost.updated_at)}</strong></span>
              )}
            </div>
            <div className="flex items-center gap-2">
              <button
                type="button"
                className="btn btn-secondary btn-xs font-semibold"
                onClick={() => setViewingPost(null)}
              >
                Quay lại danh sách
              </button>
              <button
                type="button"
                className="btn btn-primary btn-xs font-semibold"
                onClick={() => {
                  const target = viewingPost;
                  setViewingPost(null);
                  handleOpenEdit(target);
                }}
              >
                Chỉnh sửa bài viết
              </button>
            </div>
          </footer>
        </article>

        <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu bài viết" />
      </div>
    );
  }

  // View: Create or Edit Post (Full width modular form layout matching EventForm)
  if (showModal) {
    return (
      <div className="organizer-post-editor-view stack">
        {/* Header Bar */}
        <div className="flex justify-between items-center flex-wrap gap-sm mb-md">
          <button
            type="button"
            className="btn btn-secondary btn-sm inline-flex items-center gap-xs"
            onClick={() => setShowModal(false)}
          >
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại danh sách tin tức</span>
          </button>
        </div>

        <div className="mb-lg pb-xs border-b">
          <h1 className="text-2xl font-bold m-0 flex items-center gap-2 text-foreground">
            <Icon name="newspaper" size="md" className="text-primary" ariaHidden />
            <span>{editingPost ? 'Chỉnh Sửa Tin Tức' : 'Đăng Tin Tức Mới'}</span>
          </h1>
        </div>

        {formError && (
          <div className="alert alert-danger mb-md">
            <span>{formError}</span>
          </div>
        )}

        <form onSubmit={handleSavePost} className="space-y-lg">
          {/* Card 1: Basic Information */}
          <div className="card p-lg mb-lg">
            <h2 className="card-title text-lg font-bold mb-md">
              1. Thông tin cơ bản bài viết
            </h2>
            <div className="grid grid-2 gap-md">
              <div className="form-group">
                <label htmlFor="post-title-input" className="form-label font-semibold required">
                  Tiêu đề tin tức
                </label>
                <input
                  id="post-title-input"
                  type="text"
                  className="input"
                  required
                  placeholder="Nhập tiêu đề tin tức..."
                  value={formData.title}
                  onChange={(e) => setFormData({ ...formData, title: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label htmlFor="post-category-select" className="form-label font-semibold required">
                  Chuyên mục bài viết
                </label>
                <select
                  id="post-category-select"
                  className="select"
                  value={formData.category}
                  onChange={(e) => setFormData({ ...formData, category: e.target.value })}
                >
                  {NEWS_CATEGORIES.filter((c) => c.id !== 'ALL').map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.label}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group col-span-2">
                <label htmlFor="post-summary-input" className="form-label font-semibold">
                  Tóm tắt bài viết
                </label>
                <input
                  id="post-summary-input"
                  type="text"
                  className="input"
                  placeholder="Nhập 1-2 câu tóm tắt bài viết..."
                  value={formData.summary}
                  onChange={(e) => setFormData({ ...formData, summary: e.target.value })}
                />
              </div>

              <div className="form-group col-span-2">
                <label htmlFor="post-content-textarea" className="form-label font-semibold">
                  Nội dung mở đầu / Giới thiệu tổng quan
                </label>
                <textarea
                  id="post-content-textarea"
                  className="input"
                  rows={4}
                  placeholder="Nhập nội dung mở đầu bài viết..."
                  value={formData.content}
                  onChange={(e) => setFormData({ ...formData, content: e.target.value })}
                />
              </div>
            </div>
          </div>

          {/* Card 2: Dynamic Content Blocks (directly rendered without redundant outer card border) */}
          <EventBlocksSection
            blocks={formData.blocks}
            onAddBlock={addBlock}
            onRemoveBlock={removeBlock}
            onMoveBlock={moveBlock}
            onUpdateBlock={updateBlock}
            onAddScheduleItem={addScheduleItem}
            onUpdateScheduleItem={updateScheduleItem}
            onRemoveScheduleItem={removeScheduleItem}
            saving={submitting}
            title="2. Nội dung & Lịch trình chi tiết"
          />

          {/* Card 3: Cover Image */}
          <div className="card p-lg mb-lg">
            <h2 className="card-title text-lg font-bold mb-md">
              3. Hình ảnh bìa bài viết
            </h2>
            <div className="max-w-xl">
              <ImageUploader
                id="post-cover-uploader"
                value={formData.cover_image}
                aspect="banner"
                mediaType="banner"
                onChange={(url) => setFormData((prev) => ({ ...prev, cover_image: url }))}
              />
            </div>
          </div>

          {/* Form Actions */}
          <div className="flex justify-end gap-sm mt-xl pt-md border-t">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
              disabled={submitting}
            >
              Hủy bỏ
            </button>
            <button
              type="submit"
              className="btn btn-primary min-w-[150px] flex items-center justify-center gap-2 font-semibold"
              disabled={submitting}
            >
              {submitting ? (
                <>
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  <span>Đang lưu...</span>
                </>
              ) : (
                <span>{editingPost ? 'Lưu Thay Đổi' : 'Đăng Tin Tức Mới'}</span>
              )}
            </button>
          </div>
        </form>
      </div>
    );
  }

  // View: Main Posts Management (Unified Card Design consistent with Organizer Attendees & Events)
  return (
    <div className="organizer-posts-tab stack">
      <section className="card p-0 overflow-hidden shadow-sm border border-border">
        {/* Card Header */}
        <div className="p-md border-b flex justify-between items-center flex-wrap gap-sm bg-card">
          <div className="flex items-center gap-2">
            <h2 className="panel-title m-0 font-bold text-lg text-foreground flex items-center gap-2">
              <Icon name="newspaper" size="md" className="text-primary" ariaHidden />
              <span>{selectedEventId ? 'Tin Tức Sự Kiện' : 'Quản Lý Tin Tức Ban Tổ Chức'}</span>
            </h2>
            <span className="badge badge-primary text-xs font-semibold">
              {filteredPosts.length} bài viết
            </span>
          </div>

          <button
            type="button"
            className="btn btn-primary btn-sm flex items-center gap-1.5 font-semibold"
            onClick={handleOpenCreate}
          >
            <Icon name="plus" size="xs" ariaHidden />
            <span>Thêm Tin Mới</span>
          </button>
        </div>

        {/* Filter & Search Bar */}
        <div className="p-md border-b flex items-center justify-between flex-wrap gap-sm bg-card" style={{ borderTop: 'none', paddingTop: '0.75rem', paddingBottom: '0.75rem' }}>
          <div className="flex items-center gap-sm flex-wrap flex-1">
            {/* Search Input */}
            <SearchInput
              id="post-search-input"
              value={search}
              onChange={setSearch}
              placeholder="Tìm kiếm tin tức..."
              wrapperClassName="search-box-wrap"
              inputClassName="input input-sm"
              clearClassName="search-clear"
              iconClassName="search-icon"
              ariaLabel="Tìm kiếm tin tức"
            />

            {/* Category Filter */}
            <label htmlFor="catFilterSelect" className="sr-only">Lọc theo chuyên mục</label>
            <select
              id="catFilterSelect"
              className="select select-sm text-xs"
              style={{ width: 'auto', minWidth: '180px' }}
              value={categoryFilter}
              onChange={(e) => setCategoryFilter(e.target.value)}
            >
              {NEWS_CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>
                  {c.id === 'ALL' ? 'Tất cả chuyên mục' : c.label}
                </option>
              ))}
            </select>
          </div>
        </div>

        {/* Content Body: Loading / Empty / Table / Grid */}
        {loading ? (
          <div className="p-xl text-center flex flex-col items-center justify-center">
            <VectorSpinner size={36} />
            <p className="text-muted mt-3 text-xs">Đang tải danh sách bài viết...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="empty-state p-xl text-center">
            <div className="empty-icon-wrap mb-2 text-primary">
              <Icon name="newspaper" size="xl" ariaHidden />
            </div>
            <h3 className="font-bold text-base mb-1">
              {search ? 'Không tìm thấy tin tức nào' : 'Bạn chưa có tin tức nào'}
            </h3>
            <p className="text-muted text-xs max-w-md mx-auto mb-4">
              {search
                ? `Không có bài viết nào phù hợp với từ khóa "${search}". Vui lòng thử lại.`
                : 'Hãy đăng tải thông báo hoặc bài viết đầu tiên để cập nhật thông tin chính thức tới khách tham dự!'}
            </p>
            <button
              type="button"
              className="btn btn-primary btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={handleOpenCreate}
            >
              <Icon name="plus" size="xs" ariaHidden />
              <span>Đăng Tin Tức Đầu Tiên</span>
            </button>
          </div>
        ) : (
          /* GRID / CARDS VIEW */
          <div className="grid-cards p-md">
            {filteredPosts.map((post) => {
              const catMeta = getCategoryMeta(post.category);
              return (
                <article
                  key={post.id}
                  className="event-card"
                  style={{ display: 'flex', flexDirection: 'column' }}
                >
                  {/* Card Cover Banner */}
                  <div
                    className="event-cover"
                    style={{ position: 'relative', height: '170px', overflow: 'hidden' }}
                  >
                    <div
                      role="button"
                      tabIndex={0}
                      onClick={() => setViewingPost(post)}
                      onKeyDown={(e) => { if (e.key === 'Enter') setViewingPost(post); }}
                      style={{ display: 'block', width: '100%', height: '100%', cursor: 'pointer' }}
                      title="Xem chi tiết bài viết (chế độ Ban Tổ Chức)"
                    >
                      <img
                        src={post.cover_image || SUPABASE_DEFAULT_NEWS_COVER}
                        alt={post.title}
                        style={{ width: '100%', height: '100%', objectFit: 'cover' }}
                        onError={(e) => {
                          e.currentTarget.onerror = null;
                          e.currentTarget.src = SUPABASE_DEFAULT_NEWS_COVER;
                        }}
                      />
                    </div>
                  </div>

                  {/* Card Body */}
                  <div
                    className="event-content"
                    style={{
                      flex: 1,
                      display: 'flex',
                      flexDirection: 'column',
                      justifyContent: 'space-between',
                      padding: '1rem',
                    }}
                  >
                    <div>
                      <h3
                        style={{
                          fontSize: '0.975rem',
                          fontWeight: 700,
                          lineHeight: 1.4,
                          marginBottom: '0.5rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        <button
                          type="button"
                          onClick={() => setViewingPost(post)}
                          style={{
                            background: 'none',
                            border: 'none',
                            padding: 0,
                            font: 'inherit',
                            textAlign: 'left',
                            cursor: 'pointer',
                            color: 'var(--text-main, #0f172a)',
                            fontWeight: 700,
                          }}
                          onMouseEnter={(e) => { e.currentTarget.style.color = 'var(--primary, #0f766e)'; }}
                          onMouseLeave={(e) => { e.currentTarget.style.color = 'var(--text-main, #0f172a)'; }}
                          title="Xem chi tiết bài viết (chế độ Ban Tổ Chức)"
                        >
                          {post.title}
                        </button>
                      </h3>
                      <p
                        className="muted"
                        style={{
                          fontSize: '0.825rem',
                          lineHeight: 1.5,
                          marginBottom: '0.75rem',
                          display: '-webkit-box',
                          WebkitLineClamp: 2,
                          WebkitBoxOrient: 'vertical',
                          overflow: 'hidden',
                        }}
                      >
                        {post.summary || post.content}
                      </p>
                    </div>

                    <div>
                      <div
                        style={{
                          display: 'flex',
                          justifyContent: 'space-between',
                          alignItems: 'center',
                          fontSize: '0.8rem',
                          color: 'var(--text-muted, #64748b)',
                          paddingTop: '0.5rem',
                          borderTop: '1px solid var(--border-default, #e2e8f0)',
                          marginBottom: '0.75rem',
                        }}
                      >
                        <span className="inline-flex items-center gap-1 font-medium">
                          <Icon name="clock" size="xs" ariaHidden />
                          <span>{formatDateStr(post.created_at)}</span>
                        </span>
                        <span className="badge badge-subtle font-mono text-xs inline-flex items-center gap-1">
                          <Icon name="eye" size="xs" ariaHidden />
                          <span>{post.views_count || 0}</span>
                        </span>
                      </div>

                      {/* Card Actions */}
                      <div className="flex items-center gap-xs">
                        <button
                          type="button"
                          className="btn btn-xs btn-outline inline-flex items-center justify-center gap-1 flex-1 font-semibold"
                          onClick={() => setViewingPost(post)}
                          title="Xem chi tiết bài viết (chế độ Ban Tổ Chức)"
                        >
                          <Icon name="eye" size="xs" ariaHidden />
                          <span>Xem</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-xs btn-secondary inline-flex items-center justify-center gap-1 flex-1"
                          onClick={() => handleOpenEdit(post)}
                          title="Chỉnh sửa bài viết"
                        >
                          <Icon name="edit" size="xs" ariaHidden />
                          <span>Sửa</span>
                        </button>
                        <button
                          type="button"
                          className="btn btn-xs btn-outline inline-flex items-center justify-center text-red-600 hover:bg-red-50 border-red-200"
                          onClick={() => setPostToDelete(post)}
                          title="Xóa bài viết"
                        >
                          <Icon name="trash" size="xs" ariaHidden />
                        </button>
                      </div>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

      {/* DELETE CONFIRMATION MODAL */}
      {postToDelete && (
        <ConfirmModal
          isOpen={Boolean(postToDelete)}
          onClose={() => setPostToDelete(null)}
          onConfirm={handleDeleteConfirm}
          title={`Xác nhận xóa bài viết: "${postToDelete.title}"`}
          message="Bạn có chắc chắn muốn xóa tin tức này không? Thao tác này sẽ gỡ bài viết khỏi hệ thống và không thể hoàn tác."
          isDanger={true}
          confirmText="Xác nhận xóa bài"
        />
      )}
    </div>
  );
};
