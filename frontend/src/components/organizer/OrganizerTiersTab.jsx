import React, { useState, useEffect, useMemo } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { money } from '../../utils/display';
import { normalizeTier } from '../../utils/normalizers';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { EventSelectorBar } from '../common/FormControls';
import { DataTable } from '../common/DataTable';

const DEFAULT_TIER_FORM = { name: '', price: 150000, total_quantity: 100, type: 'PAID', is_hidden: false };

export const OrganizerTiersTab = ({ selectedEventId, events = [], onSelectEvent, notify, hideEventSelector = false }) => {
  const { t } = useLanguage();
  const [tiers, setTiers] = useState([]);
  const [loadingTiers, setLoadingTiers] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [tierEditId, setTierEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [formData, setFormData] = useState(DEFAULT_TIER_FORM);

  useEffect(() => {
    if (!selectedEventId) return;
    let active = true;
    setLoadingTiers(true);
    api.events.getTiers(selectedEventId)
      .then((res) => {
        if (active) setTiers(Array.isArray(res) ? res : res?.tiers || []);
      })
      .catch((err) => {
        console.warn('Could not load tiers:', err.message);
        if (active) setTiers([]);
      })
      .finally(() => { if (active) setLoadingTiers(false); });
    return () => { active = false; };
  }, [selectedEventId]);

  const normalizedTiers = useMemo(() => tiers.map(normalizeTier), [tiers]);

  const handleOpenCreate = () => {
    setTierEditId(null);
    setFormData(DEFAULT_TIER_FORM);
    setShowModal(true);
  };

  const handleEditTier = (tier) => {
    setTierEditId(tier.id);
    setFormData({
      name: tier.displayName,
      price: tier.price,
      total_quantity: tier.totalQty || 100,
      type: tier.type || (tier.price === 0 ? 'FREE' : 'PAID'),
      is_hidden: Boolean(tier.is_hidden),
    });
    setShowModal(true);
  };

  const handleSaveTier = async (e) => {
    e.preventDefault();
    if (!selectedEventId || submitting) return;
    try {
      setSubmitting(true);
      const payload = {
        name: formData.name,
        title: formData.name,
        price: formData.type === 'FREE' ? 0 : parseInt(formData.price, 10),
        total_quantity: parseInt(formData.total_quantity, 10),
        quantity: parseInt(formData.total_quantity, 10),
        type: formData.type,
        is_hidden: Boolean(formData.is_hidden),
      };

      if (tierEditId) {
        const res = await api.events.updateTier(selectedEventId, tierEditId, payload);
        notify(`Hạng vé "${formData.name}" đã được cập nhật!`);
        setTiers((prev) => prev.map((it) => (it.id === tierEditId ? { ...it, ...payload, ...(res?.tier || {}) } : it)));
      } else {
        const res = await api.events.createTier(selectedEventId, payload);
        const created = res?.tier || { id: Date.now(), ...payload };
        notify(`Đã tạo hạng vé "${created.name || created.title}"!`);
        setTiers((prev) => [...prev, created]);
      }
      setShowModal(false);
    } catch (err) {
      notify(`Lỗi lưu hạng vé: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !selectedEventId) return;
    try {
      await api.events.deleteTier(selectedEventId, deleteTarget.id);
      notify(`Đã xóa hạng vé "${deleteTarget.name || deleteTarget.displayName}"!`);
      setTiers((prev) => prev.filter((it) => it.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      notify(`Không thể xóa hạng vé: ${err.message}`, 'error');
    }
  };

  const columns = [
    { key: 'name', label: 'Tên hạng vé', render: (tier) => <strong>{tier.displayName}</strong> },
    {
      key: 'category',
      label: 'Phân loại',
      render: (tier) => <span className="text-sm text-muted">{tier.price === 0 ? 'Miễn phí' : 'Trả phí'}</span>,
    },
    { key: 'price', label: 'Giá vé', render: (tier) => <strong className="tabular-nums">{money(tier.price)}</strong> },
    { key: 'capacity', label: 'Số lượng', render: (tier) => `${tier.totalQty} vé` },
    {
      key: 'actions',
      label: 'Thao tác',
      align: 'right',
      render: (tier) => (
        <div className="table-actions justify-end">
          <button type="button" className="btn btn-xs btn-secondary" onClick={() => handleEditTier(tier)}>
            Sửa
          </button>
          <button type="button" className="btn btn-xs btn-danger" onClick={() => setDeleteTarget(tier)}>
            Xóa
          </button>
        </div>
      ),
    },
  ];

  return (
    <div className="stack">
      <EventSelectorBar
        id="tierEvSelect"
        selectedEventId={selectedEventId}
        events={events}
        onSelectEvent={onSelectEvent}
        hide={hideEventSelector}
      />

      <DataTable
        title={`${t('organizer.tab_tiers', 'Cấu Hình Hạng Vé')} (${tiers.length})`}
        icon="ticket"
        headerActions={
          <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
            + Thêm Hạng Vé Mới
          </button>
        }
        columns={columns}
        rows={normalizedTiers}
        loading={loadingTiers}
        loadingMessage="Đang tải danh sách hạng vé..."
        minWidth="560px"
        emptyState={
          <div className="stack items-center gap-sm">
            <p className="muted m-0">{t('organizer.no_tiers', 'Chưa có hạng vé nào được cấu hình cho sự kiện này.')}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
              + Tạo Hạng Vé Đầu Tiên
            </button>
          </div>
        }
      />

      <Modal
        isOpen={showModal}
        onClose={() => { if (!submitting) setShowModal(false); }}
        title={tierEditId ? 'Chỉnh Sửa Hạng Vé' : 'Thêm Hạng Vé Mới'}
      >
        <form onSubmit={handleSaveTier} className="stack">
          <div className="form-group">
            <label htmlFor="tier-name-input" className="form-label required">Tên hạng vé</label>
            <input
              id="tier-name-input"
              type="text"
              className="input"
              value={formData.name}
              onChange={(e) => setFormData((p) => ({ ...p, name: e.target.value }))}
              placeholder="VD: VIP Admission, Vé Tiêu Chuẩn"
              required
              disabled={submitting}
            />
          </div>

          <div className="grid grid-2 gap-sm">
            <div className="form-group">
              <label htmlFor="tier-type-select" className="form-label">Phân loại vé</label>
              <select
                id="tier-type-select"
                className="select"
                value={formData.type}
                disabled={submitting}
                onChange={(e) => {
                  const newType = e.target.value;
                  setFormData((p) => ({
                    ...p,
                    type: newType,
                    price: newType === 'FREE' ? 0 : p.price || 150000,
                  }));
                }}
              >
                <option value="PAID">Vé Trả Phí</option>
                <option value="FREE">Miễn Phí (0đ)</option>
                <option value="DONATION">Ủng Hộ / Quyên Góp</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="tier-price-input" className="form-label required">Giá vé (VNĐ)</label>
              <input
                id="tier-price-input"
                type="number"
                className="input"
                placeholder="VD: 250000"
                value={formData.price}
                onChange={(e) => setFormData((p) => ({ ...p, price: e.target.value }))}
                min="0"
                step="1000"
                disabled={submitting || formData.type === 'FREE'}
                required
              />
            </div>
          </div>

          <div className="grid grid-2 gap-sm">
            <div className="form-group">
              <label htmlFor="tier-qty-input" className="form-label required">Số lượng phát hành</label>
              <input
                id="tier-qty-input"
                type="number"
                className="input"
                placeholder="VD: 100"
                value={formData.total_quantity}
                onChange={(e) => setFormData((p) => ({ ...p, total_quantity: e.target.value }))}
                min="1"
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group flex items-center gap-xs" style={{ paddingTop: '1.75rem' }}>
              <input
                id="tier-is-hidden"
                type="checkbox"
                checked={formData.is_hidden}
                disabled={submitting}
                onChange={(e) => setFormData((p) => ({ ...p, is_hidden: e.target.checked }))}
              />
              <label htmlFor="tier-is-hidden" className="flex items-center gap-xs cursor-pointer">
                <span className="font-semibold text-sm">Ẩn khỏi trang mua công khai</span>
              </label>
            </div>
          </div>

          <div className="flex justify-end gap-sm mt-md">
            <button type="button" className="btn btn-secondary" onClick={() => setShowModal(false)} disabled={submitting}>
              Hủy
            </button>
            <button type="submit" className="btn btn-primary" disabled={submitting || loadingTiers}>
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  <span>Đang lưu...</span>
                </span>
              ) : tierEditId ? (
                'Cập Nhật Hạng Vé'
              ) : (
                'Tạo Hạng Vé'
              )}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa hạng vé"
        message={`Bạn có chắc chắn muốn xóa hạng vé "${deleteTarget?.name || deleteTarget?.displayName}"? Thao tác này sẽ bị chặn nếu hạng vé đã có người đặt mua.`}
        isDanger={true}
      />
    </div>
  );
};

export default OrganizerTiersTab;
