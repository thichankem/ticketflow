import React, { useState, useEffect } from 'react';
import { EventBasicSection } from './form/EventBasicSection';
import { EventBlocksSection } from './form/EventBlocksSection';
import { EventMediaSection } from './form/EventMediaSection';
import { EventTiersSection } from './form/EventTiersSection';
import { useToast } from '../../context/ToastContext';
import { matchProvince } from '../../utils/location';
import { DEFAULT_EVENT_BLOCKS, useContentBlocks } from '../../utils/blocks';

function toLocalDateTimeInput(value) {
  if (!value) return '';
  const d = new Date(value);
  if (isNaN(d.getTime())) return '';
  const pad = (n) => String(n).padStart(2, '0');
  return `${d.getFullYear()}-${pad(d.getMonth() + 1)}-${pad(d.getDate())}T${pad(d.getHours())}:${pad(d.getMinutes())}`;
}

/**
 * Validates that an event date range has valid chronologically ordered start and end timestamps.
 *
 * @param {string} startDate - ISO or datetime-local formatted start date string
 * @param {string} endDate - ISO or datetime-local formatted end date string
 * @returns {{ valid: boolean, error?: string }} Validation outcome with localized message
 */
export function validateEventDateRange(startDate, endDate) {
  if (!startDate || !endDate) {
    return { valid: false, error: 'Start and end date are required' };
  }
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) {
    return { valid: false, error: 'Định dạng thời gian không hợp lệ.' };
  }
  if (end.getTime() < start.getTime()) {
    return {
      valid: false,
      error: 'Thời gian kết thúc sự kiện phải diễn ra sau hoặc cùng lúc với thời gian bắt đầu.',
    };
  }
  return { valid: true };
}

/**
 * EventForm Component
 * Orchestrates event creation and modification workflows across modular sections:
 * Basic Info, Dynamic Blocks, Media Covers, Refund Policies, and Ticket Tiers.
 *
 * @param {Object} props
 * @param {Object} [props.initialData=null] - Preloaded event entity for editing
 * @param {number|string} [props.eventId=null] - Target event identifier
 * @param {Function} props.onSave - Callback invoked on successful validation with clean payload
 * @param {Function} props.onCancel - Callback invoked when the user cancels editing
 * @param {boolean} [props.includeTiers=false] - Whether to include initial ticket tier setup
 */
export const EventForm = ({
  initialData = null,
  eventId = null,
  onSave,
  onCancel,
  includeTiers = false,
}) => {
  const isEditing = Boolean(eventId || initialData?.id);
  const toast = useToast();

  const [formData, setFormData] = useState({
    title: '',
    category: 'Tech',
    status: 'LIVE',
    venue_name: '',
    location: '',
    checkin_note: '',
    province: 'TP. Hồ Chí Minh',
    is_online: false,
    online_url: '',
    start_date: '',
    end_date: '',
    description: '',
    banner: '',
    cover: '',
    allow_refunds: true,
    refund_max_days: 7,
    refund_min_days_before_event: 3,
    refund_policy_type: 'STANDARD',
    blocks: [],
    pdf_attachments: [],
  });

  const [ticketTiers, setTicketTiers] = useState([
    {
      id: 't1',
      name: 'Vé tiêu chuẩn',
      type: 'PAID',
      price: 150000,
      total_quantity: 100,
      min_per_order: 1,
      max_per_order: 5,
    },
  ]);

  const [saving, setSaving] = useState(false);
  const [errorNotice, setErrorNotice] = useState(null);

  useEffect(() => {
    if (!initialData) return;

    let rawBlocks =
      initialData.blocks ||
      initialData.blog_blocks ||
      initialData.location_details?.blog_blocks ||
      [];
    if (!Array.isArray(rawBlocks)) {
      rawBlocks = [];
    }

    // Convert external schedule array to a schedule block if not already present
    if (
      initialData.schedule &&
      Array.isArray(initialData.schedule) &&
      initialData.schedule.length > 0 &&
      !rawBlocks.some((b) => b.type === 'schedule' || b.type === 'timeline')
    ) {
      rawBlocks = [
        ...rawBlocks,
        {
          id: `sch_${Date.now()}`,
          type: 'schedule',
          title: 'Lịch trình chi tiết (Agenda)',
          items: initialData.schedule.map((it, idx) => ({
            id: `item_${idx}`,
            time: it.time || '',
            title: it.title || '',
            desc: it.desc || it.description || '',
          })),
        },
      ];
    }

    const normalizedBlocks = rawBlocks.map((b, idx) => ({
      id: b.id || `block_${Date.now()}_${idx}`,
      type:
        b.type === 'schedule' || b.type === 'timeline'
          ? 'schedule'
          : b.type === 'media' || b.type === 'image' || b.media_url || b.url
          ? 'media'
          : 'paragraph',
      title: b.title || '',
      content: b.content || b.text || '',
      text: b.text || b.content || '',
      url: b.url || b.media_url || '',
      media_url: b.media_url || b.url || '',
      caption: b.caption || '',
      items: Array.isArray(b.items)
        ? b.items.map((it, iIdx) => ({
            id: it.id || `item_${iIdx}`,
            time: it.time || '',
            title: it.title || '',
            desc: it.desc || it.description || '',
          }))
        : [],
    }));

    const finalInitialBlocks =
      normalizedBlocks.length > 0 ? normalizedBlocks : DEFAULT_EVENT_BLOCKS;

    const resolvedProv =
      matchProvince(initialData.province || initialData.location_name || initialData.location || initialData.province_code)?.name ||
      initialData.province ||
      'TP. Hồ Chí Minh';

    const locDetailsObj =
      typeof initialData.location_details === 'object' && initialData.location_details !== null
        ? initialData.location_details
        : {};
    const resolvedVenue =
      initialData.venue_name ||
      locDetailsObj.venue_name ||
      initialData.location_name ||
      '';
    const resolvedStreet =
      initialData.street_address ||
      locDetailsObj.street_address ||
      initialData.location ||
      '';

    setFormData({
      title: initialData.title || '',
      category: initialData.category || 'Tech',
      status: initialData.status || 'LIVE',
      venue_name: resolvedVenue,
      location: resolvedStreet,
      checkin_note: initialData.checkin_note || locDetailsObj.checkin_note || '',
      province: resolvedProv,
      is_online: Boolean(initialData.is_online),
      online_url: initialData.online_url || '',
      start_date: toLocalDateTimeInput(initialData.start_date || initialData.starts_at),
      end_date: toLocalDateTimeInput(initialData.end_date || initialData.ends_at),
      description: initialData.description || '',
      banner:
        initialData.banner ||
        initialData.banner_url ||
        initialData.cover ||
        '',
      cover: initialData.cover || initialData.image_url || '',
      allow_refunds:
        initialData.allow_refunds !== undefined
          ? initialData.allow_refunds
          : true,
      refund_max_days: initialData.refund_max_days || 7,
      refund_min_days_before_event:
        initialData.refund_min_days_before_event || 3,
      refund_policy_type: initialData.refund_policy_type || 'STANDARD',
      blocks: finalInitialBlocks,
      pdf_attachments: initialData.pdf_attachments || [],
    });
  }, [initialData]);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const {
    addBlock, removeBlock, moveBlock, updateBlock,
    addScheduleItem, updateScheduleItem, removeScheduleItem,
  } = useContentBlocks(setFormData);

  // Ticket tier handlers
  const handleAddTier = () => {
    setTicketTiers((prev) => [
      ...prev,
      {
        id: `t_${Date.now()}`,
        name: '',
        type: 'PAID',
        price: 200000,
        total_quantity: 50,
        min_per_order: 1,
        max_per_order: 5,
      },
    ]);
  };

  const handleUpdateTier = (id, field, value) => {
    setTicketTiers((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const updated = { ...t, [field]: value };
        if (field === 'type' && value === 'FREE') updated.price = 0;
        return updated;
      })
    );
  };

  const handleRemoveTier = (id) => {
    setTicketTiers((prev) => prev.filter((t) => t.id !== id));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (saving) return;
    if (!formData.title.trim()) {
      setErrorNotice('Vui lòng nhập tên sự kiện.');
      toast.warning('Vui lòng nhập tên sự kiện.', 'Thông tin sự kiện');
      return;
    }

    if (formData.start_date && formData.end_date) {
      const dateCheck = validateEventDateRange(
        formData.start_date,
        formData.end_date
      );
      if (!dateCheck.valid) {
        setErrorNotice(dateCheck.error);
        toast.warning(dateCheck.error, 'Thời gian sự kiện');
        return;
      }
    }

    // Validation: Province must be one of the 34 valid provinces
    const matchedProv = matchProvince(formData.province);

    if (!matchedProv) {
      setErrorNotice('Vị trí tổ chức bắt buộc phải chọn là một trong 34 tỉnh thành chuẩn hóa của hệ thống.');
      toast.warning('Vị trí tổ chức bắt buộc phải chọn là một trong 34 tỉnh thành chuẩn hóa của hệ thống.', 'Địa điểm');
      return;
    }

    setSaving(true);
    setErrorNotice(null);

    try {
      const firstTextBlock = (formData.blocks || []).find(
        (b) => b.type === 'paragraph' || b.type === 'text'
      );
      const finalDescription =
        formData.description?.trim() ||
        firstTextBlock?.content?.trim() ||
        firstTextBlock?.text?.trim() ||
        '';

      const finalProvince = matchedProv.name;
      const venueName = formData.venue_name?.trim() || '';
      const rawLoc = formData.location?.trim() || '';
      const checkinNote = formData.checkin_note?.trim() || '';

      let combinedLocation = rawLoc;
      if (venueName && rawLoc && !rawLoc.toLowerCase().includes(venueName.toLowerCase())) {
        combinedLocation = `${venueName} — ${rawLoc}`;
      } else if (!combinedLocation && venueName) {
        combinedLocation = venueName;
      }
      const finalLocation = combinedLocation
        ? (combinedLocation.includes(finalProvince) ? combinedLocation : `${combinedLocation}, ${finalProvince}`)
        : finalProvince;

      const payload = {
        ...formData,
        province: finalProvince,
        province_code: matchedProv.code,
        venue_name: venueName || undefined,
        location: finalLocation,
        location_name: venueName || finalLocation,
        street_address: rawLoc || finalLocation,
        checkin_note: checkinNote || undefined,
        location_details: {
          venue: venueName || finalLocation,
          venue_name: venueName || finalLocation,
          location_name: venueName || finalLocation,
          street_address: rawLoc || finalLocation,
          checkin_note: checkinNote,
          province_code: matchedProv.code,
          province_name: finalProvince,
          map_query: finalLocation,
        },
        description: finalDescription,
        blocks: formData.blocks || [],
        blog_blocks: formData.blocks || [],
        ...(includeTiers
          ? {
              ticket_tiers: ticketTiers.map((t) => ({
                name: t.name.trim(),
                type: t.type,
                price: t.type === 'FREE' ? 0 : Number(t.price || 0),
                total_quantity: Number(t.total_quantity || 100),
                min_per_order: Number(t.min_per_order || 1),
                max_per_order: Number(t.max_per_order || 10),
              })),
            }
          : {}),
      };

      if (onSave) {
        await onSave(payload, eventId);
      }
    } catch (err) {
      setErrorNotice(err.message || 'Lỗi lưu thông tin sự kiện.');
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="event-form-container">
      {errorNotice && (
        <div className="alert alert-danger mb-md">
          <span>{errorNotice}</span>
        </div>
      )}

      {/* 1. Basic Information */}
      <EventBasicSection
        formData={formData}
        onChange={handleChange}
        isEditing={isEditing}
        saving={saving}
      />

      {/* 2. Dynamic Content Blocks */}
      <EventBlocksSection
        blocks={formData.blocks}
        onAddBlock={addBlock}
        onRemoveBlock={removeBlock}
        onMoveBlock={moveBlock}
        onUpdateBlock={updateBlock}
        onAddScheduleItem={addScheduleItem}
        onUpdateScheduleItem={updateScheduleItem}
        onRemoveScheduleItem={removeScheduleItem}
        eventId={eventId}
        saving={saving}
      />

      {/* 3. Media Covers & Banners (via ImageUploader inside EventMediaSection) */}
      <EventMediaSection
        cover={formData.cover}
        banner={formData.banner}
        onCoverChange={(url) =>
          setFormData((prev) => ({ ...prev, cover: url }))
        }
        onBannerChange={(url) =>
          setFormData((prev) => ({ ...prev, banner: url }))
        }
        eventId={eventId}
      />

      {/* 4. Optional Initial Ticket Tiers */}
      {includeTiers && (
        <EventTiersSection
          tiers={ticketTiers}
          onAddTier={handleAddTier}
          onUpdateTier={handleUpdateTier}
          onRemoveTier={handleRemoveTier}
          saving={saving}
        />
      )}

      {/* Form Action Buttons */}
      <div className="flex justify-end gap-sm mt-xl pt-md border-t">
        {onCancel && (
          <button
            type="button"
            className="btn btn-secondary"
            onClick={onCancel}
            disabled={saving}
          >
            Hủy bỏ
          </button>
        )}
        <button
          type="submit"
          className="btn btn-primary min-w-[140px] flex items-center justify-center gap-2"
          disabled={saving}
        >
          {saving ? (
            <>
              <span className="spinner spinner-sm" aria-hidden="true" />
              <span>Đang lưu...</span>
            </>
          ) : (
            <span>{isEditing ? 'Cập nhật sự kiện' : 'Tạo sự kiện'}</span>
          )}
        </button>
      </div>
    </form>
  );
};

export default EventForm;
