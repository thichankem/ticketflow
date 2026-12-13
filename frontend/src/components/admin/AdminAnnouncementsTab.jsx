import React, { useState, useMemo } from 'react';
import { api } from '../../services/api';
import { formatDate } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { SearchInput } from '../common/FormControls';
import { Icon } from '../ui/Icon';

const TYPE_MAP = {
  GENERAL: { label: 'Chung', cls: 'badge-teal' },
  POLICY: { label: 'Chính sách', cls: 'badge-info' },
  MAINTENANCE: { label: 'Bảo trì', cls: 'badge-warning' },
  PROMO: { label: 'Ưu đãi', cls: 'badge-purple' },
};

const ROLE_MAP = {
  ALL: { label: 'Tất cả', cls: 'badge-subtle' },
  ORGANIZER: { label: 'Ban tổ chức', cls: 'badge-role-organizer' },
  ATTENDEE: { label: 'Khách mua vé', cls: 'badge-role-attendee' },
};

const EMPTY_DRAFT = { title: '', message: '', type: 'GENERAL', target_role: 'ALL' };

export const AdminAnnouncementsTab = ({ announcements = [], onReload, notify }) => {
  const [search, setSearch] = useState('');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [modalDraft, setModalDraft] = useState(null); // null | { id?: number, ... }
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const filteredAnnouncements = useMemo(() => {
    return announcements.filter((a) => {
      const matchesSearch = matchesSearchTokens(search, [a.title, a.message, a.id != null ? String(a.id) : '']);
      const matchesType = typeFilter === 'ALL' || a.type === typeFilter;
      const matchesRole = roleFilter === 'ALL' || (a.target_role || 'ALL') === roleFilter;
      return matchesSearch && matchesType && matchesRole;
    });
  }, [announcements, search, typeFilter, roleFilter]);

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

  return (
    <section className="admin-table-card">
      <div className="admin-toolbar flex justify-between items-center flex-wrap gap-md">
        <h2 className="text-lg font-bold text-slate-900 dark:text-slate-100 m-0 flex items-center gap-2">
          <Icon name="bell" size="sm" ariaHidden className="text-primary" />
          <span>Quản Lý Thông Báo Toàn Sàn</span>
        </h2>
        <button
          type="button"
          className="btn btn-primary btn-sm flex items-center gap-1.5"
          onClick={() => setModalDraft({ ...EMPTY_DRAFT })}
        >
          <Icon name="plus" size="xs" ariaHidden />
          <span>Tạo Thông Báo Mới</span>
        </button>
      </div>

      <div className="admin-toolbar flex items-center justify-between flex-wrap gap-sm" style={{ borderTop: 'none', padding: '0.75rem 1rem' }}>
        <div className="flex items-center gap-sm flex-wrap flex-1">
          <div style={{ minWidth: '220px', maxWidth: '320px', width: '280px' }}>
            <label htmlFor="admin-announcements-search" className="sr-only">Tìm theo tiêu đề hoặc nội dung thông báo</label>
            <SearchInput
              id="admin-announcements-search"
              value={search}
              onChange={setSearch}
              placeholder="Tìm theo tiêu đề hoặc nội dung thông báo..."
            />
          </div>

          <div className="flex items-center gap-sm flex-wrap">
            <label htmlFor="admin-announcements-type-filter" className="sr-only">Lọc theo loại thông báo</label>
            <select
              id="admin-announcements-type-filter"
              className="admin-filter-select text-xs"
              style={{ width: 'auto', minWidth: '175px' }}
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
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
              value={roleFilter}
              onChange={(e) => setRoleFilter(e.target.value)}
            >
              <option value="ALL">Tất cả đối tượng</option>
              <option value="ORGANIZER">Chỉ Ban Tổ Chức</option>
              <option value="ATTENDEE">Chỉ Khách Mua Vé</option>
            </select>
          </div>
        </div>

        <div className="text-xs text-slate-500 font-medium">
          Hiển thị <strong>{filteredAnnouncements.length}</strong> thông báo
        </div>
      </div>

      <div className="table-responsive admin-table-container">
        <table className="data-table admin-modern-table" style={{ width: '100%', minWidth: '700px' }}>
          <thead>
            <tr>
              <th style={{ width: '55px' }}>Mã</th>
              <th style={{ width: '135px' }}>Phân loại</th>
              <th style={{ minWidth: '260px' }}>Tiêu đề &amp; Nội dung</th>
              <th style={{ width: '145px' }}>Đối tượng nhận</th>
              <th style={{ width: '130px' }}>Thời gian gửi</th>
              <th style={{ width: '140px' }} className="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredAnnouncements.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-xl muted">Chưa có thông báo nào phù hợp.</td>
              </tr>
            ) : (
              filteredAnnouncements.map((a) => {
                const typeInfo = TYPE_MAP[a.type] || { label: a.type || 'Chung', cls: 'badge-teal' };
                const roleInfo = ROLE_MAP[a.target_role] || { label: a.target_role || 'Tất cả', cls: 'badge-subtle' };
                return (
                  <tr key={a.id}>
                    <td><span className="font-mono text-xs font-semibold text-slate-500 dark:text-slate-400">#{a.id}</span></td>
                    <td><span className={`badge ${typeInfo.cls} text-xs font-medium`}>{typeInfo.label}</span></td>
                    <td>
                      <div className="font-semibold text-sm text-slate-900 dark:text-slate-100">
                        <HighlightText text={a.title} query={search} />
                      </div>
                      <div className="text-xs text-slate-600 dark:text-slate-400 mt-1 line-clamp-2" style={{ maxWidth: '520px', lineHeight: '1.4' }}>
                        <HighlightText text={a.message} query={search} />
                      </div>
                    </td>
                    <td><span className={`badge ${roleInfo.cls} text-xs font-medium`}>{roleInfo.label}</span></td>
                    <td>
                      <div className="flex items-center gap-1.5 text-xs text-slate-600 dark:text-slate-400 whitespace-nowrap">
                        <Icon name="calendar" size="xs" className="text-slate-400 shrink-0" ariaHidden />
                        <span className="font-mono">{formatDate(a.created_at)}</span>
                      </div>
                    </td>
                    <td className="text-right">
                      <div className="table-actions justify-end flex items-center gap-1.5 flex-nowrap">
                        <button
                          type="button"
                          className="btn btn-xs btn-secondary flex items-center gap-1"
                          onClick={() => setModalDraft({
                            id: a.id,
                            title: a.title || '',
                            message: a.message || '',
                            type: a.type || 'GENERAL',
                            target_role: a.target_role || 'ALL',
                          })}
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
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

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
                {submitting
                  ? 'Đang lưu...'
                  : modalDraft.id
                  ? 'Lưu thay đổi'
                  : 'Phát thông báo'}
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
    </section>
  );
};

export default AdminAnnouncementsTab;
