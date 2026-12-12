import React, { useState, useMemo, useEffect } from 'react';
import { api } from '../../services/api';
import { formatDate, getInitials } from '../../utils/display';
import { matchesSearchTokens } from '../../utils/location';
import { HighlightText } from '../common/HighlightText';
import { SearchInput, PaginationBar } from '../common/FormControls';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { Icon } from '../ui/Icon';

export const AdminUsersTab = ({ users = [], currentUser, onReload, notify }) => {
  const [search, setSearch] = useState('');
  const [roleFilter, setRoleFilter] = useState('ALL');

  // Modals
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [createSubmitting, setCreateSubmitting] = useState(false);

  const [createData, setCreateData] = useState({
    name: '',
    email: '',
    password: '',
    role: 'ATTENDEE',
    phone: '',
  });

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 12;

  // Reset page on filter changes
  useEffect(() => {
    setCurrentPage(1);
  }, [search, roleFilter]);

  const roleCounts = useMemo(() => {
    const counts = { ALL: users.length, ADMIN: 0, ORGANIZER: 0, ATTENDEE: 0 };
    users.forEach((u) => {
      const r = u.role || 'ATTENDEE';
      if (counts[r] !== undefined) counts[r]++;
    });
    return counts;
  }, [users]);

  const filteredUsers = useMemo(() => {
    return users.filter((u) => {
      const matchesSearch = matchesSearchTokens(search, [
        u.name,
        u.email,
        u.phone,
        u.id != null ? String(u.id) : '',
        u.role,
      ]);

      const matchesRole = roleFilter === 'ALL' || u.role === roleFilter;

      return matchesSearch && matchesRole;
    });
  }, [users, search, roleFilter]);

  const totalPages = Math.ceil(filteredUsers.length / pageSize) || 1;
  const paginatedUsers = useMemo(() => {
    const start = (currentPage - 1) * pageSize;
    return filteredUsers.slice(start, start + pageSize);
  }, [filteredUsers, currentPage, pageSize]);

  const handleToggleStatus = async (userId, isSuspended) => {
    const action = isSuspended ? 'kích hoạt lại' : 'tạm khóa';
    try {
      await api.admin.toggleUserStatus(userId);
      notify(`Đã ${action} tài khoản #${userId} thành công!`);
      onReload();
    } catch (err) {
      notify(`Lỗi cập nhật trạng thái: ${err.message}`, 'error');
    }
  };

  const handleCreateUser = async (e) => {
    e.preventDefault();
    if (createSubmitting) return;
    try {
      setCreateSubmitting(true);
      await api.admin.createUser(createData);
      notify(`Đã tạo người dùng "${createData.name}" (${createData.role}) thành công!`);
      setShowCreateModal(false);
      setCreateData({ name: '', email: '', password: '', role: 'ATTENDEE', phone: '' });
      onReload();
    } catch (err) {
      notify(`Lỗi tạo người dùng: ${err.message}`, 'error');
    } finally {
      setCreateSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget) return;
    try {
      await api.admin.deleteUser(deleteTarget.id);
      notify(`Đã xóa người dùng #${deleteTarget.id} (${deleteTarget.email})`);
      setDeleteTarget(null);
      onReload();
    } catch (err) {
      notify(`Lỗi xóa người dùng: ${err.message}`, 'error');
    }
  };

  return (
    <section className="admin-table-card">
      {/* Search and Filters Toolbar */}
      <div className="admin-toolbar flex justify-between items-center flex-wrap gap-md mb-md">
        <div className="flex items-center gap-sm flex-wrap flex-1">
          <SearchInput
            id="admin-users-search"
            value={search}
            onChange={setSearch}
            placeholder="Tìm theo tên, email, ID..."
            ariaLabel="Tìm theo tên, email, ID"
          />

          {/* Role Filter Pills */}
          <div className="filter-pills" role="group" aria-label="Lọc theo vai trò">
            {[
              { key: 'ALL', label: 'Tất cả' },
              { key: 'ADMIN', label: 'Admin' },
              { key: 'ORGANIZER', label: 'Organizer' },
              { key: 'ATTENDEE', label: 'Attendee' },
            ].map(({ key, label }) => (
              <button
                key={key}
                type="button"
                className={`filter-pill ${roleFilter === key ? 'active' : ''}`}
                onClick={() => setRoleFilter(key)}
              >
                {label} ({roleCounts[key] || 0})
              </button>
            ))}
          </div>
        </div>

        <div className="admin-toolbar-right shrink-0">
          <button
            type="button"
            className="btn btn-primary btn-sm flex items-center gap-1.5"
            onClick={() => setShowCreateModal(true)}
          >
            <Icon name="plus" size="xs" ariaHidden />
            <span>Thêm Người Dùng</span>
          </button>
        </div>
      </div>

      {/* Users Table */}
      <div className="table-responsive admin-table-container">
        <table className="data-table admin-modern-table" style={{ width: '100%' }}>
          <thead>
            <tr>
              <th style={{ width: '50px' }}>ID</th>
              <th style={{ minWidth: '180px' }}>Người Dùng</th>
              <th style={{ minWidth: '160px' }}>Email</th>
              <th style={{ width: '100px' }}>Vai trò</th>
              <th style={{ width: '100px' }}>Ngày tạo</th>
              <th style={{ width: '135px' }} className="text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody>
            {filteredUsers.length === 0 ? (
              <tr>
                <td colSpan="6" className="text-center p-xl muted">
                  Không tìm thấy người dùng phù hợp.
                </td>
              </tr>
            ) : (
              paginatedUsers.map((u) => {
                const isSuspended =
                  u.is_suspended === true ||
                  u.status === 'SUSPENDED' ||
                  u.status === 'suspended';

                const isRoot = Number(u.id) === 1;
                const isCurrentUser = Boolean(
                  currentUser &&
                  (Number(u.id) === Number(currentUser.id) || u.email === currentUser.email)
                );
                const roleKey = (u.role || 'ATTENDEE').toLowerCase();

                return (
                  <tr key={u.id}>
                    <td>
                      <strong className="font-mono text-xs text-muted">
                        #<HighlightText text={String(u.id)} query={search} />
                      </strong>
                    </td>
                    <td>
                      <div className="flex items-center gap-sm">
                        <div className="relative inline-flex items-center shrink-0">
                          <span className={`admin-avatar admin-avatar-${roleKey}`}>
                            {getInitials(u.name, u.email)}
                          </span>
                        </div>
                        <div className="min-w-0">
                          <div className="font-semibold text-sm text-slate-900 dark:text-slate-100 flex items-center gap-1.5">
                            <span className="truncate">
                              <HighlightText text={u.name || 'Chưa đặt tên'} query={search} />
                            </span>
                            {isCurrentUser && (
                              <span className="badge badge-subtle text-2xs py-0 px-1 font-semibold">
                                Bạn
                              </span>
                            )}
                            {isSuspended && (
                              <span className="badge badge-danger text-2xs py-0 px-1 font-semibold" title="Tài khoản đang bị tạm khóa">
                                Đã khóa
                              </span>
                            )}
                          </div>
                          {u.phone && (
                            <div className="text-xs text-slate-500 font-mono">
                              <HighlightText text={u.phone} query={search} />
                            </div>
                          )}
                        </div>
                      </div>
                    </td>
                    <td>
                      <span className="font-mono text-xs text-slate-600 dark:text-slate-400 select-all">
                        <HighlightText text={u.email} query={search} />
                      </span>
                    </td>
                    <td>
                      <span className={`badge badge-role-${roleKey}`}>
                        {u.role || 'ATTENDEE'}
                      </span>
                    </td>
                    <td>
                      <span className="muted text-xs font-mono">{formatDate(u.created_at)}</span>
                    </td>
                    <td>
                      <div className="table-actions justify-end flex items-center gap-1 flex-nowrap">
                        {isRoot ? (
                          <span className="badge-root-admin" title="Tài khoản Quản trị gốc (Được bảo vệ)">
                            <Icon name="shield" size="xs" ariaHidden />
                            <span>Root Admin</span>
                          </span>
                        ) : (
                          <>
                            <button
                              type="button"
                              className={`btn btn-xs flex items-center gap-1 ${
                                isSuspended
                                  ? 'btn-outline-success'
                                  : 'btn-outline-warning'
                              }`}
                              onClick={() => handleToggleStatus(u.id, isSuspended)}
                              title={isSuspended ? 'Mở khóa tài khoản' : 'Tạm khóa tài khoản'}
                            >
                              <Icon name={isSuspended ? 'unlock' : 'lock'} size="xs" ariaHidden />
                              <span>{isSuspended ? 'Mở' : 'Khóa'}</span>
                            </button>
                            <button
                              type="button"
                              className="btn btn-xs btn-outline-danger flex items-center gap-1"
                              onClick={() => setDeleteTarget(u)}
                              title="Xóa tài khoản vĩnh viễn"
                            >
                              <Icon name="trash" size="xs" ariaHidden />
                              <span>Xóa</span>
                            </button>
                          </>
                        )}
                      </div>
                    </td>
                  </tr>
                );
              })
            )}
          </tbody>
        </table>
      </div>

      {/* Pagination Controls */}
      <PaginationBar
        currentPage={currentPage}
        totalPages={totalPages}
        totalItems={filteredUsers.length}
        pageSize={pageSize}
        itemLabel="người dùng"
        onPageChange={setCurrentPage}
      />

      {/* Create User Modal */}
      <Modal
        isOpen={showCreateModal}
        onClose={() => { if (!createSubmitting) setShowCreateModal(false); }}
        title="Thêm Người Dùng Mới Vào Hệ Thống"
      >
        <form onSubmit={handleCreateUser} className="stack gap-sm">
          <div className="form-group mb-0">
            <label htmlFor="create-user-name" className="text-sm font-semibold required">Họ và tên</label>
            <input
              id="create-user-name"
              type="text"
              className="input"
              required
              placeholder="Nguyễn Văn A"
              value={createData.name}
              onChange={(e) => setCreateData({ ...createData, name: e.target.value })}
              disabled={createSubmitting}
            />
          </div>

          <div className="form-group mb-0">
            <label htmlFor="create-user-email" className="text-sm font-semibold required">Email</label>
            <input
              id="create-user-email"
              type="email"
              className="input"
              required
              placeholder="email@example.com"
              value={createData.email}
              onChange={(e) => setCreateData({ ...createData, email: e.target.value })}
              disabled={createSubmitting}
            />
          </div>

          <div className="grid grid-2 gap-sm">
            <div className="form-group mb-0">
              <label htmlFor="create-user-password" className="text-sm font-semibold">Mật khẩu ban đầu</label>
              <input
                id="create-user-password"
                type="text"
                className="input"
                placeholder="Mặc định: Ticketflow@123"
                value={createData.password}
                onChange={(e) => setCreateData({ ...createData, password: e.target.value })}
                disabled={createSubmitting}
              />
            </div>
            <div className="form-group mb-0">
              <label htmlFor="create-user-role" className="text-sm font-semibold">Vai trò</label>
              <select
                id="create-user-role"
                className="select"
                value={createData.role}
                onChange={(e) => setCreateData({ ...createData, role: e.target.value })}
                disabled={createSubmitting}
              >
                <option value="ATTENDEE">Khách Mua Vé (Attendee)</option>
                <option value="ORGANIZER">Ban Tổ Chức (Organizer)</option>
              </select>
            </div>
          </div>

          <div className="form-group mb-0">
            <label htmlFor="create-user-phone" className="text-sm font-semibold">Số điện thoại</label>
            <input
              id="create-user-phone"
              type="tel"
              className="input"
              placeholder="0912345678"
              value={createData.phone}
              onChange={(e) => setCreateData({ ...createData, phone: e.target.value })}
              disabled={createSubmitting}
            />
          </div>

          <div className="flex justify-end gap-sm mt-md">
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowCreateModal(false)}
              disabled={createSubmitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={createSubmitting}
            >
              {createSubmitting ? (
                <span className="flex items-center gap-2">
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  <span>Đang tạo người dùng...</span>
                </span>
              ) : (
                'Tạo Người Dùng'
              )}
            </button>
          </div>
        </form>
      </Modal>

      {/* Delete User Confirm Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa tài khoản người dùng"
        message={`Bạn có chắc chắn muốn xóa tài khoản "${deleteTarget?.email}" (ID: #${deleteTarget?.id})? Thao tác này sẽ vô hiệu hóa hoàn toàn quyền truy cập của người dùng.`}
        isDanger={true}
      />
    </section>
  );
};

export default AdminUsersTab;
