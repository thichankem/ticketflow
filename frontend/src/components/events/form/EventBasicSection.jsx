import React from 'react';
import { SearchableProvinceSelect } from '../../common/SearchableProvinceSelect';

/**
 * EventBasicSection Component
 * Renders basic event metadata fields: title, category, publication status,
 * province, venue location, start date, end date, and summary description.
 *
 * @param {Object} props
 * @param {Object} props.formData - Form state object
 * @param {Function} props.onChange - Form change handler
 * @param {Array} props.provinces - Available province options
 * @param {boolean} props.isEditing - Whether editing an existing event
 * @param {boolean} props.saving - Form submission pending state
 */
export const EventBasicSection = ({
  formData,
  onChange,
  provinces = [],
  isEditing = false,
  saving = false,
}) => {
  return (
    <div className="card mb-lg p-lg">
      <h2 className="card-title text-lg font-bold mb-md">1. Thông tin cơ bản</h2>
      <div className="grid grid-2 gap-md">
        <div className="form-group">
          <label htmlFor="event-title-input" className="form-label required">
            Tên sự kiện
          </label>
          <input
            id="event-title-input"
            type="text"
            name="title"
            className="input"
            value={formData.title}
            onChange={onChange}
            placeholder="Nhập tên sự kiện"
            required
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label htmlFor="event-category-select" className="form-label">
            Thể loại sự kiện
          </label>
          <select
            id="event-category-select"
            name="category"
            className="select"
            value={formData.category}
            onChange={onChange}
            disabled={saving}
          >
            <option value="Tech">Công nghệ & Kỹ thuật (Tech)</option>
            <option value="Music">Âm nhạc & Lễ hội (Music)</option>
            <option value="Business">Kinh doanh & Khởi nghiệp (Business)</option>
            <option value="Art">Nghệ thuật & Thiết kế (Art)</option>
            <option value="Sports">Thể thao & Sức khỏe (Sports)</option>
            <option value="Workshop">Workshop & Đào tạo</option>
            <option value="Other">Khác</option>
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="event-status-select" className="form-label">
            Trạng thái phát hành
          </label>
          <select
            id="event-status-select"
            name="status"
            className="select"
            value={formData.status}
            onChange={onChange}
            disabled={saving}
          >
            <option value="LIVE">Mở bán công khai (LIVE)</option>
            <option value="DRAFT">Lưu bản nháp (DRAFT)</option>
            {isEditing && (
              <option value="PAUSED">Tạm ngưng nhận đăng ký (PAUSED)</option>
            )}
          </select>
        </div>

        <div className="form-group">
          <label htmlFor="event-province-select" className="form-label required">
            1. Tỉnh / Thành phố tổ chức
          </label>
          <SearchableProvinceSelect
            id="event-province-select"
            name="province"
            value={formData.province}
            onChange={onChange}
            disabled={saving}
            required={true}
            placeholder="Chọn tỉnh / thành phố..."
            ariaLabel="Tỉnh hoặc Thành phố tổ chức sự kiện"
            includeIcon={true}
            className="w-full"
          />
          <span className="text-xs text-muted mt-1 block">
            Hiển thị gọn tên thành phố ở trang chủ &amp; hỗ trợ lọc tìm kiếm theo khu vực.
          </span>
        </div>

        <div className="form-group col-span-2">
          <div className="grid grid-2 gap-md">
            <div className="form-group">
              <label htmlFor="event-venue-input" className="form-label required">
                2. Tên địa điểm / Trung tâm / Nhà hát
              </label>
              <input
                id="event-venue-input"
                type="text"
                name="venue_name"
                className="input"
                value={formData.venue_name || ''}
                onChange={onChange}
                placeholder="VD: Nhà hát Thành phố, SECC Quận 7, NCC Mỹ Đình..."
                required={!formData.is_online}
                disabled={saving}
              />
            </div>

            <div className="form-group">
              <label htmlFor="event-location-input" className="form-label required">
                Địa chỉ chi tiết (Số nhà, Đường, Quận/Huyện)
              </label>
              <input
                id="event-location-input"
                type="text"
                name="location"
                className="input"
                value={formData.location}
                onChange={onChange}
                placeholder="VD: 799 Nguyễn Văn Linh, Tân Phú, Quận 7"
                required={!formData.is_online}
                disabled={saving}
              />
            </div>
          </div>

          <div className="form-group mt-sm">
            <label htmlFor="event-checkin-note-input" className="form-label">
              Hướng dẫn cổng check-in / Gửi xe (chỉ hiển thị trong trang chi tiết)
            </label>
            <input
              id="event-checkin-note-input"
              type="text"
              name="checkin_note"
              className="input"
              value={formData.checkin_note || ''}
              onChange={onChange}
              placeholder="VD: Vào cổng A, gửi xe hầm B1, mở cửa check-in trước giờ diễn 45 phút..."
              disabled={saving}
            />
          </div>
        </div>

        <div className="form-group">
          <label htmlFor="event-start-date-input" className="form-label">
            Thời gian bắt đầu
          </label>
          <input
            id="event-start-date-input"
            type="datetime-local"
            name="start_date"
            className="input"
            value={formData.start_date}
            onChange={onChange}
            disabled={saving}
          />
        </div>

        <div className="form-group">
          <label htmlFor="event-end-date-input" className="form-label">
            Thời gian kết thúc
          </label>
          <input
            id="event-end-date-input"
            type="datetime-local"
            name="end_date"
            className="input"
            value={formData.end_date}
            onChange={onChange}
            disabled={saving}
          />
        </div>
      </div>

      <div className="form-group mt-md">
        <label
          htmlFor="event-description-textarea"
          className="form-label font-semibold"
        >
          Mô tả ngắn tóm tắt
        </label>
        <textarea
          id="event-description-textarea"
          name="description"
          className="input textarea"
          rows="2"
          value={formData.description}
          onChange={onChange}
          placeholder="Nhập mô tả ngắn..."
          disabled={saving}
        />
      </div>
    </div>
  );
};

export default EventBasicSection;
