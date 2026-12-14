import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { useCopyText } from '../../hooks/useCopyText';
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
  const { copy } = useCopyText();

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
      if (viewingPost && viewingPost.id === postToDelete.id) setViewingPost(null);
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

  if (viewingPost) {
    return (
      <div className="organizer-post-detail-view stack gap-lg">
        <div className="card p-md flex items-center justify-between flex-wrap gap-md">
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
              onClick={() => copy(`${window.location.origin}/news/${viewingPost.id}`, 'Đã sao chép liên kết bài viết công khai!')}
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

        <NewsArticleView post={viewingPost} isPreview={false} onPreviewPdf={setPreviewDoc} />
        <PdfPreviewModal doc={previewDoc} onClose={() => setPreviewDoc(null)} defaultTitle="Tài liệu bài viết" />
      </div>
    );
  }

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
          <h1 className="text-2xl font-bold m-0 flex items-center gap-2 text-main">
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

  const countBadge = <span className="badge badge-primary text-xs font-semibold">{filteredPosts.length} bài viết</span>;
  const createButton = (
    <button type="button" className="btn btn-primary btn-sm flex items-center gap-1.5 font-semibold" onClick={handleOpenCreate}>
      <Icon name="plus" size="xs" ariaHidden />
      <span>Đăng Tin Mới</span>
    </button>
  );

  return (
    <div className="organizer-posts-tab stack">
      <section className="tf-section-card">
        {selectedEventId && (
          <div className="tf-section-card-header">
            <div className="flex items-center gap-2">
              <h2 className="panel-title m-0 font-bold text-lg text-main flex items-center gap-2">
                <Icon name="newspaper" size="md" className="text-primary" ariaHidden />
                <span>Tin Tức &amp; Cập Nhật Của Sự Kiện</span>
              </h2>
              {countBadge}
            </div>
            {createButton}
          </div>
        )}

        <div className="admin-toolbar">
          <div className="admin-toolbar-left">
            <SearchInput
              id="post-search-input"
              variant="inline"
              value={search}
              onChange={setSearch}
              placeholder="Tìm kiếm theo tiêu đề, tóm tắt, sự kiện..."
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
            <div className="admin-toolbar-right">
              {countBadge}
              {createButton}
            </div>
          )}
        </div>

        {loading ? (
          <div className="tf-loading-center">
            <VectorSpinner size={36} />
            <p className="text-muted text-xs m-0">Đang tải...</p>
          </div>
        ) : filteredPosts.length === 0 ? (
          <div className="empty-state p-xl text-center">
            <div className="empty-icon-wrap mb-xs text-primary">
              <Icon name="newspaper" size="xl" ariaHidden />
            </div>
            <h3 className="font-bold text-base mb-md">
              {search ? 'Không tìm thấy tin tức nào' : 'Chưa có bài viết tin tức nào'}
            </h3>
            <button type="button" className="btn btn-primary btn-sm inline-flex items-center gap-1.5 font-semibold" onClick={handleOpenCreate}>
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
                    className="news-editorial-cover-wrap"
                    style={{ cursor: 'pointer' }}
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
                      <button type="button" className="news-editorial-title-btn" onClick={() => setViewingPost(post)}>
                        <HighlightText text={post.title} query={search} />
                      </button>
                    </h3>

                    <p className="news-editorial-summary">
                      <HighlightText text={post.summary || post.content} query={search} />
                    </p>

                    {post.event_title && (
                      <div className="news-event-pill mb-xs">
                        <Icon name="calendar" size="xs" ariaHidden />
                        <span><HighlightText text={post.event_title} query={search} /></span>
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
          message="Xác nhận xóa bài viết này? Thao tác này không thể hoàn tác."
          isDanger={true}
          confirmText="Xác nhận xóa bài"
        />
      )}
    </div>
  );
};

export default OrganizerPostsTab;
