import React from 'react';
import { ImageUploader } from '../../ImageUploader';
import { Icon } from '../../ui/Icon';

/**
 * EventBlocksSection Component
 * Manages rich dynamic content blocks for an event:
 * - Paragraph blocks (Rich descriptive text)
 * - Schedule / Timeline blocks (Agenda with time, title, description)
 * - Media blocks (Images, diagrams, seat maps with captions)
 *
 * @param {Object} props
 * @param {Array} props.blocks - Array of block items
 * @param {Function} props.onAddBlock - Callback to append a new block type
 * @param {Function} props.onRemoveBlock - Callback to delete a block by id
 * @param {Function} props.onMoveBlock - Callback to reorder block by index delta
 * @param {Function} props.onUpdateBlock - Callback to update block field value
 * @param {Function} props.onAddScheduleItem - Callback to add schedule milestone
 * @param {Function} props.onUpdateScheduleItem - Callback to update schedule milestone
 * @param {Function} props.onRemoveScheduleItem - Callback to delete schedule milestone
 * @param {number|string} [props.eventId] - Event ID for image upload association
 * @param {boolean} [props.saving=false] - Whether form is currently saving
 */
const ADD_BLOCK_TYPES = [
  ['paragraph', 'plus', 'Đoạn văn bản'],
  ['schedule', 'clock', 'Đoạn lịch trình'],
  ['media', 'image', 'Đoạn ảnh / Sơ đồ'],
  ['pdf', 'file', 'Tệp PDF'],
];

const BLOCK_TYPE_META = {
  schedule: ['clock', 'text-amber-500', 'Đoạn Lịch Trình (Mốc thời gian - Agenda)'],
  timeline: ['clock', 'text-amber-500', 'Đoạn Lịch Trình (Mốc thời gian - Agenda)'],
  media: ['image', 'text-blue-500', 'Đoạn Hình Ảnh / Sơ Đồ'],
  image: ['image', 'text-blue-500', 'Đoạn Hình Ảnh / Sơ Đồ'],
  pdf: ['file', 'text-red-500', 'Tài Liệu / Tệp Đính Kèm (PDF)'],
  default: ['file-text', 'text-emerald-500', 'Đoạn Văn Bản'],
};

export const EventBlocksSection = ({
  blocks = [],
  onAddBlock,
  onRemoveBlock,
  onMoveBlock,
  onUpdateBlock,
  onAddScheduleItem,
  onUpdateScheduleItem,
  onRemoveScheduleItem,
  eventId = null,
  saving = false,
  title = '2. Nội dung & Lịch trình chi tiết',
}) => (
    <div
      className="card mb-lg p-lg border-2"
      style={{ borderColor: 'var(--primary, #0f766e)' }}
    >
      <div className="flex justify-between items-center mb-md flex-wrap gap-sm border-b pb-sm">
        <div>
          <h2 className="card-title text-lg font-bold m-0 flex items-center gap-2 text-primary">
            <Icon name="layers" size="sm" ariaHidden />
            <span>{title}</span>
          </h2>
        </div>
      </div>

      {/* Blocks List */}
      {!blocks || blocks.length === 0 ? (
        <div className="p-lg text-center border-dashed rounded-lg bg-slate-50 dark:bg-slate-900/50 text-muted">
          <p className="text-sm m-0 mb-md font-semibold">
            Chưa có đoạn nội dung nào.
          </p>
          <div className="flex justify-center gap-xs flex-wrap">
            {ADD_BLOCK_TYPES.map(([type, icon, label]) => (
              <button
                key={type}
                type="button"
                className="btn btn-secondary btn-sm flex items-center gap-1"
                onClick={() => onAddBlock(type)}
                disabled={saving}
              >
                <Icon name={icon} size="xs" ariaHidden />
                <span>+ {label === 'Tệp PDF' ? 'Thêm tệp PDF' : `Thêm ${label.charAt(0).toLowerCase()}${label.slice(1)}`}</span>
              </button>
            ))}
          </div>
        </div>
      ) : (
        <div className="space-y-md">
          {blocks.map((block, bIdx) => {
            const [typeIcon, typeClass, typeLabel] = BLOCK_TYPE_META[block.type] || BLOCK_TYPE_META.default;
            return (
            <div
              key={block.id || bIdx}
              className="card p-md border rounded-lg bg-slate-50/60 dark:bg-slate-900/40"
              style={{ borderColor: 'var(--border, #cbd5e1)' }}
            >
              {/* Block Header Toolbar */}
              <div className="flex justify-between items-center mb-sm pb-xs border-b flex-wrap gap-xs">
                <div className="flex items-center gap-2">
                  <span className="font-mono text-xs font-semibold text-slate-500">
                    #{bIdx + 1}
                  </span>
                  <span className="font-semibold text-sm flex items-center gap-1.5">
                    <Icon name={typeIcon} size="xs" ariaHidden className={typeClass} />
                    <span>{typeLabel}</span>
                  </span>
                </div>

                <div className="flex items-center gap-1">
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs inline-flex items-center gap-1"
                    onClick={() => onMoveBlock(bIdx, -1)}
                    disabled={bIdx === 0 || saving}
                    title="Di chuyển đoạn lên trên"
                  >
                    <Icon name="arrow-up" size="xs" ariaHidden />
                    <span>Lên</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-ghost btn-xs inline-flex items-center gap-1"
                    onClick={() => onMoveBlock(bIdx, 1)}
                    disabled={bIdx === blocks.length - 1 || saving}
                    title="Di chuyển đoạn xuống dưới"
                  >
                    <Icon name="arrow-down" size="xs" ariaHidden />
                    <span>Xuống</span>
                  </button>
                  <button
                    type="button"
                    className="btn btn-danger btn-xs ml-1 flex items-center gap-1"
                    onClick={() => onRemoveBlock(block.id)}
                    disabled={saving}
                    title="Xóa đoạn này"
                  >
                    <Icon name="trash" size="xs" ariaHidden />
                    <span>Xóa</span>
                  </button>
                </div>
              </div>

              {/* BLOCK TYPE 1: PARAGRAPH / TEXT */}
              {(block.type === 'paragraph' || block.type === 'text') && (
                <div className="space-y-sm">
                  <div className="form-group">
                    <label className="form-label text-xs font-semibold">
                      Tiêu đề đoạn
                    </label>
                    <input
                      type="text"
                      className="input input-sm"
                      placeholder="Tiêu đề đoạn"
                      value={block.title || ''}
                      onChange={(e) =>
                        onUpdateBlock(block.id, 'title', e.target.value)
                      }
                      disabled={saving}
                    />
                  </div>
                  <div className="form-group">
                    <label className="form-label text-xs font-semibold required">
                      Nội dung văn bản
                    </label>
                    <textarea
                      className="textarea"
                      rows={4}
                      placeholder="Nhập nội dung văn bản..."
                      value={block.content || block.text || ''}
                      onChange={(e) =>
                        onUpdateBlock(block.id, 'content', e.target.value)
                      }
                      disabled={saving}
                    />
                  </div>
                </div>
              )}

              {/* BLOCK TYPE 2: SCHEDULE / TIMELINE */}
              {(block.type === 'schedule' || block.type === 'timeline') && (
                <div className="space-y-md">
                  <div className="form-group">
                    <label className="form-label text-xs font-semibold">
                      Tiêu đề lịch trình
                    </label>
                    <input
                      type="text"
                      className="input input-sm"
                      placeholder="Tiêu đề lịch trình"
                      value={block.title || ''}
                      onChange={(e) =>
                        onUpdateBlock(block.id, 'title', e.target.value)
                      }
                      disabled={saving}
                    />
                  </div>

                  <div>
                    <div className="flex justify-between items-center mb-xs">
                      <label className="text-xs font-semibold text-muted">
                        Các mốc thời gian trong lịch trình (
                        {block.items?.length || 0})
                      </label>
                      <button
                        type="button"
                        className="btn btn-secondary btn-xs flex items-center gap-1"
                        onClick={() => onAddScheduleItem(block.id)}
                        disabled={saving}
                      >
                        <Icon name="plus" size="xs" ariaHidden />
                        <span>+ Thêm mốc thời gian</span>
                      </button>
                    </div>

                    {!block.items || block.items.length === 0 ? (
                      <div className="p-sm text-center border-dashed rounded text-xs text-muted bg-white dark:bg-slate-900">
                        Chưa có mốc thời gian nào.
                      </div>
                    ) : (
                      <div className="space-y-xs">
                        {block.items.map((it, itemIdx) => (
                          <div
                            key={it.id || itemIdx}
                            className="card p-sm border flex flex-col md:flex-row items-start md:items-center gap-sm bg-white dark:bg-slate-900"
                          >
                            <div
                              style={{ minWidth: '140px' }}
                              className="w-full md:w-auto"
                            >
                              <label className="text-xs font-medium text-muted mb-0.5 block">
                                Thời gian
                              </label>
                              <input
                                type="text"
                                className="input input-sm w-full font-mono font-semibold"
                                placeholder="08:30"
                                value={it.time || ''}
                                onChange={(e) =>
                                  onUpdateScheduleItem(
                                    block.id,
                                    it.id,
                                    'time',
                                    e.target.value
                                  )
                                }
                                disabled={saving}
                              />
                            </div>

                            <div className="flex-1 w-full">
                              <label className="text-xs font-medium text-muted mb-0.5 block">
                                Tiêu đề hoạt động
                              </label>
                              <input
                                type="text"
                                className="input input-sm w-full font-semibold"
                                placeholder="Tiêu đề hoạt động"
                                value={it.title || ''}
                                onChange={(e) =>
                                  onUpdateScheduleItem(
                                    block.id,
                                    it.id,
                                    'title',
                                    e.target.value
                                  )
                                }
                                disabled={saving}
                              />
                            </div>

                            <div className="flex-1 w-full">
                              <label className="text-xs font-medium text-muted mb-0.5 block">
                                Mô tả chi tiết
                              </label>
                              <input
                                type="text"
                                className="input input-sm w-full"
                                placeholder="Mô tả chi tiết"
                                value={it.desc || it.description || ''}
                                onChange={(e) =>
                                  onUpdateScheduleItem(
                                    block.id,
                                    it.id,
                                    'desc',
                                    e.target.value
                                  )
                                }
                                disabled={saving}
                              />
                            </div>

                            <button
                              type="button"
                              className="btn btn-ghost btn-sm text-danger md:mt-3"
                              onClick={() =>
                                onRemoveScheduleItem(block.id, it.id)
                              }
                              disabled={saving}
                              title="Xóa mốc thời gian này"
                            >
                              <Icon name="trash" size="xs" ariaHidden />
                            </button>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* Live Timeline Preview inside Form */}
                    {block.items && block.items.length > 0 && (
                      <div className="mt-md p-md rounded-lg border bg-white dark:bg-slate-900 shadow-sm">
                        <div className="text-xs font-semibold text-muted mb-xs flex items-center justify-between">
                          <span className="flex items-center gap-1.5 text-primary">
                            <Icon name="eye" size="xs" ariaHidden />
                            <b>Xem trước lịch trình:</b>
                          </span>
                        </div>
                        <div
                          className="timeline-flow"
                          style={{ marginTop: '0.75rem' }}
                        >
                          {block.items.map((it, itemIdx) => (
                            <div
                              key={it.id || itemIdx}
                              className="timeline-item"
                            >
                              <div className="timeline-time-badge">
                                {it.time || '00:00'}
                              </div>
                              <div className="timeline-body">
                                <h4>{it.title || 'Tiêu đề'}</h4>
                                {(it.desc || it.description) && (
                                  <p>{it.desc || it.description}</p>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}

              {/* BLOCK TYPE 3: MEDIA / IMAGE / SEAT MAP */}
              {(block.type === 'media' || block.type === 'image') && (
                <div className="space-y-sm">
                  <div className="form-group">
                    <label className="form-label text-xs font-semibold">
                      Tiêu đề ảnh / sơ đồ
                    </label>
                    <input
                      type="text"
                      className="input input-sm"
                      placeholder="Tiêu đề ảnh / sơ đồ"
                      value={block.title || ''}
                      onChange={(e) =>
                        onUpdateBlock(block.id, 'title', e.target.value)
                      }
                      disabled={saving}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label text-xs font-semibold">
                      Tải ảnh lên hoặc nhập URL
                    </label>
                    <div className="grid grid-cols-1 md:grid-cols-2 gap-sm items-start">
                      <ImageUploader
                        id={`uploader-${block.id}`}
                        value={block.url || block.media_url || ''}
                        eventId={eventId}
                        mediaType="gallery"
                        aspect="wide"
                        onChange={(url) =>
                          onUpdateBlock(block.id, 'url', url)
                        }
                      />
                      <div className="space-y-xs">
                        <label className="text-xs text-muted block">
                          Đường dẫn hình ảnh:
                        </label>
                        <input
                          type="url"
                          className="input input-sm"
                          placeholder="https://example.com/photo.jpg"
                          value={block.url || block.media_url || ''}
                          onChange={(e) =>
                            onUpdateBlock(block.id, 'url', e.target.value)
                          }
                          disabled={saving}
                        />
                        <label className="text-xs text-muted block mt-2">
                          Chú thích ảnh:
                        </label>
                        <textarea
                          className="textarea text-xs"
                          rows={3}
                          placeholder="Nhập chú thích..."
                          value={block.caption || ''}
                          onChange={(e) =>
                            onUpdateBlock(block.id, 'caption', e.target.value)
                          }
                          disabled={saving}
                        />
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* BLOCK TYPE 4: PDF DOCUMENT ATTACHMENT */}
              {block.type === 'pdf' && (
                <div className="space-y-sm">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-sm">
                    <div className="form-group">
                      <label className="form-label text-xs font-semibold required">
                        Tên tệp / Tiêu đề PDF
                      </label>
                      <input
                        type="text"
                        className="input input-sm"
                        placeholder="Tên tệp PDF"
                        value={block.title || block.filename || ''}
                        onChange={(e) => {
                          onUpdateBlock(block.id, 'title', e.target.value);
                          onUpdateBlock(block.id, 'filename', e.target.value);
                        }}
                        disabled={saving}
                      />
                    </div>
                    <div className="form-group">
                      <label className="form-label text-xs font-semibold">
                        Dung lượng (tùy chọn)
                      </label>
                      <input
                        type="text"
                        className="input input-sm font-mono"
                        placeholder="Dung lượng (VD: 1.5 MB)"
                        value={block.size || ''}
                        onChange={(e) => onUpdateBlock(block.id, 'size', e.target.value)}
                        disabled={saving}
                      />
                    </div>
                  </div>

                  <div className="form-group">
                    <label className="form-label text-xs font-semibold required">
                      Đường dẫn tệp PDF
                    </label>
                    <input
                      type="url"
                      className="input input-sm font-mono"
                      placeholder="https://example.com/document.pdf"
                      value={block.url || block.media_url || ''}
                      onChange={(e) => {
                        onUpdateBlock(block.id, 'url', e.target.value);
                        onUpdateBlock(block.id, 'media_url', e.target.value);
                      }}
                      disabled={saving}
                    />
                  </div>

                  <div className="form-group">
                    <label className="form-label text-xs font-semibold">
                      Mô tả tài liệu
                    </label>
                    <textarea
                      className="textarea text-xs"
                      rows={2}
                      placeholder="Nhập mô tả tài liệu..."
                      value={block.caption || block.desc || block.description || ''}
                      onChange={(e) => {
                        onUpdateBlock(block.id, 'caption', e.target.value);
                        onUpdateBlock(block.id, 'description', e.target.value);
                        onUpdateBlock(block.id, 'desc', e.target.value);
                      }}
                      disabled={saving}
                    />
                  </div>

                  {/* Live Preview for PDF */}
                  {(block.url || block.title) && (
                    <div className="mt-2 p-sm border rounded-lg bg-white dark:bg-slate-900 flex items-center justify-between">
                      <div className="flex items-center gap-2">
                        <Icon name="file" size="md" className="text-red-500" ariaHidden />
                        <div>
                          <div className="font-semibold text-xs text-foreground">
                            {block.title || block.filename || 'Tai-lieu.pdf'}
                            {block.size && <span className="text-muted font-normal ml-2">({block.size})</span>}
                          </div>
                          {(block.caption || block.description) && (
                            <div className="text-xs text-muted">{block.caption || block.description}</div>
                          )}
                        </div>
                      </div>
                      {block.url && (
                        <span className="badge badge-outline text-xs text-primary flex items-center gap-1">
                          <Icon name="external-link" size="xs" ariaHidden />
                          <span>Đã liên kết PDF</span>
                        </span>
                      )}
                    </div>
                  )}
                </div>
              )}
            </div>
            );
          })}

          {/* Bottom Add Block Toolbar */}
          <div className="flex justify-center items-center gap-sm pt-md border-t flex-wrap">
            <span className="text-xs text-muted font-medium">
              Thêm đoạn nội dung khác:
            </span>
            {ADD_BLOCK_TYPES.map(([type, icon, label]) => (
              <button
                key={type}
                type="button"
                className="btn btn-secondary btn-sm flex items-center gap-1"
                onClick={() => onAddBlock(type)}
                disabled={saving}
              >
                <Icon name={icon} size="xs" ariaHidden />
                <span>{label}</span>
              </button>
            ))}
          </div>
        </div>
      )}
    </div>
);

export default EventBlocksSection;
