import React, { useState, useMemo } from 'react';
import { api } from '../../services/api';
import { useTableState } from '../../hooks/useTableState';
import { formatDate, getInitials } from '../../utils/display';
import { HighlightText } from '../common/HighlightText';
import { StatusBadge } from '../common/StatusBadge';
import { DataTable } from '../common/DataTable';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { Icon } from '../ui/Icon';

const ROLE_TABS = [
  { key: 'ALL', label: 'Tất cả' },
  { key: 'ADMIN', label: 'Admin' },
  { key: 'ORGANIZER', label: 'Organizer' },
  { key: 'ATTENDEE', label: 'Attendee' },
];

const INITIAL_CREATE_DATA = { name: '', email: '', password: '', role: 'ATTENDEE', phone: '' };

export const AdminUsersTab = ({ users = [], currentUser, onReload, notify }) => {
  const [showCreateModal, setShowCreateModal] = useState(false);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [createSubmitting, setCreateSubmitting] = useState(false);
  const [createData, setCreateData] = useState(INITIAL_CREATE_DATA);

  const roleCounts = useMemo(() => {
    const counts = { ALL: users.length, ADMIN: 0, ORGANIZER: 0, ATTENDEE: 0 };
    users.forEach((u) => {
      const r = u.role || 'ATTENDEE';
      if (counts[r] !== undefined) counts[r]++;
    });
    return counts;
  }, [users]);

  const table = useTableState(users, {
    pageSize: 12,
    initialFilters: { role: 'ALL' },
    searchFields: (u) => [u.name, u.email, u.phone, u.id != null ? String(u.id) : '', u.role],
    filterFn: (u, { filters }) => filters.role === 'ALL' || u.role === filters.role,
  });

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
      setCreateData(INITIAL_CREATE_DATA);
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

  const columns = [
    {
      key: 'id',
      label: 'ID',
      width: '56px',
      render: (u) => (
        <strong className="font-mono text-xs text-muted">
          #<HighlightText text={String(u.id)} query={table.search} />
        </strong>
      ),
    },
    {
      key: 'user',
      label: 'Người Dùng',
      minWidth: '190px',
      render: (u) => {
        const isSuspended =
          u.is_suspended === true || String(u.status || '').toUpperCase() === 'SUSPENDED';
        const isCurrentUser = Boolean(
          currentUser && (Number(u.id) === Number(currentUser.id) || u.email === currentUser.email)
        );
        const roleKey = (u.role || 'ATTENDEE').toLowerCase();

        return (
          <div className="tf-cell-user">
            <span className={`admin-avatar admin-avatar-${roleKey} shrink-0`}>
              {getInitials(u.name, u.email)}
            </span>
            <div className="min-w-0">
              <div className="tf-cell-title flex items-center gap-1.5 flex-wrap">
                <span className="truncate">
                  <HighlightText text={u.name || 'Chưa đặt tên'} query={table.search} />
                </span>
                {isCurrentUser && <StatusBadge status="CURRENT" tone="subtle" label="Bạn" className="text-2xs" />}
                {isSuspended && <StatusBadge status="SUSPENDED" className="text-2xs" />}
              </div>
              {u.phone && (
                <div className="tf-cell-sub font-mono">
                  <HighlightText text={u.phone} query={table.search} />
                </div>
              )}
            </div>
          </div>
        );
      },
    },
    {
      key: 'email',
      label: 'Email',
      minWidth: '170px',
      render: (u) => (
        <span className="font-mono text-xs text-muted select-all">
          <HighlightText text={u.email} query={table.search} />
        </span>
      ),
    },
    {
      key: 'role',
      label: 'Vai trò',
      width: '110px',
      render: (u) => <StatusBadge status={u.role || 'ATTENDEE'} type="role" />,
    },
    {
      key: 'createdAt',
      label: 'Ngày tạo',
      width: '110px',
      render: (u) => <span className="tf-cell-date">{formatDate(u.created_at)}</span>,
    },
    {
      key: 'actions',
      label: 'Thao tác',
      width: '145px',
      align: 'right',
      render: (u) => {
        const isRoot = Number(u.id) === 1;
        const isSuspended =
          u.is_suspended === true || String(u.status || '').toUpperCase() === 'SUSPENDED';

        return (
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
                  className={`btn btn-xs flex items-center gap-1 ${isSuspended ? 'btn-outline-success' : 'btn-outline-warning'}`}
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
        );
      },
    },
  ];

  return (
    <>
      <DataTable
        columns={columns}
        rows={table.paginatedItems}
        minWidth="740px"
        search={{
          id: 'admin-users-search',
          value: table.search,
          onChange: table.setSearch,
          placeholder: 'Tìm theo tên, email, ID...',
          ariaLabel: 'Tìm theo tên, email, ID',
        }}
        filters={{
          ariaLabel: 'Lọc theo vai trò',
          value: table.filters.role,
          onChange: (val) => table.setFilter('role', val),
          options: ROLE_TABS.map((t) => ({ ...t, count: roleCounts[t.key] || 0 })),
        }}
        toolbarRight={
          <button
            type="button"
            className="btn btn-primary btn-sm flex items-center gap-1.5"
            onClick={() => setShowCreateModal(true)}
          >
            <Icon name="plus" size="xs" ariaHidden />
            <span>Thêm Người Dùng</span>
          </button>
        }
        emptyMessage="Không tìm thấy người dùng phù hợp."
        pagination={{ ...table.paginationProps, itemLabel: 'người dùng' }}
      />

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
            <button type="submit" className="btn btn-primary" disabled={createSubmitting}>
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

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa tài khoản người dùng"
        message={`Bạn có chắc chắn muốn xóa tài khoản "${deleteTarget?.email}" (ID: #${deleteTarget?.id})? Thao tác này sẽ vô hiệu hóa hoàn toàn quyền truy cập của người dùng.`}
        isDanger={true}
      />
    </>
  );
};

export default AdminUsersTab;
