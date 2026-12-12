/**
 * Idempotent Event Venue Enrichment Script
 * Populates detailed Vietnamese venue names, street addresses, check-in notes,
 * and consistent province_code mappings for all events.
 */
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import { query, pool } from '../../src/config/db.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const VENUE_UPDATES = {
  1: { venue_name: 'Trung tâm Hội nghị & Triển lãm Sài Gòn (SECC)', address: '799 Nguyễn Văn Linh, Tân Phú, Quận 7', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Cổng chính Hall A — gửi xe máy/ô tô tại hầm B1 & B2 SECC.' },
  2: { venue_name: 'Riverside Palace', address: '360D Bến Vân Đồn, Phường 1, Quận 4', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Mở cửa check-in từ 18:30 tại sảnh tầng 1.' },
  3: { venue_name: 'Quảng trường Lâm Viên (Hồ Xuân Hương)', address: 'Đường Trần Quốc Toản, Phường 1, Đà Lạt', province_code: 'LD', province_name: 'Lâm Đồng (Đà Lạt)', checkin_note: 'Tập trung tại khu vực Nụ Hoa Atiso trước giờ xuất phát 45 phút.' },
  4: { venue_name: 'Trung tâm Chiếu phim Quốc gia (NCC)', address: '87 Láng Hạ, Thành Công, Ba Đình', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Quét mã QR tại sảnh tầng 2 trước suất chiếu.' },
  5: { venue_name: 'Công viên Bến Bạch Đằng', address: 'Số 2 Tôn Đức Thắng, Bến Nghé, Quận 1', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Khu vực sân khấu mở gần bến tàu Waterbus Quận 1.' },
  6: { venue_name: 'Cảng Sài Gòn — Kho 9 (Warehouse 9)', address: '5 Nguyễn Tất Thành, Phường 12, Quận 4', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Xuất trình QR đổi vòng tay phát sáng tại cổng an ninh số 2.' },
  7: { venue_name: 'Không gian Khởi nghiệp The Hive Đà Nẵng', address: '179 Trần Hưng Đạo, An Hải Bắc, Sơn Trà', province_code: 'DN', province_name: 'Đà Nẵng', checkin_note: 'Sảnh lễ tân tầng 3 — hỗ trợ giữ xe tầng trệt miễn phí.' },
  8: { venue_name: 'Design Hall Saigon', address: '38 Trần Cao Vân, Võ Thị Sáu, Quận 3', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Mang theo laptop đã sạc pin; có khu vực trà bánh từ 08:30.' },
  9: { venue_name: 'GEM Center', address: '8 Nguyễn Bỉnh Khiêm, Đa Kao, Quận 1', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Check-in tại sảnh Castor tầng 3 từ 08:00.' },
  10: { venue_name: 'Trung tâm Hội nghị Quốc gia (NCC)', address: 'Cổng số 1, Đại lộ Thăng Long, Mễ Trì, Nam Từ Liêm', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Gửi xe qua Cổng A Đại lộ Thăng Long, di chuyển vào Phòng Khánh tiết tầng 2.' },
  11: { venue_name: 'Nhà hát Thành phố Hồ Chí Minh (Saigon Opera House)', address: '7 Công trường Lam Sơn, Bến Nghé, Quận 1', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Trang phục lịch sự; cửa khán phòng đóng đúng giờ biểu diễn.' },
  12: { venue_name: 'Công viên Biển Đông (Bãi biển Mỹ Khê)', address: 'Đường Võ Nguyên Giáp, Phước Mỹ, Sơn Trà', province_code: 'DN', province_name: 'Đà Nẵng', checkin_note: 'Khu vực khán đài cát số 1 đối diện tượng đài Mẹ Âu Cơ.' },
  13: { venue_name: 'Rạp Đông Ba & Trung tâm Văn hóa Điện ảnh Huế', address: '41A Hùng Vương, Phú Hội, TP. Huế', province_code: 'TTH', province_name: 'Thừa Thiên Huế', checkin_note: 'Đổi thẻ khán giả và lịch chiếu bản cứng tại quầy lễ tân.' },
  14: { venue_name: 'Trung tâm Hội nghị & Triển lãm Cần Thơ (Mekong Expo)', address: '108A Lê Lợi, Cái Khế, Ninh Kiều', province_code: 'CT', province_name: 'Cần Thơ', checkin_note: 'Hội trường B tầng 1, có khu vực kết nối nhà đầu tư.' },
  15: { venue_name: 'Quảng trường 2 tháng 4 Nha Trang', address: '46 Trần Phú, Lộc Thọ, TP. Nha Trang', province_code: 'KH', province_name: 'Khánh Hòa (Nha Trang)', checkin_note: 'Cổng VIP & Fan Zone ở hướng đường Lê Thánh Tôn rẽ vào.' },
  16: { venue_name: 'Khu du lịch Thung Lũng Tình Yêu — Đồi Thông Mơ', address: '7 Mai Anh Đào, Phường 8, TP. Đà Lạt', province_code: 'LD', province_name: 'Lâm Đồng (Đà Lạt)', checkin_note: 'Nên mang áo ấm; xe điện trung chuyển miễn phí từ cổng chính.' },
  17: { venue_name: 'Công viên Bãi Sau (Thùy Vân)', address: '155 Thùy Vân, Thắng Tam, TP. Vũng Tàu', province_code: 'VT', province_name: 'Bà Rịa - Vũng Tàu', checkin_note: 'Cổng xuất phát đặt cạnh Quảng trường Cột Cờ Bãi Sau.' },
  18: { venue_name: 'Cảng Tàu khách Quốc tế Hạ Long (Sun Group)', address: 'Bến Đoan, Đường Kỳ Quan, Bãi Cháy, TP. Hạ Long', province_code: 'QN', province_name: 'Quảng Ninh (Hạ Long)', checkin_note: 'Check-in lên du thuyền tại Cầu cảng số 2 trước giờ khởi hành 30 phút.' },
  19: { venue_name: 'Trung tâm Triển lãm Quốc tế WTC EXPO Bình Dương', address: 'A19 Đường Hùng Vương, Hòa Phú, Thủ Dầu Một', province_code: 'BD', province_name: 'Bình Dương', checkin_note: 'Sảnh Hall A1; có tuyến xe buýt đưa đón từ Ngã tư Hàng Xanh.' },
  20: { venue_name: 'Trung tâm Hội nghị Aurora Biên Hòa', address: '253 Phạm Văn Thuận, Tân Mai, TP. Biên Hòa', province_code: 'DNAI', province_name: 'Đồng Nai (Biên Hòa)', checkin_note: 'Khu vực hội thảo tầng 2, hỗ trợ bãi giữ xe ô tô miễn phí.' },
  21: { venue_name: 'Saigon Outcast Thảo Điền', address: '188/1 Nguyễn Văn Hưởng, Thảo Điền, TP. Thủ Đức', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Không gian ngoài trời, mở cổng từ 16:00.' },
  22: { venue_name: 'Công viên Thống Nhất (Cổng Trần Nhân Tông)', address: '354A Lê Duẩn, Phương Liên, Đống Đa', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Vào cổng chính phố đi bộ Trần Nhân Tông.' },
  23: { venue_name: 'Công viên Biển Đông — Cung đường Võ Nguyên Giáp', address: 'Giao lộ Võ Nguyên Giáp & Phạm Văn Đồng, Sơn Trà', province_code: 'DN', province_name: 'Đà Nẵng', checkin_note: 'Khu vực Race Kit Expo & vạch xuất phát 42K.' },
  24: { venue_name: 'Đại học Cần Thơ — Hội trường Rùa', address: 'Khu II, Đường 3/2, Xuân Khánh, Ninh Kiều', province_code: 'CT', province_name: 'Cần Thơ', checkin_note: 'Gửi xe tại cổng A đường 3/2, đi bộ 150m vào Hội trường lớn.' },
  25: { venue_name: 'Công viên Tứ Tượng & Phố đi bộ Nguyễn Đình Chiểu', address: 'Đường Lê Lợi, Phú Hội, TP. Huế', province_code: 'TTH', province_name: 'Thừa Thiên Huế', checkin_note: 'Khu vực gian hàng ẩm thực dọc bờ Nam sông Hương.' },
  26: { venue_name: 'Sunset Sanato Beach Club Phú Quốc', address: 'Tổ 3, Ấp Đường Bào, Dương Tơ, TP. Phú Quốc', province_code: 'KG', province_name: 'Kiên Giang (Phú Quốc)', checkin_note: 'Check-in tại cổng bãi biển từ 16:30 để đón hoàng hôn.' },
  27: { venue_name: 'Viện Hải dương học & Bến tàu Du lịch Vĩnh Trường', address: '1 Cầu Đá, Vĩnh Nguyên, TP. Nha Trang', province_code: 'KH', province_name: 'Khánh Hòa (Nha Trang)', checkin_note: 'Tập trung tại sảnh chính Bảo tàng Hải dương học lúc 07:30.' },
  28: { venue_name: 'Công viên Hoa Đà Lạt', address: 'Số 2 Trần Quốc Toản, Phường 8, TP. Đà Lạt', province_code: 'LD', province_name: 'Lâm Đồng (Đà Lạt)', checkin_note: 'Cổng hoa chính đối diện Vườn hoa Thành phố.' },
  29: { venue_name: 'Khu du lịch Hồ Mây & Đường ven biển Hạ Long', address: '1A Trần Phú, Phường 1, TP. Vũng Tàu', province_code: 'VT', province_name: 'Bà Rịa - Vũng Tàu', checkin_note: 'Bãi tập kết xe PKL tại quảng trường Cáp treo Hồ Mây.' },
  30: { venue_name: 'Bảo tàng & Thư viện Quảng Ninh', address: 'Đường Trần Quốc Nghiễn, Hồng Hải, TP. Hạ Long', province_code: 'QN', province_name: 'Quảng Ninh (Hạ Long)', checkin_note: 'Không gian triển lãm tầng 1 & tầng 2 mặt hướng Vịnh Hạ Long.' },
  31: { venue_name: 'White Palace Phạm Văn Đồng', address: '108 Phạm Văn Đồng, Hiệp Bình Chánh, TP. Thủ Đức', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Sảnh Alabaster tầng trệt — vào cổng đường Phạm Văn Đồng.' },
  32: { venue_name: 'Khách sạn JW Marriott Hanoi', address: 'Số 8 Đỗ Đức Dục, Mễ Trì, Nam Từ Liêm', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Grand Ballroom tầng 1; xuất trình QR nhận thẻ đại biểu.' },
  33: { venue_name: 'Nhà hát Lớn Hà Nội (Hanoi Opera House)', address: 'Số 1 Tràng Tiền, Phan Chu Trinh, Hoàn Kiếm', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Đóng cửa khán phòng trước giờ hòa nhạc 10 phút.' },
  34: { venue_name: 'Vườn ươm Doanh nghiệp Đà Nẵng (DNES)', address: '31 Trần Phú, Hải Châu 1, Hải Châu', province_code: 'DN', province_name: 'Đà Nẵng', checkin_note: 'Co-working Space tầng 2 cạnh cầu Rồng.' },
  35: { venue_name: 'Nhà hát Lớn & Dải vườn hoa Trung tâm Hải Phòng', address: '28 Trần Hưng Đạo, Hoàng Văn Thụ, Hồng Bàng', province_code: 'HP', province_name: 'Hải Phòng', checkin_note: 'Khu vực gửi đồ VĐV đặt tại sân Quảng trường Nhà hát Thành phố.' },
  36: { venue_name: 'Bến Ninh Kiều & Công viên Lưu Hữu Phước', address: 'Đường Hai Bà Trưng, Tân An, Ninh Kiều', province_code: 'CT', province_name: 'Cần Thơ', checkin_note: 'Tập trung gần cầu đi bộ Ninh Kiều trước giờ khai mạc.' },
  37: { venue_name: 'Đồi Cát Bay & Đường Võ Nguyên Giáp Mũi Né', address: 'Đường Xuân Thủy, Mũi Né, TP. Phan Thiết', province_code: 'BTH', province_name: 'Bình Thuận (Phan Thiết)', checkin_note: 'Xe đưa đón xuất phát từ trung tâm Phan Thiết lúc 04:30.' },
  38: { venue_name: 'The Sentry Connect & Saigon Centre', address: '15 Lê Thánh Tôn, Bến Nghé, Quận 1', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Quầy đăng ký đặt tại tầng trệt Zone B.' },
  39: { venue_name: 'Cung Văn hóa Hữu nghị Việt Xô', address: '91 Trần Hưng Đạo, Trần Hưng Đạo, Hoàn Kiếm', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Cổng vào chính từ phố Trần Hưng Đạo; có khu vực thay trang phục cosplay.' },
  40: { venue_name: 'Làng Cà phê Trung Nguyên & Bảo tàng Thế giới Cà phê', address: 'Đường Nguyễn Đình Chiểu, Tân Lợi, TP. Buôn Ma Thuột', province_code: 'DL', province_name: 'Đắk Lắk (Buôn Ma Thuột)', checkin_note: 'Trình mã vé tại cổng Bảo tàng Thế giới Cà phê.' },
  41: { venue_name: 'Khu vực Cột Cờ Bãi Sau & Công viên Tam Giác Bãi Trước', address: '86 Hạ Long, Phường 2, TP. Vũng Tàu', province_code: 'VT', province_name: 'Bà Rịa - Vũng Tàu', checkin_note: 'Không gian ngoài trời ven biển Bãi Trước.' },
  42: { venue_name: 'Trung tâm Du lịch Phong Nha — Kẻ Bàng', address: 'Sơn Trạch, Bố Trạch, Đồng Hới', province_code: 'QB', province_name: 'Quảng Bình (Đồng Hới)', checkin_note: 'Lễ gala tổ chức tại khán phòng Trung tâm Du lịch Phong Nha.' },
  43: { venue_name: 'Lotte Center Hanoi — Ballroom tầng 6', address: '54 Liễu Giai, Cống Vị, Ba Đình', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Thang máy khu vực sảnh khách sạn lên thẳng tầng 6.' },
  44: { venue_name: 'Khách sạn Sheraton Saigon', address: '88 Đồng Khởi, Bến Nghé, Quận 1', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Grand Ballroom tầng 3 — hỗ trợ vallet parking.' },
  45: { venue_name: 'Cung Hội nghị Quốc tế Ariyana Đà Nẵng', address: '107 Võ Nguyên Giáp, Khuê Mỹ, Ngũ Hành Sơn', province_code: 'DN', province_name: 'Đà Nẵng', checkin_note: 'Sảnh chính đối diện bãi biển Bắc Mỹ An.' },
  46: { venue_name: 'Quảng trường Ngọ Môn — Đại Nội Huế', address: 'Đường 23 tháng 8, Thuận Hòa, TP. Huế', province_code: 'TTH', province_name: 'Thừa Thiên Huế', checkin_note: 'Khán đài sân khấu ngoài trời trước kỳ đài Ngọ Môn.' },
  47: { venue_name: 'Ana Mandara Villas Dalat Resort & Spa', address: 'Đường Lê Lai, Phường 5, TP. Đà Lạt', province_code: 'LD', province_name: 'Lâm Đồng (Đà Lạt)', checkin_note: 'Không gian villa cổ điển yên tĩnh dành cho cộng đồng indie & boardgame.' },
  48: { venue_name: 'Bãi biển Phạm Văn Đồng & Sailing Club Nha Trang', address: '72-74 Trần Phú, Lộc Thọ, TP. Nha Trang', province_code: 'KH', province_name: 'Khánh Hòa (Nha Trang)', checkin_note: 'Khu vực đường đua lướt ván diều hướng bãi cát trung tâm.' },
  49: { venue_name: 'Phố đi bộ Thế Lữ & Tam Bạc Hải Phòng', address: 'Đường Tam Bạc, Hạ Lý, Hồng Bàng', province_code: 'HP', province_name: 'Hải Phòng', checkin_note: 'Khuôn viên ven sông Tam Bạc kéo dài từ cầu Lạc Long.' },
  50: { venue_name: 'Trung tâm Xúc tiến Đầu tư & Hội chợ Triển lãm Cần Thơ', address: '108A Lê Lợi, Cái Khế, Ninh Kiều', province_code: 'CT', province_name: 'Cần Thơ', checkin_note: 'Khu triển lãm máy móc & giải pháp nông nghiệp thông minh.' },
  51: { venue_name: 'Thiskyhall Sala Convention', address: '10 Mai Chí Thọ, Thủ Thiêm, TP. Thủ Đức', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Gửi xe hầm B2-B3 khu đô thị Sala, đi thang máy lên tầng 5.' },
  52: { venue_name: 'Học viện Âm nhạc Quốc gia Việt Nam', address: '77 Hào Nam, Ô Chợ Dừa, Đống Đa', province_code: 'HN', province_name: 'Hà Nội', checkin_note: 'Phòng hòa nhạc Lớn tòa nhà trung tâm.' },
  53: { venue_name: 'Enouvo Space & An Thượng Hub', address: '15 Tạ Mỹ Duật, An Hải Bắc, Sơn Trà', province_code: 'DN', province_name: 'Đà Nẵng', checkin_note: 'Không gian kết nối Digital Nomad cách biển Mỹ Khê 5 phút.' },
  54: { venue_name: 'Nhà thi đấu TDTT Phú Thọ', address: 'Số 1 Lữ Gia, Phường 15, Quận 11', province_code: 'HCM', province_name: 'TP. Hồ Chí Minh', checkin_note: 'Sân thi đấu chính Cổng đường Lý Thường Kiệt.' },
};

async function enrichAllVenues() {
  const { rows } = await query('SELECT id, title, location, location_name, province_code, location_details FROM events ORDER BY id');
  let updated = 0;

  for (const row of rows) {
    const id = Number(row.id);
    const meta = VENUE_UPDATES[id];
    if (!meta) continue;

    let details = {};
    try {
      details = typeof row.location_details === 'string'
        ? JSON.parse(row.location_details)
        : (row.location_details || {});
    } catch {
      details = {};
    }

    const fullLocation = `${meta.venue_name} — ${meta.address}, ${meta.province_name}`;
    const updatedDetails = {
      ...details,
      venue: meta.venue_name,
      venue_name: meta.venue_name,
      location_name: meta.venue_name,
      street_address: meta.address,
      checkin_note: meta.checkin_note,
      province_code: meta.province_code,
      province_name: meta.province_name,
      map_query: `${meta.venue_name}, ${meta.address}, ${meta.province_name}`,
    };

    await query(
      `UPDATE events
       SET location = $1,
           location_name = $2,
           province_code = $3,
           location_details = $4,
           updated_at = NOW()
       WHERE id = $5`,
      [fullLocation, meta.venue_name, meta.province_code, JSON.stringify(updatedDetails), id]
    );
    updated++;
  }

  console.log(`[enrich-venues] Enriched ${updated} events with detailed Vietnamese venues.`);
}

enrichAllVenues()
  .then(() => pool.end())
  .catch((err) => {
    console.error('[enrich-venues] Failed:', err);
    process.exit(1);
  });
