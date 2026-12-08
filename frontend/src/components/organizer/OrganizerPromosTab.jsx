import React, { useState, useEffect } from 'react';
import { api } from '../../services/api';
import { useLanguage } from '../../context/LanguageContext';
import { formatDate } from '../../utils/display';
import { Modal } from '../Modal';
import { ConfirmModal } from '../common/ConfirmModal';
import { EventSelectorBar } from '../common/FormControls';

const getDefaultExpiryDate = () => {
  const d = new Date();
  d.setDate(d.getDate() + 30);
  return d.toISOString().split('T')[0];
};

export const OrganizerPromosTab = ({ selectedEventId, events = [], onSelectEvent, notify, hideEventSelector = false }) => {
  const { t } = useLanguage();
  const [promos, setPromos] = useState([]);
  const [loadingPromos, setLoadingPromos] = useState(false);
  const [showModal, setShowModal] = useState(false);
  const [promoEditId, setPromoEditId] = useState(null);
  const [deleteTarget, setDeleteTarget] = useState(null);
  const [submitting, setSubmitting] = useState(false);

  const [formData, setFormData] = useState({
    code: '',
    discount_type: 'PERCENTAGE',
    discount: '20',
    max_uses: '100',
    expires_at: getDefaultExpiryDate(),
  });

  const loadPromos = async (eventId) => {
    if (!eventId) return;
    setLoadingPromos(true);
    try {
      const res = await api.events.getPromos(eventId);
      const list = Array.isArray(res) ? res : res?.promos || [];
      setPromos(list);
    } catch (err) {
      console.warn('Could not load promos:', err.message);
      setPromos([]);
    } finally {
      setLoadingPromos(false);
    }
  };

  useEffect(() => {
    if (selectedEventId) {
      loadPromos(selectedEventId);
    }
  }, [selectedEventId]);

  const handleOpenCreate = () => {
    setPromoEditId(null);
    setFormData({
      code: '',
      discount_type: 'PERCENTAGE',
      discount: '20',
      max_uses: '100',
      expires_at: getDefaultExpiryDate(),
    });
    setShowModal(true);
  };

  const handleEditPromo = (promo) => {
    setPromoEditId(promo.id);
    const existingDate = promo.expires_at || promo.expiry;
    setFormData({
      code: promo.code || '',
      discount_type: promo.discount_type || 'PERCENTAGE',
      discount: String(promo.discount ?? promo.discount_amount ?? 20),
      max_uses: promo.max_uses ? String(promo.max_uses) : '100',
      expires_at: existingDate
        ? (typeof existingDate === 'string' ? existingDate.split('T')[0] : new Date(existingDate).toISOString().split('T')[0])
        : getDefaultExpiryDate(),
    });
    setShowModal(true);
  };

  const handleSavePromo = async (e) => {
    e.preventDefault();
    if (!selectedEventId || submitting) return;
    if (!formData.expires_at) {
      notify('Vui lòng chọn ngày hết hạn cho mã giảm giá.', 'warning');
      return;
    }
    try {
      setSubmitting(true);
      const payload = {
        code: formData.code.toUpperCase().trim(),
        discount_type: formData.discount_type,
        discount: parseFloat(formData.discount),
        discount_amount: parseFloat(formData.discount),
        max_uses: parseInt(formData.max_uses, 10),
        expires_at: new Date(formData.expires_at).toISOString(),
      };

      if (promoEditId) {
        const res = await api.events.updatePromo(selectedEventId, promoEditId, payload);
        notify(`Mã giảm giá "${payload.code}" đã được cập nhật!`);
        setPromos((prev) =>
          prev.map((p) => (p.id === promoEditId ? { ...p, ...payload, ...(res?.promo || {}) } : p))
        );
      } else {
        const res = await api.events.createPromo(selectedEventId, payload);
        const created = res?.promo || { id: Date.now(), ...payload };
        notify(`Đã tạo mã giảm giá "${created.code}"!`);
        setPromos((prev) => [...prev, created]);
      }

      setShowModal(false);
    } catch (err) {
      notify(`Lỗi lưu mã giảm giá: ${err.message}`, 'error');
    } finally {
      setSubmitting(false);
    }
  };

  const confirmDelete = async () => {
    if (!deleteTarget || !selectedEventId) return;
    try {
      await api.events.deletePromo(selectedEventId, deleteTarget.id);
      notify(`Đã xóa mã giảm giá "${deleteTarget.code}"!`);
      setPromos((prev) => prev.filter((p) => p.id !== deleteTarget.id));
      setDeleteTarget(null);
    } catch (err) {
      notify(`Không thể xóa mã: ${err.message}`, 'error');
    }
  };

  return (
    <div className="stack">
      {/* Event Selector Toolbar (when rendered standalone) */}
      <EventSelectorBar
        id="promoEvSelect"
        selectedEventId={selectedEventId}
        events={events}
        onSelectEvent={onSelectEvent}
        hide={hideEventSelector}
      />

      {/* Promos List */}
      <section className="card">
        <div className="flex justify-between items-center mb-md flex-wrap gap-sm">
          <div>
            <h2 className="panel-title mb-0">{t('organizer.tab_promos', 'Mã Giảm Giá & Voucher')} ({promos.length})</h2>
          </div>
          <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
            + Thêm Mã Giảm Giá
          </button>
        </div>

        {loadingPromos ? (
          <div className="loading-state p-lg text-center text-muted">Đang tải danh sách mã giảm giá...</div>
        ) : promos.length === 0 ? (
          <div className="empty-state p-xl text-center">
            <p className="muted mb-sm">{t('organizer.no_promos', 'Chưa có mã giảm giá nào cho sự kiện này.')}</p>
            <button type="button" className="btn btn-primary btn-sm" onClick={handleOpenCreate}>
              + Tạo Mã Đầu Tiên
            </button>
          </div>
        ) : (
          <div className="table-responsive">
            <table className="data-table">
              <thead>
                <tr>
                  <th>Mã Voucher</th>
                  <th>Loại chiết khấu</th>
                  <th>Mức giảm</th>
                  <th>Lượt sử dụng</th>
                  <th>Hạn dùng</th>
                  <th className="text-right">Thao tác</th>
                </tr>
              </thead>
              <tbody>
                {promos.map((p) => {
                  const used = p.used_count || 0;
                  const max = p.max_uses || '∞';
                  return (
                    <tr key={p.id}>
                      <td>
                        <code className="font-mono font-semibold text-sm">{p.code}</code>
                      </td>
                      <td>
                        <span className="text-sm text-slate-600 dark:text-slate-400">
                          {p.discount_type === 'FIXED' ? 'Số tiền cố định' : 'Phần trăm (%)'}
                        </span>
                      </td>
                      <td>
                        <strong>
                          {p.discount_type === 'FIXED'
                            ? `${Number(p.discount || p.discount_amount || 0).toLocaleString()} VNĐ`
                            : `${p.discount || p.discount_amount || 0}%`}
                        </strong>
                      </td>
                      <td>
                        {used} / {max}
                      </td>
                      <td className="text-sm">
                        <span className="font-semibold text-foreground">
                          {formatDate(p.expires_at || p.expiry || getDefaultExpiryDate())}
                        </span>
                      </td>
                      <td>
                        <div className="table-actions justify-end">
                          <button
                            type="button"
                            className="btn btn-xs btn-secondary"
                            onClick={() => handleEditPromo(p)}
                          >
                            Sửa
                          </button>
                          <button
                            type="button"
                            className="btn btn-xs btn-danger"
                            onClick={() => setDeleteTarget(p)}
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

      {/* Promo Create/Edit Modal */}
      <Modal
        isOpen={showModal}
        onClose={() => { if (!submitting) setShowModal(false); }}
        title={promoEditId ? 'Chỉnh Sửa Mã Giảm Giá' : 'Tạo Mã Giảm Giá Mới'}
      >
        <form onSubmit={handleSavePromo} className="stack">
          <div className="form-group">
            <label htmlFor="promo-code-input" className="form-label required">Mã Voucher</label>
            <input
              id="promo-code-input"
              type="text"
              className="input uppercase"
              value={formData.code}
              onChange={(e) => setFormData((p) => ({ ...p, code: e.target.value.toUpperCase() }))}
              placeholder="VD: TECHSALE20, EARLYBIRD"
              required
              disabled={submitting}
            />
          </div>

          <div className="grid grid-2 gap-sm">
            <div className="form-group">
              <label htmlFor="promo-discount-type" className="form-label">Loại chiết khấu</label>
              <select
                id="promo-discount-type"
                className="select"
                value={formData.discount_type}
                onChange={(e) => setFormData((p) => ({ ...p, discount_type: e.target.value }))}
                disabled={submitting}
              >
                <option value="PERCENTAGE">Theo phần trăm (%)</option>
                <option value="FIXED">Số tiền cố định (VNĐ)</option>
              </select>
            </div>

            <div className="form-group">
              <label htmlFor="promo-discount-value" className="form-label required">
                {formData.discount_type === 'PERCENTAGE' ? 'Mức giảm (%)' : 'Số tiền giảm (VNĐ)'}
              </label>
              <input
                id="promo-discount-value"
                type="number"
                className="input"
                placeholder={formData.discount_type === 'PERCENTAGE' ? 'VD: 20' : 'VD: 50000'}
                value={formData.discount}
                onChange={(e) => setFormData((p) => ({ ...p, discount: e.target.value }))}
                min="1"
                max={formData.discount_type === 'PERCENTAGE' ? 100 : undefined}
                required
                disabled={submitting}
              />
            </div>
          </div>

          <div className="grid grid-2 gap-sm">
            <div className="form-group">
              <label htmlFor="promo-max-uses" className="form-label required">Số lượt dùng tối đa</label>
              <input
                id="promo-max-uses"
                type="number"
                className="input"
                placeholder="VD: 100"
                value={formData.max_uses}
                onChange={(e) => setFormData((p) => ({ ...p, max_uses: e.target.value }))}
                min="1"
                required
                disabled={submitting}
              />
            </div>

            <div className="form-group">
              <label htmlFor="promo-expires-at" className="form-label required">Ngày hết hạn</label>
              <input
                id="promo-expires-at"
                type="date"
                className="input"
                placeholder="YYYY-MM-DD"
                value={formData.expires_at}
                min={new Date().toISOString().split('T')[0]}
                onChange={(e) => setFormData((p) => ({ ...p, expires_at: e.target.value }))}
                required
                disabled={submitting}
              />
              <span className="text-xs text-muted mt-1 block">
                Mã giảm giá bắt buộc phải có ngày hết hạn để đảm bảo kiểm soát chiến dịch.
              </span>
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
              disabled={submitting || loadingPromos}
            >
              {submitting ? (
                <span className="flex items-center gap-2">
                  <span className="spinner spinner-sm" aria-hidden="true" />
                  <span>Đang lưu...</span>
                </span>
              ) : promoEditId ? (
                'Cập Nhật Mã'
              ) : (
                'Tạo Mã Giảm Giá'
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
        title="Xác nhận xóa mã giảm giá"
        message={`Bạn có chắc chắn muốn xóa mã voucher "${deleteTarget?.code}" không?`}
        isDanger={true}
      />
    </div>
  );
};

export default OrganizerPromosTab;
