import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { money } from '../../utils/display';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { EventSelectorBar } from '../common/FormControls';

export const OrganizerTiersTab = ({ selectedEventId, events = [], onSelectEvent, notify, hideEventSelector = false }) => {
  const { t } = useLanguage();
  const [tiers, setTiers] = useState([]);
  const [loadingTiers, setLoadingTiers] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [tierEditId, setTierEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    name: '',
    price: 150000,
    total_quantity: 100,
    type: 'PAID',
    is_hidden: false,
  });

  const loadTiers = async (eventId) => {
    if (!eventId) return;
    setLoadingTiers(true);
    try {
      const res = await api.events.getTiers(eventId);
      const list = Array.isArray(res) ? res : res?.tiers || [];
      setTiers(list);
    } catch (err) {
      console.warn('Could not load tiers:', err.message);
      setTiers([]);
    } finally {
      setLoadingTiers(false);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      loadTiers(selectedEventId);
    }
  }, [selectedEventId]);

  const handleOpenCreate = () => {
    setTierEditId(null);
    setFormData({
      name: '',
      price: 150000,
      total_quantity: 100,
      type: 'PAID',
      is_hidden: false,
    });
    setShowModal(true);
  };

  const handleEditTier = (tier) => {
    setTierEditId(tier.id);
    setFormData({
      name: tier.name || tier.title || '',
      price: tier.price || 0,
      total_quantity: tier.total_quantity || tier.initial_quantity || 100,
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
        setTiers((prev) =>
          prev.map((t) => (t.id === tierEditId ? { ...t, ...payload, ...(res?.tier || {}) } : t))
        );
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
      notify(`Đã xóa hạng vé "${deleteTarget.name}"!`);
      setTiers((prev) => prev.filter((t) => t.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      notify(`Không thể xóa hạng vé: ${err.message}`, 'error');
    }
  };

  return (
    <div className="stack">
      {/* Event Selector Toolbar (when rendered standalone) */}
      <EventSelectorBar
        id="tierEvSelect"
        selectedEventId={selectedEventId}
        events={events}
        onSelectEvent={onSelectEvent}
        hide={hideEventSelector}
      />

      {/* Tiers List */}
      <section className="card">
        <div className="flex justify-between items-center mb-md flex-wrap gap-sm">
          <div>
            <h2 className="panel-title mb-0">{t('organizer.tab_tiers', 'Cấu Hình Hạng Vé')} ({tiers.length})</h2>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
            + Thêm Hạng Vé Mới
          </button>
        </div>

        {loadingTiers ? (
          <div className="loading-state p-lg text-center text-muted">Đang tải danh sách hạng vé...</div>
        ) : tiers.length === 0 ? (
          <div className="empty-state p-xl text-center">
            <p className="muted mb-sm">{t('organizer.no_tiers', 'Chưa có hạng vé nào được cấu hình cho sự kiện này.')}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
              + Tạo Hạng Vé Đầu Tiên
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Tên hạng vé</th>
                  <th>Phân loại</th>
                  <th>Giá vé</th>
                  <th>Số lượng</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {tiers.map((t) => {
                  const tierPrice = t.price || 0;
                  const capacity = t.total_quantity || t.initial_quantity || 0;
                  return (
                    <tr key={t.id}>
                      <td>
                        <strong>{t.name || t.title}</strong>
                      </td>
                      <td>
                        <span className="text-sm text-slate-600 dark:text-slate-400">{tierPrice === 0 ? 'Miễn phí' : 'Trả phí'}</span>
                      </td>
                      <td>
                        <strong>{money(tierPrice)}</strong>
                      </td>
                      <td>{capacity} vé</td>
                      <td>
                        <div className="table-actions justify-end">
                          <button
                            type="button"
                            className="btn btn-xs btn-secondary"
                            onClick={() => handleEditTier(t)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-danger"
                            onClick={() => setDeleteTarget(t)}
                          >
                            Xóa
                          </button>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </section>

      {/* Tier Create/Edit Modal */}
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
            <button
              type="button"
              className="btn btn-secondary"
              onClick={() => setShowModal(false)}
              disabled={submitting}
            >
              Hủy
            </button>
            <button
              type="submit"
              className="btn btn-primary"
              disabled={submitting || loadingTiers}
            >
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

      {/* Delete Confirmation Modal */}
      <ConfirmModal
        isOpen={Boolean(deleteTarget)}
        onClose={() => setDeleteTarget(null)}
        onConfirm={confirmDelete}
        title="Xác nhận xóa hạng vé"
        message={`Bạn có chắc chắn muốn xóa hạng vé "${deleteTarget?.name}"? Thao tác này sẽ bị chặn nếu hạng vé đã có người đặt mua.`}
        isDanger={true}
      />
    </div>
  );
};

export default OrganizerTiersTab;
