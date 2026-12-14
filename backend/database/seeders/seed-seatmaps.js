/**
 * Idempotent Event Seat Map Generator & DB Importer
 * Generates 20 minimalist architectural venue seating map images (WebP via SVG + sharp),
 * uploads them to Supabase Storage (`event-images/catalog/events/{NNN}/seatmap.webp`)
 * or local disk fallback, and saves `location_details.seat_map_url` into PostgreSQL.
 *
 * Supports `--preview-dir=<dir>` to write local WebP previews without uploading or mutating DB.
 */
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import dotenv from 'dotenv';
import sharp from 'sharp';
import { query, pool } from '../../src/config/db.js';
import { supabase, SUPABASE_STORAGE_BUCKET, isSupabaseConfigured } from '../../src/config/supabase.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
dotenv.config({ path: path.resolve(__dirname, '../../.env') });

const LOCAL_UPLOADS_DIR = path.resolve(__dirname, '../../public/uploads');

const PALETTES = [
  { fill: '#fef3c7', stroke: '#f59e0b', seat: '#d97706', text: '#78350f' },
  { fill: '#e0e7ff', stroke: '#6366f1', seat: '#4f46e5', text: '#312e81' },
  { fill: '#d1fae5', stroke: '#10b981', seat: '#059669', text: '#065f46' },
];

const EVENT_LAYOUTS = {
  1: { layout: 'convention', accent: '#0d9488', stage: 'SÂN KHẤU CHÍNH' },
  2: { layout: 'cabaret', accent: '#7c3aed', stage: 'SÂN KHẤU ACOUSTIC' },
  3: { layout: 'marathon', accent: '#059669', stage: 'XUẤT PHÁT / VỀ ĐÍCH' },
  4: { layout: 'cinema', accent: '#dc2626', stage: 'MÀN CHIẾU CHÍNH' },
  5: { layout: 'expo', accent: '#0284c7', stage: 'SÂN KHẤU GIAO LƯU' },
  6: { layout: 'edm', accent: '#9333ea', stage: 'DJ STAGE' },
  7: { layout: 'workshop', accent: '#ea580c', stage: 'SÂN KHẤU PITCH' },
  8: { layout: 'workshop', accent: '#2563eb', stage: 'MÀN HÌNH CHÍNH' },
  9: { layout: 'convention', accent: '#0d9488', stage: 'SÂN KHẤU CHÍNH' },
  10: { layout: 'expo', accent: '#0f766e', stage: 'SÂN KHẤU CHÍNH' },
  11: { layout: 'symphony', accent: '#b45309', stage: 'SÂN KHẤU GIAO HƯỞNG' },
  12: { layout: 'arena', accent: '#0284c7', stage: 'SÂN THI ĐẤU' },
  13: { layout: 'cinema', accent: '#be123c', stage: 'MÀN CHIẾU CHÍNH' },
  14: { layout: 'symphony', accent: '#0d9488', stage: 'SÂN KHẤU CHÍNH' },
  15: { layout: 'edm', accent: '#db2777', stage: 'SÂN KHẤU BIỂN' },
  16: { layout: 'symphony', accent: '#15803d', stage: 'SÂN KHẤU ĐỒI THÔNG' },
  17: { layout: 'marathon', accent: '#e11d48', stage: 'XUẤT PHÁT / VỀ ĐÍCH' },
  18: { layout: 'cabaret', accent: '#b45309', stage: 'SÂN KHẤU GALA' },
  19: { layout: 'expo', accent: '#4f46e5', stage: 'SÂN KHẤU CHÍNH' },
  20: { layout: 'convention', accent: '#059669', stage: 'SÂN KHẤU CHÍNH' },
};

function esc(value = '') {
  return String(value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function shortTierName(title = '', fallback = 'Khu vực') {
  const clean = String(title || '').trim();
  if (!clean) return fallback;
  const noParen = clean.replace(/\s*\([^)]*\)\s*/g, '').trim() || clean;
  return noParen.length > 26 ? `${noParen.slice(0, 25)}…` : noParen;
}

function padId(id) {
  return String(id).padStart(3, '0');
}

function renderSeats(xStart, yStart, rows, cols, dx, dy, w, h, color, rx = 4) {
  const out = [];
  for (let r = 0; r < rows; r++) {
    for (let c = 0; c < cols; c++) {
      out.push(`<rect x="${xStart + c * dx}" y="${yStart + r * dy}" width="${w}" height="${h}" rx="${rx}" fill="${color}" opacity="0.82"/>`);
    }
  }
  return out.join('');
}

function renderTable(cx, cy, radius, tableColor, chairColor, label = '') {
  const chairs = [];
  for (let i = 0; i < 6; i++) {
    const angle = (i * Math.PI) / 3;
    const x = Math.round(cx + (radius + 11) * Math.cos(angle));
    const y = Math.round(cy + (radius + 11) * Math.sin(angle));
    chairs.push(`<circle cx="${x}" cy="${y}" r="5.5" fill="${chairColor}" opacity="0.88"/>`);
  }
  return `
    <g>
      ${chairs.join('')}
      <circle cx="${cx}" cy="${cy}" r="${radius}" fill="${tableColor}" stroke="#ffffff" stroke-width="2"/>
      ${label ? `<text x="${cx}" y="${cy + 4}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="11" font-weight="800" fill="#ffffff">${esc(label)}</text>` : ''}
    </g>
  `;
}

function renderStage(cfg, width = 520, y = 42, curved = false) {
  const x1 = 600 - width / 2;
  const x2 = 600 + width / 2;
  if (curved) {
    return `
      <path d="M ${x1} ${y} L ${x2} ${y} L ${x2} ${y + 48} Q 600 ${y + 114} ${x1} ${y + 48} Z" fill="#0f172a"/>
      <rect x="${600 - width * 0.34}" y="${y - 5}" width="${width * 0.68}" height="9" rx="4.5" fill="${cfg.accent}"/>
      <text x="600" y="${y + 48}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#ffffff" letter-spacing="2">${esc(cfg.stage)}</text>
    `;
  }
  return `
    <path d="M ${x1} ${y} L ${x2} ${y} L ${x2 - 36} ${y + 68} L ${x1 + 36} ${y + 68} Z" fill="#0f172a"/>
    <rect x="${600 - width * 0.34}" y="${y - 5}" width="${width * 0.68}" height="9" rx="4.5" fill="${cfg.accent}"/>
    <text x="600" y="${y + 42}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#ffffff" letter-spacing="2">${esc(cfg.stage)}</text>
  `;
}

function buildMapBody(cfg, tiers) {
  const t0 = shortTierName(tiers[0]?.title, 'VIP');
  const t1 = shortTierName(tiers[1]?.title, 'Tiêu Chuẩn');
  const t2 = tiers[2] ? shortTierName(tiers[2].title, 'Phổ Thông') : null;
  const [p0, p1, p2] = PALETTES;

  switch (cfg.layout) {
    case 'cabaret': {
      const hasT2 = Boolean(t2);
      return `
        ${renderStage(cfg, 540, 44, true)}
        <rect x="110" y="168" width="980" height="288" rx="22" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="206" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        ${[0, 1, 2, 3, 4].map((i) => renderTable(210 + i * 195, 286, 25, p0.seat, '#b45309', `V${i + 1}`)).join('')}
        ${[0, 1, 2, 3, 4].map((i) => renderTable(210 + i * 195, 392, 25, p0.seat, '#b45309', `V${i + 6}`)).join('')}

        <rect x="110" y="482" width="980" height="${hasT2 ? 156 : 228}" rx="20" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="518" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${[0, 1, 2, 3, 4].map((i) => renderTable(210 + i * 195, hasT2 ? 582 : 614, 23, p1.seat, '#4338ca', `S${i + 1}`)).join('')}
        ${hasT2 ? `
          <rect x="180" y="656" width="840" height="66" rx="14" fill="${p2.fill}" stroke="${p2.stroke}" stroke-width="2"/>
          <text x="600" y="695" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="${p2.text}">${esc(t2.toUpperCase())}</text>
        ` : ''}
      `;
    }

    case 'marathon': {
      const hasT2 = Boolean(t2);
      return `
        <path d="M 160 116 L 1040 116 Q 1110 116 1110 186 L 1110 626 Q 1110 696 1040 696 L 160 696 Q 90 696 90 626 L 90 186 Q 90 116 160 116 Z" fill="none" stroke="#cbd5e1" stroke-width="22"/>
        <path d="M 160 116 L 1040 116 Q 1110 116 1110 186 L 1110 626 Q 1110 696 1040 696 L 160 696 Q 90 696 90 626 L 90 186 Q 90 116 160 116 Z" fill="none" stroke="#94a3b8" stroke-width="4" stroke-dasharray="18 12"/>
        <rect x="330" y="76" width="540" height="66" rx="14" fill="#0f172a"/>
        <rect x="390" y="70" width="420" height="9" rx="4.5" fill="${cfg.accent}"/>
        <text x="600" y="117" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="#ffffff" letter-spacing="1.8">${esc(cfg.stage)}</text>

        <rect x="210" y="190" width="780" height="148" rx="18" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="252" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="${p0.text}">WAVE A • ${esc(t0.toUpperCase())}</text>
        ${renderSeats(270, 278, 1, 18, 37, 26, 26, 16, p0.seat, 5)}

        <rect x="210" y="362" width="780" height="148" rx="18" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="424" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="${p1.text}">WAVE B • ${esc(t1.toUpperCase())}</text>
        ${renderSeats(270, 450, 1, 18, 37, 26, 26, 16, p1.seat, 5)}

        ${hasT2 ? `
          <rect x="210" y="534" width="780" height="106" rx="18" fill="${p2.fill}" stroke="${p2.stroke}" stroke-width="2"/>
          <text x="600" y="595" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="20" font-weight="800" fill="${p2.text}">WAVE C • ${esc(t2.toUpperCase())}</text>
        ` : `
          <rect x="210" y="534" width="376" height="106" rx="16" fill="${p2.fill}" stroke="${p2.stroke}" stroke-width="2"/>
          <text x="398" y="594" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="${p2.text}">KHU RACE KIT</text>
          <rect x="614" y="534" width="376" height="106" rx="16" fill="#fee2e2" stroke="#ef4444" stroke-width="2"/>
          <text x="802" y="594" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="#991b1b">TRẠM Y TẾ &amp; NƯỚC</text>
        `}
      `;
    }

    case 'cinema':
      return `
        <path d="M 150 72 Q 600 32 1050 72 L 1030 100 Q 600 62 170 100 Z" fill="#0f172a"/>
        <text x="600" y="130" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="#0f172a" letter-spacing="2">${esc(cfg.stage)}</text>

        <rect x="120" y="164" width="960" height="218" rx="20" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="202" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${renderSeats(176, 224, 4, 11, 36, 35, 26, 22, p1.seat, 5)}
        ${renderSeats(634, 224, 4, 11, 36, 35, 26, 22, p1.seat, 5)}

        <rect x="120" y="404" width="960" height="248" rx="20" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="442" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        ${renderSeats(176, 466, 5, 11, 36, 34, 26, 22, p0.seat, 5)}
        ${renderSeats(634, 466, 5, 11, 36, 34, 26, 22, p0.seat, 5)}

        <rect x="470" y="674" width="260" height="44" rx="10" fill="#1e293b"/>
        <text x="600" y="701" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="#f8fafc" letter-spacing="1.2">MÁY CHIẾU</text>
      `;

    case 'edm':
      return `
        <path d="M 330 44 L 870 44 L 820 124 L 664 124 L 664 290 L 536 290 L 536 124 L 380 124 Z" fill="#0f172a"/>
        <rect x="430" y="38" width="340" height="8" rx="4" fill="${cfg.accent}"/>
        <text x="600" y="94" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="19" font-weight="800" fill="#ffffff" letter-spacing="2">${esc(cfg.stage)}</text>

        <rect x="76" y="168" width="256" height="466" rx="20" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="204" y="210" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        <text x="204" y="236" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${p0.seat}">CÁNH TRÁI</text>
        ${[0, 1, 2].map((i) => renderTable(204, 316 + i * 124, 24, p0.seat, '#b45309', `L${i + 1}`)).join('')}

        <rect x="868" y="168" width="256" height="466" rx="20" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="996" y="210" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        <text x="996" y="236" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${p0.seat}">CÁNH PHẢI</text>
        ${[0, 1, 2].map((i) => renderTable(996, 316 + i * 124, 24, p0.seat, '#b45309', `R${i + 1}`)).join('')}

        <rect x="358" y="314" width="484" height="320" rx="24" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.4"/>
        <text x="600" y="366" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${renderSeats(414, 398, 5, 11, 35, 40, 18, 18, p1.seat, 9)}

        <rect x="260" y="656" width="680" height="62" rx="14" fill="#1e293b"/>
        <text x="600" y="693" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="800" fill="#f8fafc" letter-spacing="1.4">${esc((t2 || 'FOH & LOUNGE BAR').toUpperCase())}</text>
      `;

    case 'arena':
      return `
        <rect x="240" y="42" width="720" height="148" rx="20" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="80" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p0.text}">KHÁN ĐÀI A • ${esc(t0.toUpperCase())}</text>
        ${renderSeats(290, 98, 2, 17, 37, 30, 26, 18, p0.seat, 5)}

        <rect x="70" y="214" width="210" height="304" rx="20" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="175" y="356" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="${p1.text}">KHÁN ĐÀI B</text>
        <text x="175" y="384" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${p1.seat}">${esc(t1)}</text>

        <rect x="304" y="214" width="592" height="304" rx="22" fill="#fef08a" stroke="#ca8a04" stroke-width="3"/>
        <rect x="348" y="246" width="504" height="240" rx="10" fill="#fde047" stroke="#ffffff" stroke-width="3.5"/>
        <line x1="600" y1="246" x2="600" y2="486" stroke="#ffffff" stroke-width="4" stroke-dasharray="10 6"/>
        <text x="600" y="374" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="22" font-weight="800" fill="#713f12" letter-spacing="1.6">${esc(cfg.stage)}</text>

        <rect x="920" y="214" width="210" height="304" rx="20" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="1025" y="356" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="${p1.text}">KHÁN ĐÀI C</text>
        <text x="1025" y="384" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="700" fill="${p1.seat}">${esc(t1)}</text>

        <rect x="240" y="542" width="720" height="174" rx="20" fill="${(t2 ? p2 : p1).fill}" stroke="${(t2 ? p2 : p1).stroke}" stroke-width="2.2"/>
        <text x="600" y="582" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${(t2 ? p2 : p1).text}">KHÁN ĐÀI D • ${esc((t2 || t1).toUpperCase())}</text>
        ${renderSeats(290, 602, 3, 17, 37, 30, 26, 18, (t2 ? p2 : p1).seat, 5)}
      `;

    case 'workshop':
      return `
        ${renderStage(cfg, 560, 42, false)}
        <rect x="110" y="144" width="980" height="306" rx="22" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="184" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        ${[0, 1, 2].map((i) => renderTable(260 + i * 340, 268, 26, p0.seat, '#b45309', `BÀN ${i + 1}`)).join('')}
        ${[0, 1, 2].map((i) => renderTable(260 + i * 340, 384, 26, p0.seat, '#b45309', `BÀN ${i + 4}`)).join('')}

        <rect x="110" y="476" width="980" height="240" rx="22" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="516" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${renderSeats(178, 544, 4, 22, 39, 36, 27, 20, p1.seat, 5)}
      `;

    case 'symphony':
      return `
        ${renderStage(cfg, 560, 42, true)}
        <path d="M 270 158 L 930 158 L 990 356 L 210 356 Z" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="198" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        ${renderSeats(296, 222, 3, 17, 36, 36, 25, 20, p0.seat, 5)}

        <path d="M 180 380 L 1020 380 L 1094 584 L 106 584 Z" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="422" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${renderSeats(212, 448, 3, 21, 37, 36, 25, 20, p1.seat, 5)}

        ${t2 ? `
          <rect x="130" y="608" width="940" height="110" rx="18" fill="${p2.fill}" stroke="${p2.stroke}" stroke-width="2.2"/>
          <text x="600" y="672" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="${p2.text}">${esc(t2.toUpperCase())}</text>
        ` : `
          <rect x="460" y="622" width="280" height="60" rx="12" fill="#1e293b"/>
          <text x="600" y="658" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#f8fafc" letter-spacing="1.4">FOH • ÂM THANH</text>
        `}
      `;

    case 'expo': {
      const hasT2 = Boolean(t2);
      return `
        ${renderStage(cfg, 540, 42, false)}
        <rect x="64" y="142" width="160" height="492" rx="18" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.8"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="86" y="${172 + i * 114}" width="116" height="84" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/><text x="144" y="${220 + i * 114}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#475569">BOOTH A${i + 1}</text>`).join('')}

        <rect x="976" y="142" width="160" height="492" rx="18" fill="#f1f5f9" stroke="#cbd5e1" stroke-width="1.8"/>
        ${[0, 1, 2, 3].map((i) => `<rect x="998" y="${172 + i * 114}" width="116" height="84" rx="12" fill="#ffffff" stroke="#cbd5e1" stroke-width="1.6"/><text x="1056" y="${220 + i * 114}" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="14" font-weight="800" fill="#475569">BOOTH B${i + 1}</text>`).join('')}

        <rect x="248" y="142" width="704" height="206" rx="20" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="182" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        ${renderSeats(296, 206, 3, 17, 36, 38, 25, 22, p0.seat, 5)}

        <rect x="248" y="370" width="704" height="264" rx="20" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="410" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${renderSeats(296, 434, 4, 17, 36, 42, 25, 24, p1.seat, 5)}

        ${hasT2 ? `
          <rect x="160" y="654" width="880" height="66" rx="16" fill="${p2.fill}" stroke="${p2.stroke}" stroke-width="2"/>
          <text x="600" y="693" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="${p2.text}">${esc(t2.toUpperCase())}</text>
        ` : ''}
      `;
    }

    case 'convention':
    default: {
      const rearText = t2 ? t2.toUpperCase() : t1.toUpperCase();
      const rearPalette = t2 ? p2 : p1;
      return `
        ${renderStage(cfg, 620, 42, false)}

        <rect x="220" y="142" width="760" height="196" rx="20" fill="${p0.fill}" stroke="${p0.stroke}" stroke-width="2.2"/>
        <text x="600" y="180" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="18" font-weight="800" fill="${p0.text}">${esc(t0.toUpperCase())}</text>
        ${renderSeats(268, 204, 3, 18, 37, 38, 26, 22, p0.seat, 5)}

        <rect x="64" y="362" width="320" height="216" rx="18" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="224" y="400" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="800" fill="${p1.text}">CÁNH TRÁI</text>
        ${renderSeats(106, 422, 4, 7, 34, 34, 24, 20, p1.seat, 4)}

        <rect x="408" y="362" width="384" height="216" rx="18" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="600" y="400" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="16" font-weight="800" fill="${p1.text}">${esc(t1.toUpperCase())}</text>
        ${renderSeats(444, 422, 4, 9, 35, 34, 24, 20, p1.seat, 4)}

        <rect x="816" y="362" width="320" height="216" rx="18" fill="${p1.fill}" stroke="${p1.stroke}" stroke-width="2.2"/>
        <text x="976" y="400" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="15" font-weight="800" fill="${p1.text}">CÁNH PHẢI</text>
        ${renderSeats(858, 422, 4, 7, 34, 34, 24, 20, p1.seat, 4)}

        <rect x="480" y="596" width="240" height="42" rx="10" fill="#1e293b"/>
        <text x="600" y="622" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="13" font-weight="800" fill="#f8fafc" letter-spacing="1.4">FOH • KỸ THUẬT</text>

        <rect x="140" y="654" width="920" height="68" rx="16" fill="${rearPalette.fill}" stroke="${rearPalette.stroke}" stroke-width="2"/>
        <text x="600" y="694" text-anchor="middle" font-family="Segoe UI, Arial, sans-serif" font-size="17" font-weight="800" fill="${rearPalette.text}">${esc(rearText)}</text>
      `;
    }
  }
}

function buildSeatMapSvg(event, tiers) {
  const cfg = EVENT_LAYOUTS[Number(event.id)] || EVENT_LAYOUTS[9];
  return `<?xml version="1.0" encoding="UTF-8"?>
<svg xmlns="http://www.w3.org/2000/svg" width="1200" height="760" viewBox="0 0 1200 760">
  <defs>
    <linearGradient id="floorBg" x1="0" y1="0" x2="1" y2="1">
      <stop offset="0%" stop-color="#f8fafc"/>
      <stop offset="100%" stop-color="#f1f5f9"/>
    </linearGradient>
    <pattern id="dotGrid" width="28" height="28" patternUnits="userSpaceOnUse">
      <circle cx="14" cy="14" r="1" fill="#cbd5e1" opacity="0.65"/>
    </pattern>
  </defs>

  <rect width="1200" height="760" rx="22" fill="url(#floorBg)"/>
  <rect width="1200" height="760" rx="22" fill="url(#dotGrid)"/>
  <rect x="14" y="14" width="1172" height="732" rx="18" fill="#ffffff" stroke="#e2e8f0" stroke-width="2"/>

  ${buildMapBody(cfg, tiers.slice(0, 3))}
</svg>`;
}

async function storeSeatMap(eventId, webpBuffer) {
  const storagePath = `catalog/events/${padId(eventId)}/seatmap.webp`;
  const bucket = SUPABASE_STORAGE_BUCKET || 'event-images';

  if (isSupabaseConfigured && supabase) {
    const { error } = await supabase.storage
      .from(bucket)
      .upload(storagePath, webpBuffer, {
        contentType: 'image/webp',
        cacheControl: 'public, max-age=31536000',
        upsert: true,
      });

    if (error) {
      throw new Error(`Supabase upload failed for event #${eventId}: ${error.message}`);
    }
    const { data } = supabase.storage.from(bucket).getPublicUrl(storagePath);
    return { publicUrl: data.publicUrl, storagePath, target: 'supabase' };
  }

  const targetPath = path.resolve(LOCAL_UPLOADS_DIR, bucket, storagePath);
  fs.mkdirSync(path.dirname(targetPath), { recursive: true });
  fs.writeFileSync(targetPath, webpBuffer);
  return { publicUrl: `/uploads/${bucket}/${storagePath}`, storagePath, target: 'local' };
}

async function seedSeatMaps() {
  const previewArg = process.argv.find((arg) => arg.startsWith('--preview-dir='));
  const previewDir = previewArg ? previewArg.slice('--preview-dir='.length) : null;
  if (previewDir) {
    fs.mkdirSync(previewDir, { recursive: true });
  }

  const { rows } = await query(`
    SELECT
      e.id,
      e.title,
      COALESCE(
        json_agg(
          json_build_object('title', t.title, 'type', t.type, 'price', t.price)
          ORDER BY t.price DESC, t.id ASC
        ) FILTER (WHERE t.id IS NOT NULL),
        '[]'
      ) AS tiers
    FROM events e
    LEFT JOIN ticket_tiers t ON t.event_id = e.id AND t.deleted_at IS NULL
    WHERE e.deleted_at IS NULL
    GROUP BY e.id
    ORDER BY e.id ASC
    LIMIT 20
  `);

  console.log(`[SeedSeatMaps] Processing ${rows.length} events (preview=${Boolean(previewDir)}, supabase=${isSupabaseConfigured})...`);
  let updated = 0;

  for (const row of rows) {
    const id = Number(row.id);
    const tiers = Array.isArray(row.tiers) ? row.tiers : [];
    const svg = buildSeatMapSvg({ id, title: row.title }, tiers);
    const webpBuffer = await sharp(Buffer.from(svg)).webp({ quality: 90 }).toBuffer();

    if (previewDir) {
      const outPath = path.join(previewDir, `seatmap-${padId(id)}.webp`);
      fs.writeFileSync(outPath, webpBuffer);
      console.log(`  [${padId(id)}] Preview -> ${outPath} (${webpBuffer.length} B)`);
      continue;
    }

    const stored = await storeSeatMap(id, webpBuffer);
    await query(
      `UPDATE events
       SET location_details = jsonb_set(
         COALESCE(location_details, '{}'::jsonb),
         '{seat_map_url}',
         to_jsonb($2::text),
         true
       ),
       updated_at = NOW()
       WHERE id = $1`,
      [id, stored.publicUrl]
    );

    updated++;
    console.log(`  [${padId(id)}] ${row.title} -> ${stored.publicUrl} (${webpBuffer.length} B, ${stored.target})`);
  }

  if (!previewDir) {
    console.log(`[SeedSeatMaps] Completed! Imported seat_map_url for ${updated}/20 events.`);
  }
}

seedSeatMaps()
  .catch((err) => {
    console.error('[SeedSeatMaps] Failed:', err);
    process.exitCode = 1;
  })
  .finally(async () => {
    await pool.end();
  });
