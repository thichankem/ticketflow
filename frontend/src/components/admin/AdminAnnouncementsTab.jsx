import React, { useState } from 'react';
import { api } from '../../services/api';
import { formatDate } from '../../utils/display';
import { useTableState } from '../../hooks/useTableState';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { DataTable } from '../common/DataTable';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { Icon } from '../ui/Icon';

const EMPTY_DRAFT = { title: '', message: '', type: 'GENERAL', target_role: 'ALL' };

export const AdminAnnouncementsTab = ({ announcements = [], onReload, notify }) => {
  const [modalDraft, setModalDraft] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const table = useTableState(announcements, {
    pageSize: 0,
    initialFilters: { type: 'ALL', role: 'ALL' },
    searchFields: (a) => [a.title, a.message, a.id != null ? String(a.id) : ''],
    filterFn: (a, { filters }) =>
      (filters.type === 'ALL' || a.type === filters.type) &&
      (filters.role === 'ALL' || (a.target_role || 'ALL') === filters.role),
  });

  const handleSave = async (e) => {
    e.preventDefault();
    if (!modalDraft || submitting) return;
    const isEditing = Boolean(modalDraft.id);
    try {
      setSubmitting(true);
      if (isEditing) {
        await api.admin.updateAnnouncement(modalDraft.id, modalDraft);
        notify(`Đã cập nhật thông báo #${modalDraft.id} thành công!`);
      } else {
        await api.admin.createAnnouncement({ ...modalDraft, priority: 'NORMAL' });
        notify(`Đã phát thông báo "${modalDraft.title}" thành công!`);
      }
      setModalDraft(null);
      onReload();
    } catch (err) {
      notify(`Lỗi ${isEditing ? 'cập nhật' : 'phát'} thông báo: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.admin.deleteAnnouncement(deleteTarget.id);
      notify(`Đã xóa thông báo #${deleteTarget.id}`);
      setDeleteTarget(null);
      onReload();
    } catch (err) {
      notify(`Lỗi xóa thông báo: ${err.message}`, 'error');
    }
  };

  const columns = [
    {
      key: 'id',
      label: 'Mã',
      width: '55px',
      mono: true,
      muted: true,
      render: (a) => <span className="text-xs font-semibold">#{a.id}</span>,
    },
    {
      key: 'type',
      label: 'Phân loại',
      width: '135px',
      render: (a) => <StatusBadge status={a.type || 'GENERAL'} type="announcement" className="text-xs font-medium" />,
    },
    {
      key: 'content',
      label: 'Tiêu đề & Nội dung',
      minWidth: '260px',
      render: (a) => (
        <>
          <div className="tf-cell-title">
            <HighlightText text={a.title} query={table.search} />
          </div>
          <div className="tf-cell-sub mt-02 line-clamp-2" style={{ maxWidth: '520px', lineHeight: '1.4' }}>
            <HighlightText text={a.message} query={table.search} />
          </div>
        </>
      ),
    },
    {
      key: 'targetRole',
      label: 'Đối tượng nhận',
      width: '145px',
      render: (a) => <StatusBadge status={a.target_role || 'ALL'} type="audience" className="text-xs font-medium" />,
    },
    {
      key: 'createdAt',
      label: 'Thời gian gửi',
      width: '130px',
      render: (a) => (
        <span className="tf-cell-date">
          <Icon name="calendar" size="xs" ariaHidden />
          <span>{formatDate(a.created_at)}</span>
        </span>
      ),
    },
    {
      key: 'actions',
      label: 'Thao tác',
      width: '140px',
      align: 'right',
      render: (a) => (
        <div className="table-actions justify-end flex items-center gap-1.5 flex-nowrap">
          <button
            type="button"
            className="btn btn-xs btn-secondary flex items-center gap-1"
            onClick={() =>
              setModalDraft({
                id: a.id,
                title: a.title || '',
                message: a.message || '',
                type: a.type || 'GENERAL',
                target_role: a.target_role || 'ALL',
              })
            }
            title="Chỉnh sửa thông báo"
          >
            <Icon name="edit" size="xs" ariaHidden />
            <span>Sửa</span>
          </button>
          <button
            type="button"
            className="btn btn-xs btn-outline-danger flex items-center gap-1"
            onClick={() => setDeleteTarget(a)}
            title="Xóa thông báo"
          >
            <Icon name="trash" size="xs" ariaHidden />
            <span>Xóa</span>
          </button>
        </div>
      ),
    },
  ];

  return (
    <>
      <DataTable
        title="Quản Lý Thông Báo Toàn Sàn"
        icon="bell"
        headerActions={
          <button
            type="button"
            className="btn btn-primary btn-sm flex items-center gap-1.5"
            onClick={() => setModalDraft({ ...EMPTY_DRAFT })}
          >
            <Icon name="plus" size="xs" ariaHidden />
            <span>Tạo Thông Báo Mới</span>
          </button>
        }
        columns={columns}
        rows={table.filteredItems}
        minWidth="700px"
        search={{
          id: 'admin-announcements-search',
          value: table.search,
          onChange: table.setSearch,
          placeholder: 'Tìm theo tiêu đề hoặc nội dung thông báo...',
          ariaLabel: 'Tìm theo tiêu đề hoặc nội dung thông báo',
        }}
        toolbarLeftExtra={
          <div className="flex items-center gap-sm flex-wrap">
            <label htmlFor="admin-announcements-type-filter" className="sr-only">Lọc theo loại thông báo</label>
            <select
              id="admin-announcements-type-filter"
              className="admin-filter-select text-xs"
              style={{ width: 'auto', minWidth: '175px' }}
              value={table.filters.type}
              onChange={(e) => table.setFilter('type', e.target.value)}
            >
              <option value="ALL">Tất cả loại thông báo</option>
              <option value="GENERAL">Thông báo chung</option>
              <option value="MAINTENANCE">Bảo trì hệ thống</option>
              <option value="POLICY">Cập nhật chính sách</option>
              <option value="PROMO">Sự kiện &amp; Ưu đãi</option>
            </select>

            <label htmlFor="admin-announcements-role-filter" className="sr-only">Lọc theo đối tượng nhận</label>
            <select
              id="admin-announcements-role-filter"
              className="admin-filter-select text-xs"
              style={{ width: 'auto', minWidth: '165px' }}
              value={table.filters.role}
              onChange={(e) => table.setFilter('role', e.target.value)}
            >
              <option value="ALL">Tất cả đối tượng</option>
              <option value="ORGANIZER">Chỉ Ban Tổ Chức</option>
              <option value="ATTENDEE">Chỉ Khách Mua Vé</option>
            </select>
          </div>
        }
        toolbarRight={
          <span className="text-xs text-muted font-medium">
            Hiển thị <strong>{table.filteredItems.length}</strong> thông báo
          </span>
        }
        emptyMessage="Chưa có thông báo nào phù hợp."
      />

      <Modal
        isOpen={Boolean(modalDraft)}
        onClose={() => { if (!submitting) setModalDraft(null); }}
        title={modalDraft?.id ? 'Chỉnh sửa thông báo toàn sàn' : 'Tạo thông báo toàn sàn'}
      >
        {modalDraft && (
          <form onSubmit={handleSave} className="stack gap-sm">
            <div className="form-group mb-0">
              <label htmlFor="announcement-title" className="text-sm font-semibold required">Tiêu đề thông báo</label>
              <input
                id="announcement-title"
                type="text"
                className="input"
                required
                placeholder="VD: Thông báo bảo trì nâng cấp hệ thống định kỳ"
                value={modalDraft.title}
                onChange={(e) => setModalDraft({ ...modalDraft, title: e.target.value })}
                disabled={submitting}
              />
            </div>

            <div className="form-group mb-0">
              <label htmlFor="announcement-message" className="text-sm font-semibold required">Nội dung chi tiết</label>
              <textarea
                id="announcement-message"
                className="input textarea"
                rows="4"
                required
                placeholder="Nhập nội dung đầy đủ thông điệp muốn truyền đạt đến người dùng..."
                value={modalDraft.message}
                onChange={(e) => setModalDraft({ ...modalDraft, message: e.target.value })}
                disabled={submitting}
              />
            </div>

            <div className="grid grid-2 gap-sm">
              <div className="form-group mb-0">
                <label htmlFor="announcement-type" className="text-sm font-semibold">Phân loại</label>
                <select
                  id="announcement-type"
                  className="select"
                  value={modalDraft.type}
                  onChange={(e) => setModalDraft({ ...modalDraft, type: e.target.value })}
                  disabled={submitting}
                >
                  <option value="GENERAL">Thông báo chung</option>
                  <option value="MAINTENANCE">Bảo trì hệ thống</option>
                  <option value="POLICY">Cập nhật chính sách</option>
                  <option value="PROMO">Sự kiện &amp; Khuyến mãi</option>
                </select>
              </div>

              <div className="form-group mb-0">
                <label htmlFor="announcement-target-role" className="text-sm font-semibold">Đối tượng tiếp nhận</label>
                <select
                  id="announcement-target-role"
                  className="select"
                  value={modalDraft.target_role}
                  onChange={(e) => setModalDraft({ ...modalDraft, target_role: e.target.value })}
                  disabled={submitting}
                >
                  <option value="ALL">Toàn bộ người dùng</option>
                  <option value="ORGANIZER">Chỉ Ban tổ chức</option>
                  <option value="ATTENDEE">Chỉ Khách mua vé</option>
                </select>
              </div>
            </div>

            <div className="flex justify-end gap-sm mt-md">
              <button type="button" className="btn btn-secondary" onClick={() => setModalDraft(null)} disabled={submitting}>
                Hủy
              </button>
              <button type="submit" className="btn btn-primary" disabled={submitting}>
                {submitting ? 'Đang lưu...' : modalDraft.id ? 'Lưu thay đổi' : 'Phát thông báo'}
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa thông báo"
        message={`Bạn có chắc chắn muốn xóa thông báo "${deleteTarget?.title}"?`}
        isDanger={true}
      />
    </>
  );
};

export default AdminAnnouncementsTab;
