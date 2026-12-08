/**
 * TicketFlow Client-Side Image Optimizer & Validator
 *
 * Enforces strict constraints:
 * - Prohibits video uploads explicitly.
 * - Prohibits PDF uploads.
 * - Enforces maximum input file size (10MB).
 * - Automatically resizes dimensions (e.g. 1920x1080 for banners, 1200x1200 for posters/content).
 * - Automatically compresses format into optimized WebP (with JPEG fallback).
 */

export const MAX_RAW_FILE_SIZE_BYTES = 10 * 1024 * 1024; // 10MB

export function formatFileSize(bytes) {
  if (!bytes || bytes <= 0) return '0 B';
  if (bytes < 1024) return `${bytes} B`;
  if (bytes < 1024 * 1024) return `${(bytes / 1024).toFixed(1)} KB`;
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

/**
 * Validates file type and size before any processing.
 * Throws explicit, descriptive errors in Vietnamese if forbidden types are selected.
 */
export function validateImageFile(file) {
  if (!file) {
    throw new Error('Vui lòng chọn một tệp hình ảnh.');
  }

  const name = file.name || '';
  const type = (file.type || '').toLowerCase();

  // 1. Prohibit video uploads
  const isVideo = type.startsWith('video/') || /\.(mp4|mov|avi|mkv|webm|flv|wmv|m4v|3gp|ts)$/i.test(name);
  if (isVideo) {
    throw new Error('Không cho phép tải video lên! Hệ thống chỉ hỗ trợ tệp hình ảnh (PNG, JPG, WebP).');
  }

  // 2. Prohibit PDF uploads
  const isPdf = type === 'application/pdf' || /\.pdf$/i.test(name);
  if (isPdf) {
    throw new Error('Không hỗ trợ tệp PDF nữa! Vui lòng chỉ tải lên tệp hình ảnh (PNG, JPG, WebP).');
  }

  // 3. Prohibit other non-image files
  const isImage = type.startsWith('image/') || /\.(png|jpe?g|webp|svg|gif)$/i.test(name);
  if (!isImage) {
    throw new Error('Định dạng tệp không hợp lệ! Vui lòng chỉ tải lên tệp hình ảnh (PNG, JPG, WebP).');
  }

  // 4. Maximum size constraint (10MB)
  if (file.size > MAX_RAW_FILE_SIZE_BYTES) {
    throw new Error(`Dung lượng ảnh (${formatFileSize(file.size)}) vượt quá giới hạn tối đa cho phép (${formatFileSize(MAX_RAW_FILE_SIZE_BYTES)}).`);
  }

  return true;
}
