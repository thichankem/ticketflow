import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { Icon } from '../ui/Icon';
import { VectorSpinner } from '../ui/VectorAnimation';
import { ConfirmModal } from '../common/ConfirmModal';
import { SearchInput } from '../common/FormControls';
import { HighlightText } from '../common/HighlightText';
import { PdfPreviewModal } from '../common/RichBlocksRenderer';
import { NewsArticleView } from '../news/NewsArticleView';
import { NewsPostForm } from '../news/NewsPostForm';
import {
  formatRelativeTime,
  NEWS_CATEGORIES,
  getNewsCategoryMeta,
  newsCoverImage,
  getNewsFallbackCover,
  estimateReadingTime,
} from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';

export const OrganizerPostsTab = ({ selectedEventId = null, notify = () => {} }) => {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [categoryFilter, setCategoryFilter] = useState('ALL');

  // Detail preview & editor states
  const [viewingPost, setViewingPost] = useState(null);
  const [previewDoc, setPreviewDoc] = useState(null);
  const [showEditor, setShowEditor] = useState(false);
  const [editingPost, setEditingPost] = useState(null);
  const [postToDelete, setPostToDelete] = useState(null);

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

  const handleOpenCreate = () => {
    setEditingPost(null);
    setViewingPost(null);
    setShowEditor(true);
  };

  const handleOpenEdit = (post) => {
    setEditingPost(post);
    setViewingPost(null);
    setShowEditor(true);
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

  const filteredPosts = useMemo(
    () =>
      posts.filter(
        (p) =>
          (categoryFilter === 'ALL' || p.category === categoryFilter) &&
          matchesSearchTokens(search, [p.title, p.summary, p.content, p.event_title])
      ),
    [posts, search, categoryFilter]
  );

  // View 1: Organizer Dedicated Post Detail View (Uses unified 2-column NewsArticleView inside OrganizerLayout)
  if (viewingPost) {
    return (
      <div className="organizer-post-detail-view stack space-y-6">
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
              href={`/news/${viewingPost.id}?public=1`}
              target="_blank"
              rel="noopener noreferrer"
              className="btn btn-secondary btn-sm inline-flex items-center gap-1.5 font-semibold"
              title="Mở giao diện công khai dành cho khách chưa đăng nhập"
            >
              <Icon name="external-link" size="xs" ariaHidden />
              <span>Mở trang công khai (Khách)</span>
            </a>
            <button
              type="button"
              className="btn btn-secondary btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={() => {
                if (navigator.clipboard) {
                  navigator.clipboard.writeText(`${window.location.origin}/news/${viewingPost.id}`);
                  notify('Đã sao chép liên kết bài viết công khai!');
                }
              }}
              title="Sao chép đường dẫn bài viết"
            >
              <Icon name="copy" size="xs" ariaHidden />
              <span>Sao chép link</span>
            </button>
            <button
              type="button"
              className="btn btn-primary btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={() => handleOpenEdit(viewingPost)}
            >
              <Icon name="edit" size="xs" ariaHidden />
              <span>Chỉnh Sửa Bài Viết</span>
            </button>
            <button
              type="button"
              className="btn btn-danger btn-sm inline-flex items-center gap-1.5 font-semibold"
              onClick={() => setPostToDelete(viewingPost)}
            >
              <Icon name="trash" size="xs" ariaHidden />
              <span>Xóa Bài</span>
            </button>
          </div>
        </div>

        <NewsArticleView
          post={viewingPost}
          isPreview={false}
          onPreviewPdf={setPreviewDoc}
        />

        <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu bài viết" />
      </div>
    );
  }

  // View 2: Full-width Create or Edit Post Editor with 1-Click Templates + Live Preview
  if (showEditor) {
    return (
      <div className="organizer-post-editor-view stack">
        <div className="flex justify-between items-center flex-wrap gap-sm mb-md">
          <button
            type="button"
            className="btn btn-secondary btn-sm inline-flex items-center gap-xs"
            onClick={() => setShowEditor(false)}
          >
            <Icon name="arrow-left" size="xs" ariaHidden />
            <span>Quay lại danh sách tin tức</span>
          </button>
        </div>

        <div className="mb-lg pb-xs border-b">
          <h1 className="text-2xl font-bold m-0 flex items-center gap-2 text-foreground">
            <Icon name="newspaper" size="md" className="text-primary" ariaHidden />
            <span>{editingPost ? 'Chỉnh Sửa Bài Viết Tin Tức' : 'Đăng Bài Viết Tin Tức Mới'}</span>
          </h1>
        </div>

        <NewsPostForm
          initialPost={editingPost}
          lockedEventId={selectedEventId}
          onCancel={() => setShowEditor(false)}
          onSuccess={(savedPost, wasEditing) => {
            setShowEditor(false);
            notify(
              wasEditing
                ? `Bài viết "${savedPost?.title || ''}" đã được cập nhật!`
                : `Bài viết "${savedPost?.title || ''}" đã được đăng tải!`
            );
            loadPosts();
          }}
        />
      </div>
    );
  }

  // View 3: Main Posts Management List
  const countBadge = (
    <span className="badge badge-primary text-xs font-semibold">
      {filteredPosts.length} bài viết
    </span>
  );
  const createButton = (
    <button
      type="button"
      className="btn btn-primary btn-sm flex items-center gap-1.5 font-semibold"
      onClick={handleOpenCreate}
    >
      <Icon name="plus" size="xs" ariaHidden />
      <span>Đăng Tin Mới</span>
    </button>
  );

  return (
    <div className="organizer-posts-tab stack">
      <section className="card p-0 overflow-hidden shadow-sm border border-border">
        {selectedEventId && (
          <div className="p-md border-b flex justify-between items-center flex-wrap gap-sm bg-card">
            <div className="flex items-center gap-2">
              <h2 className="panel-title m-0 font-bold text-lg text-foreground flex items-center gap-2">
                <Icon name="newspaper" size="md" className="text-primary" ariaHidden />
                <span>Tin Tức &amp; Cập Nhật Của Sự Kiện</span>
              </h2>
              {countBadge}
            </div>
            {createButton}
          </div>
        )}

        {/* Filter & Search Bar */}
        <div className="p-md border-b flex items-center justify-between flex-wrap gap-sm bg-card">
          <div className="flex items-center gap-sm flex-wrap flex-1">
            <SearchInput
              id="post-search-input"
              value={search}
              onChange={setSearch}
              placeholder="Tìm kiếm theo tiêu đề, tóm tắt, sự kiện..."
              wrapperClassName="search-box-wrap"
              inputClassName="input input-sm"
              clearClassName="search-clear"
              iconClassName="search-icon"
              ariaLabel="Tìm kiếm tin tức"
            />

            <label htmlFor="catFilterSelect" className="sr-only">Lọc theo chuyên mục</label>
            <select
              id="catFilterSelect"
              className="select select-sm text-xs"
              style={{ width: 'auto', minWidth: '190px' }}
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

          {!selectedEventId && (
            <div className="flex items-center gap-sm flex-wrap">
              {countBadge}
              {createButton}
            </div>
          )}
        </div>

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
              {search ? 'Không tìm thấy tin tức nào' : 'Chưa có bài viết tin tức nào'}
            </h3>
            <p className="text-muted text-xs max-w-md mx-auto mb-4">
              {search
                ? `Không có bài viết nào phù hợp với từ khóa "${search}".`
                : 'Sử dụng mẫu bài viết nhanh (Line-up, Cẩm nang Check-in, Lịch trình) để đăng thông báo chính thức tới khán giả.'}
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
          <div className="news-editorial-grid p-md">
            {filteredPosts.map((post) => {
              const catMeta = getNewsCategoryMeta(post.category);
              const readingMins = estimateReadingTime(post);
              return (
                <article key={post.id} className="news-editorial-card">
                  <div
                    role="button"
                    tabIndex={0}
                    onClick={() => setViewingPost(post)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' || e.key === ' ') {
                        e.preventDefault();
                        setViewingPost(post);
                      }
                    }}
                    className="news-editorial-cover-wrap cursor-pointer"
                    title="Nhấp để xem trước bài viết"
                  >
                    <img
                      src={newsCoverImage(post)}
                      alt={post.title}
                      className="news-editorial-cover"
                      loading="lazy"
                      onError={(e) => {
                        e.currentTarget.onerror = null;
                        e.currentTarget.src = getNewsFallbackCover(post);
                      }}
                    />
                    <span className={`badge ${catMeta.tone || 'badge-primary'} news-cover-badge`}>
                      {catMeta.label}
                    </span>
                  </div>

                  <div className="news-editorial-body">
                    <div className="news-editorial-meta">
                      <span>{formatRelativeTime(post.created_at, true)}</span>
                      <span aria-hidden="true">•</span>
                      <span>{readingMins} phút đọc</span>
                      <span aria-hidden="true">•</span>
                      <span className="inline-flex items-center gap-1">
                        <Icon name="eye" size="xs" ariaHidden />
                        <span>{post.views_count || 0}</span>
                      </span>
                    </div>

                    <h3 className="news-editorial-title">
                      <button
                        type="button"
                        className="news-editorial-title-btn"
                        onClick={() => setViewingPost(post)}
                      >
                        <HighlightText text={post.title} query={search} />
                      </button>
                    </h3>

                    <p className="news-editorial-summary">
                      <HighlightText text={post.summary || post.content} query={search} />
                    </p>

                    {post.event_title && (
                      <div className="news-event-pill mb-2">
                        <Icon name="calendar" size="xs" ariaHidden />
                        <span>
                          <HighlightText text={post.event_title} query={search} />
                        </span>
                      </div>
                    )}

                    <div className="news-organizer-actions">
                      <button
                        type="button"
                        className="btn btn-xs btn-secondary inline-flex items-center justify-center gap-1 flex-1 font-semibold"
                        onClick={() => setViewingPost(post)}
                      >
                        <Icon name="eye" size="xs" ariaHidden />
                        <span>Xem</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-secondary inline-flex items-center justify-center gap-1 flex-1"
                        onClick={() => handleOpenEdit(post)}
                      >
                        <Icon name="edit" size="xs" ariaHidden />
                        <span>Sửa</span>
                      </button>
                      <button
                        type="button"
                        className="btn btn-xs btn-outline-danger inline-flex items-center justify-center"
                        onClick={() => setPostToDelete(post)}
                        title="Xóa bài viết"
                        aria-label={`Xóa bài viết ${post.title}`}
                      >
                        <Icon name="trash" size="xs" ariaHidden />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </div>
        )}
      </section>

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

export default OrganizerPostsTab;
