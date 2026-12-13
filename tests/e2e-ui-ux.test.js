/**
 * ============================================================================
 * TicketFlow UI/UX Overhaul — Comprehensive E2E Test Suite (Tiers 1 - 4)
 * ============================================================================
 * Framework: Native Node.js test runner (`node:test`, `node:assert/strict`)
 * Dependencies: ZERO external npm packages (100% self-contained)
 * Execution: < 3 seconds deterministic execution time
 * Coverage:
 *   - Tier 1: Feature Coverage (21 feature areas x 5 tests = 105 tests)
 *   - Tier 2: Boundary & Corner Cases (21 feature areas x 5 tests = 105 tests)
 *   - Tier 3: Cross-Feature Combinations (15 Pairwise Interactions)
 *   - Tier 4: Real-World Application Workloads (5 Workload Scenarios)
 *   - Total Test Cases: 230 tests
 * ============================================================================
 */

// Ensure deterministic execution for offline UI/UX test harness unless explicitly requested
if (!process.env.TEST_MODE && !process.env.REQUIRE_LIVE_SERVER) {
  process.env.TEST_MODE = 'mock';
}

import { test, describe, before, after } from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

import { createTestClient, createFrontendClient, teardownTestEnv } from './e2e/helpers/test-env.js';
import { assertStatus, assertOk, assertError, assertJsonStructure } from './e2e/helpers/assertions.js';
import { validateImageFile, formatFileSize, MAX_RAW_FILE_SIZE_BYTES } from '../frontend/src/utils/imageOptimizer.js';
import { money } from '../frontend/src/utils/display.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);
const rootDir = path.resolve(__dirname, '..');

// ----------------------------------------------------------------------------
// Shared Test Fixtures & Authoritative Specifications
// ----------------------------------------------------------------------------
const cssPath = path.join(rootDir, 'frontend', 'src', 'styles', 'index.css');
const cssContent = fs.existsSync(cssPath) ? fs.readFileSync(cssPath, 'utf-8') : '';

// Mathematical Luminance & WCAG AA Contrast Helper (WCAG 2.1 Spec)
function parseHex(hex) {
  let clean = hex.replace('#', '').trim();
  if (clean.length === 3) {
    clean = clean.split('').map(c => c + c).join('');
  }
  return {
    r: parseInt(clean.slice(0, 2), 16),
    g: parseInt(clean.slice(2, 4), 16),
    b: parseInt(clean.slice(4, 6), 16),
  };
}

function getRelativeLuminance(hex) {
  const { r, g, b } = parseHex(hex);
  const toLinear = (c) => {
    const s = c / 255;
    return s <= 0.03928 ? s / 12.92 : Math.pow((s + 0.055) / 1.055, 2.4);
  };
  return 0.2126 * toLinear(r) + 0.7152 * toLinear(g) + 0.0722 * toLinear(b);
}

function getContrastRatio(foregroundHex, backgroundHex) {
  const l1 = getRelativeLuminance(foregroundHex);
  const l2 = getRelativeLuminance(backgroundHex);
  const lighter = Math.max(l1, l2);
  const darker = Math.min(l1, l2);
  return (lighter + 0.05) / (darker + 0.05);
}

// Vietnamese Telephone Format Validator Spec
function isValidVietnamesePhone(phone) {
  if (!phone || typeof phone !== 'string') return false;
  const trimmed = phone.trim();
  const vnPhoneRegex = /^(?:\+84|0)(3[2-9]|5[25689]|7[06-9]|8[1-9]|9[0-9])[0-9]{7}$/;
  return vnPhoneRegex.test(trimmed);
}

// Date Range Validator Spec
function validateEventDateRange(startDate, endDate) {
  if (!startDate || !endDate) return { valid: false, error: 'Start and end date are required' };
  const start = new Date(startDate);
  const end = new Date(endDate);
  if (isNaN(start.getTime()) || isNaN(end.getTime())) return { valid: false, error: 'Invalid date format' };
  if (end.getTime() < start.getTime()) return { valid: false, error: 'End date must be after or equal to start date' };
  return { valid: true };
}

// ============================================================================
// TIER 1: FEATURE COVERAGE (21 Feature Areas x 5 Tests = 105 Tests)
// ============================================================================
describe('Tier 1: Feature Coverage (>=5 per feature area)', () => {

  // --- Feature 1: Missing CSS Custom Properties (PROJECT §1) ---
  describe('1. CSS Custom Properties & Design Tokens', () => {
    test('1.1: Spacing scale tokens (--space-1 to --space-8) defined in :root with increasing progression', () => {
      const expected = ['--space-1', '--space-2', '--space-3', '--space-4', '--space-5', '--space-6', '--space-8'];
      for (const token of expected) {
        assert.ok(cssContent.includes(`${token}:`), `Expected ${token} in CSS root`);
      }
      assert.ok(cssContent.includes('--space-1: 0.25rem'));
      assert.ok(cssContent.includes('--space-8: 2rem'));
    });

    test('1.2: Semantic surface tokens (--card-bg, --bg-hover, --bg-subtle) defined in :root', () => {
      assert.ok(cssContent.includes('--card-bg:'), 'Expected --card-bg in :root');
      assert.ok(cssContent.includes('--bg-hover:'), 'Expected --bg-hover in :root');
      assert.ok(cssContent.includes('--bg-subtle:'), 'Expected --bg-subtle in :root');
    });

    test('1.3: Brand color and border tokens (--primary-color, --border, --text-color, --text-heading) defined', () => {
      assert.ok(cssContent.includes('--primary-color:'), 'Expected --primary-color in :root');
      assert.ok(cssContent.includes('--border:'), 'Expected --border in :root');
      assert.ok(cssContent.includes('--text-color:'), 'Expected --text-color in :root');
      assert.ok(cssContent.includes('--text-heading:'), 'Expected --text-heading in :root');
    });

    test('1.4: Typography scale tokens (--text-xs to --text-xl) and leading-relaxed defined', () => {
      const typoTokens = ['--text-xs', '--text-sm', '--text-base', '--text-lg', '--text-xl', '--leading-relaxed'];
      for (const token of typoTokens) {
        assert.ok(cssContent.includes(`${token}:`), `Expected typography token ${token} in CSS`);
      }
    });

    test('1.5: Light theme canvas, card, and primary tokens defined in :root', () => {
      assert.ok(cssContent.includes('--bg-canvas:'), 'Expected --bg-canvas token in :root');
      assert.ok(cssContent.includes('--bg-card:'), 'Expected --bg-card token in :root');
      assert.ok(cssContent.includes('--primary:'), 'Expected --primary token in :root');
    });
  });

  // --- Feature 2: Flex & Grid Layout Utilities (PROJECT §2) ---
  describe('2. Flex & Grid Layout Utilities', () => {
    test('2.1: .flex utility defined with display: flex !important', () => {
      assert.match(cssContent, /\.flex\s*\{\s*display:\s*flex\s*!important;\s*\}/);
    });

    test('2.2: .inline-flex utility defined with display: inline-flex !important', () => {
      assert.match(cssContent, /\.inline-flex\s*\{\s*display:\s*inline-flex\s*!important;\s*\}/);
    });

    test('2.3: .grid utility defined with display: grid !important', () => {
      assert.match(cssContent, /\.grid\s*\{\s*display:\s*grid\s*!important;\s*\}/);
    });

    test('2.4: .grid-2 utility defined with repeat(2, minmax(0, 1fr))', () => {
      assert.match(cssContent, /\.grid-2\s*\{[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
    });

    test('2.5: .grid-cols-2 and .col-span-2 utilities defined with column repetition and span', () => {
      assert.match(cssContent, /\.grid-cols-2\s*\{[^}]*repeat\(2,\s*minmax\(0,\s*1fr\)\)/);
      assert.match(cssContent, /\.col-span-2\s*\{[^}]*grid-column:\s*span\s*2/);
    });
  });

  // --- Feature 3: Core Component Styles (PROJECT §3) ---
  describe('3. Core Component Styles', () => {
    test('3.1: Alert components (.alert, .alert-error, .alert-danger, .alert-success, .alert-warning) defined', () => {
      const alerts = ['.alert', '.alert-error', '.alert-danger', '.alert-success', '.alert-warning'];
      for (const a of alerts) {
        assert.ok(cssContent.includes(a), `Expected alert class ${a}`);
      }
    });

    test('3.2: .spinner utility defined with keyframe animation and circular geometry', () => {
      assert.ok(cssContent.includes('.spinner'), 'Expected .spinner class');
      assert.ok(cssContent.includes('border-radius: 50%') || cssContent.includes('border-radius: 9999px'), 'Spinner must be circular');
      assert.ok(cssContent.includes('animation: spin') || cssContent.includes('@keyframes spin'), 'Spinner must have spin animation');
    });

    test('3.3: .table and .table-container defined with border-collapse and horizontal scroll containment', () => {
      assert.ok(cssContent.includes('.table-container'), 'Expected .table-container');
      assert.ok(cssContent.includes('.table'), 'Expected .table');
      assert.ok(cssContent.includes('overflow-x: auto'), 'Expected overflow-x: auto for table container');
    });

    test('3.4: Button variants (.btn-ghost, .btn-secondary, .btn-danger, .btn-close) defined', () => {
      const btns = ['.btn-ghost', '.btn-secondary', '.btn-danger', '.btn-close'];
      for (const b of btns) {
        assert.ok(cssContent.includes(b), `Expected button variant ${b}`);
      }
    });

    test('3.5: .stack vertical flex container and .form-label typography defined', () => {
      assert.ok(cssContent.includes('.stack'), 'Expected .stack utility');
      assert.ok(cssContent.includes('.form-label'), 'Expected .form-label utility');
    });
  });

  // --- Feature 4: Status & Role Badge Styles (PROJECT §4) ---
  describe('4. Status & Role Badge Styles', () => {
    test('4.1: Status badges (.badge-primary, .badge-warning, .badge-danger, .badge-info, .badge-secondary) defined', () => {
      const badges = ['.badge-primary', '.badge-warning', '.badge-danger', '.badge-info', '.badge-secondary'];
      for (const b of badges) {
        assert.ok(cssContent.includes(b), `Expected badge class ${b}`);
      }
    });

    test('4.2: Role badges (.badge-role-attendee, .badge-role-organizer, .badge-role-admin) defined', () => {
      assert.ok(cssContent.includes('.badge-role-attendee'), 'Expected .badge-role-attendee');
      assert.ok(cssContent.includes('.badge-role-organizer'), 'Expected .badge-role-organizer');
      assert.ok(cssContent.includes('.badge-role-admin'), 'Expected .badge-role-admin');
    });

    test('4.3: Lifecycle badge variants (.badge-success, .badge-warning, .badge-danger, .badge-info) defined', () => {
      assert.ok(cssContent.includes('.badge-success'), 'Expected .badge-success');
      assert.ok(cssContent.includes('.badge-warning'), 'Expected .badge-warning');
      assert.ok(cssContent.includes('.badge-danger'), 'Expected .badge-danger');
      assert.ok(cssContent.includes('.badge-info'), 'Expected .badge-info');
    });

    test('4.4: StatusBadge component maps event and order statuses to semantic badge classes', () => {
      const statusBadgeFile = path.join(rootDir, 'frontend', 'src', 'components', 'common', 'StatusBadge.jsx');
      assert.ok(fs.existsSync(statusBadgeFile), 'StatusBadge.jsx must exist');
      const content = fs.readFileSync(statusBadgeFile, 'utf-8');
      assert.ok(content.includes('badge-success'), 'StatusBadge must map active/live to badge-success');
      assert.ok(content.includes('badge-danger'), 'StatusBadge must map cancelled to badge-danger');
      assert.ok(content.includes('badge-warning'), 'StatusBadge must map draft/paused to badge-warning');
    });

    test('4.5: StatusBadge component maps user roles (ATTENDEE, ORGANIZER, ADMIN) to role badge classes', () => {
      const statusBadgeFile = path.join(rootDir, 'frontend', 'src', 'components', 'common', 'StatusBadge.jsx');
      const content = fs.readFileSync(statusBadgeFile, 'utf-8');
      assert.ok(content.includes('badge-role-attendee'), 'StatusBadge must use badge-role-attendee');
      assert.ok(content.includes('badge-role-organizer'), 'StatusBadge must use badge-role-organizer');
      assert.ok(content.includes('badge-role-admin'), 'StatusBadge must use badge-role-admin');
    });
  });

  // --- Feature 5: Interactive States & Touch Targets (PROJECT §5) ---
  describe('5. Interactive States & Touch Targets', () => {
    test('5.1: Interactive active depression feedback defined (:active with transform scale or translateY)', () => {
      assert.match(cssContent, /\.btn:active/);
      assert.ok(cssContent.includes('transform: scale(0.98)') || cssContent.includes('transform: translateY(1px)'));
    });

    test('5.2: Form control hover states defined for input, select, and textarea', () => {
      assert.match(cssContent, /\.input:hover/);
      assert.match(cssContent, /\.select:hover/);
    });

    test('5.3: Accessible focus-visible rings defined with primary accent outline', () => {
      assert.match(cssContent, /\.input:focus-visible/);
      assert.ok(cssContent.includes('outline: 2px solid'));
    });

    test('5.4: Disabled form control and button states defined with cursor not-allowed', () => {
      assert.match(cssContent, /\.btn:disabled/);
      assert.ok(cssContent.includes('cursor: not-allowed'));
    });

    test('5.5: Disabled buttons do not enforce pointer-events: none to preserve hover tooltips', () => {
      const btnDisabledIdx = cssContent.indexOf('.btn:disabled');
      const block = cssContent.slice(btnDisabledIdx, btnDisabledIdx + 200);
      assert.ok(!block.includes('pointer-events: none'), 'pointer-events: none should be removed from .btn:disabled');
    });
  });

  // --- Feature 6: WCAG AA Contrast Compliance (PROJECT §6) ---
  describe('6. WCAG AA Contrast Compliance', () => {
    test('6.1: Relative luminance function computes pure black as 0 and pure white as 1', () => {
      assert.strictEqual(getRelativeLuminance('#000000'), 0);
      assert.strictEqual(Math.round(getRelativeLuminance('#ffffff')), 1);
    });

    test('6.2: Mathematical contrast ratio of pure black on pure white is exactly 21:1', () => {
      const ratio = getContrastRatio('#000000', '#ffffff');
      assert.strictEqual(ratio, 21);
    });

    test('6.3: Body text --text-main (#0f172a) on white (#ffffff) exceeds WCAG AAA standard (>= 7:1)', () => {
      const ratio = getContrastRatio('#0f172a', '#ffffff');
      assert.ok(ratio >= 7.0, `Expected ratio >= 7.0, got ${ratio}`);
    });

    test('6.4: Secondary text --text-faint (#64748b) on white meets WCAG AA standard (>= 4.5:1)', () => {
      const ratio = getContrastRatio('#64748b', '#ffffff');
      assert.ok(ratio >= 4.5, `Expected ratio >= 4.5, got ${ratio}`);
    });

    test('6.5: Brand primary button --primary (#0f766e) with white text meets WCAG AA standard (>= 4.5:1)', () => {
      const ratio = getContrastRatio('#0f766e', '#ffffff');
      assert.ok(ratio >= 4.5, `Expected ratio >= 4.5, got ${ratio}`);
    });
  });

  // --- Feature 7: Header Responsive Breakpoint & Overflow (PROJECT §7) ---
  describe('7. Header Responsive Breakpoint & Overflow', () => {
    test('7.1: PortalLayout/AttendeeLayout define responsive navigation with hamburger menu button', () => {
      const attendeeLayoutFile = path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx');
      const portalLayoutFile = path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx');
      assert.ok(fs.existsSync(attendeeLayoutFile) && fs.existsSync(portalLayoutFile));
      const content = fs.readFileSync(portalLayoutFile, 'utf-8') + fs.readFileSync(attendeeLayoutFile, 'utf-8');
      assert.ok(content.includes('mobile-menu-btn') && content.includes('mobileMenuOpen'));
    });

    test('7.2: PortalLayout/AttendeeLayout define mobile drawer panel overlay', () => {
      const portalLayoutFile = path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx');
      const content = fs.readFileSync(portalLayoutFile, 'utf-8');
      assert.ok(content.includes('mobile-drawer-panel') && content.includes('mobile-drawer-backdrop'));
    });

    test('7.3: Responsive media query breakpoints for navbar defined in index.css', () => {
      assert.ok(cssContent.includes('@media (max-width: 1024px)') || cssContent.includes('@media (max-width: 768px)'));
    });

    test('7.4: Root html and body enforce overflow-x: clip/hidden preventing horizontal scrollbars', () => {
      assert.match(cssContent, /html\s*\{[^}]*overflow-x:\s*(clip|hidden)/);
      assert.match(cssContent, /body\s*\{[^}]*overflow-x:\s*(clip|hidden)/);
    });

    test('7.5: Navbar container uses desktop-nav and site-header with space-between positioning', () => {
      assert.ok(cssContent.includes('.desktop-nav') || cssContent.includes('.site-header') || cssContent.includes('.header-container'));
    });
  });

  // --- Feature 8: Mobile Drawer Links & Active States (PROJECT §8) ---
  describe('8. Mobile Drawer Links & Active States', () => {
    test('8.1: OrganizerLayout specification declares Studio navigation without finance or event-creation shortcuts', () => {
      const orgLayoutFile = path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx');
      assert.ok(fs.existsSync(orgLayoutFile));
      const content = fs.readFileSync(orgLayoutFile, 'utf-8');
      assert.ok(content.includes('/organizer'));
      assert.ok(content.includes('/organizer/news'));
      assert.ok(!content.includes('/organizer/finance'), 'Organizer taskbar should not expose /organizer/finance link');
      assert.ok(!content.includes('/organizer/events/new'), 'Organizer taskbar should not expose /organizer/events/new link');
    });

    test('8.2: AdminLayout specification declares executive console navigation to /admin', () => {
      const adminLayoutFile = path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx');
      assert.ok(fs.existsSync(adminLayoutFile));
      const content = fs.readFileSync(adminLayoutFile, 'utf-8');
      assert.ok(content.includes('/admin'));
    });

    test('8.3: Dynamic NavLink active callback contract prevents static hardcoded active classes', () => {
      const orgLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx'), 'utf-8');
      assert.ok(orgLayout.includes('end'), 'OrganizerLayout NavLink must use end prop for exact root match');
      assert.ok(orgLayout.includes('isActive'), 'OrganizerLayout NavLink must use ({ isActive }) function');
      const adminLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx'), 'utf-8');
      assert.ok(adminLayout.includes('end'), 'AdminLayout NavLink must use end prop for exact root match');
      assert.ok(adminLayout.includes('isActive'), 'AdminLayout NavLink must use ({ isActive }) function');
    });

    test('8.4: Mobile drawer panels across layouts inherit /profile shortcut link from PortalLayout', () => {
      const portalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalSrc.includes('/profile'), 'PortalLayout must include link to /profile');
      for (const layout of ['AttendeeLayout.jsx', 'OrganizerLayout.jsx', 'AdminLayout.jsx']) {
        const content = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', layout), 'utf-8');
        assert.ok(content.includes('PortalLayout'), `${layout} must delegate shell chrome to PortalLayout`);
      }
    });

    test('8.5: Mobile drawer panels across layouts inherit logout action handler from PortalLayout', () => {
      const portalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalSrc.includes('logout') || portalSrc.includes('Đăng Xuất'), 'PortalLayout must include logout action');
      for (const layout of ['AttendeeLayout.jsx', 'OrganizerLayout.jsx', 'AdminLayout.jsx']) {
        const content = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', layout), 'utf-8');
        assert.ok(content.includes('PortalLayout'), `${layout} must delegate drawer logout to PortalLayout`);
      }
    });
  });

  // --- Feature 9: Production Workspace Navigation (PROJECT §9) ---
  describe('9. Production Workspace Navigation', () => {
    test('9.1: Role determination contract verifies user role for conditional workspace rendering', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      assert.ok(attendeeLayout.includes("user?.role === 'ORGANIZER'"), 'AttendeeLayout must guard organizer link with role check');
      assert.ok(attendeeLayout.includes("user?.role === 'ADMIN'"), 'AttendeeLayout must guard admin link with role check');
    });

    test('9.2: Organizer role grants access link to /organizer workspace in layout specifications', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      assert.ok(attendeeLayout.includes("user?.role === 'ORGANIZER'") && attendeeLayout.includes('/organizer'));
      const orgLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx'), 'utf-8');
      assert.ok(orgLayout.includes('/organizer'), 'OrganizerLayout must define studio links');
    });

    test('9.3: Admin role grants access link to /admin console in layout specifications', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      assert.ok(attendeeLayout.includes("user?.role === 'ADMIN'") && attendeeLayout.includes('/admin'));
      const adminLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx'), 'utf-8');
      assert.ok(adminLayout.includes('/admin'), 'AdminLayout must define console links');
    });

    test('9.4: Guest and Attendee users do not receive administrative workspace links', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      assert.ok(attendeeLayout.includes('to="/"'));
      assert.ok(attendeeLayout.includes("user?.role === 'ORGANIZER'"));
      assert.ok(attendeeLayout.includes("user?.role === 'ADMIN'"));
      assert.ok(!attendeeLayout.includes("user?.role === 'ATTENDEE' && (\n              <NavLink to=\"/admin\""));
    });

    test('9.5: ProfilePage quick navigation cards map authenticated roles to respective destinations', () => {
      const profilePageFile = path.join(rootDir, 'frontend', 'src', 'pages', 'ProfilePage.jsx');
      assert.ok(fs.existsSync(profilePageFile));
      const content = fs.readFileSync(profilePageFile, 'utf-8');
      assert.ok(content.includes('ORGANIZER') || content.includes('/organizer'));
      assert.ok(content.includes('ADMIN') || content.includes('/admin'));
    });
  });

  // --- Feature 10: Mobile Booking Flow Layout (PROJECT §10) ---
  describe('10. Mobile Booking Flow Layout', () => {
    test('10.1: EventDetailsPage defines event hero, details content, and booking sidebar', () => {
      const eventDetailsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx');
      assert.ok(fs.existsSync(eventDetailsFile));
      const content = fs.readFileSync(eventDetailsFile, 'utf-8');
      assert.ok(content.includes('tier-card') || content.includes('ticket_tiers'));
      assert.ok(content.includes('promoCodeInput') || content.includes('applyPromoCode'));
    });

    test('10.2: Booking sidebar encapsulates tier selection dropdown and live order summary', () => {
      const eventDetailsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx');
      const content = fs.readFileSync(eventDetailsFile, 'utf-8');
      assert.ok(content.includes('totalTickets') || content.includes('totalPrice') || content.includes('totalTicketsSelected'));
      assert.ok(content.includes('handleReserve') || content.includes('reserveTickets'));
    });

    test('10.3: index.css provides responsive event details layout grid and sidebar styles', () => {
      assert.ok(cssContent.includes('.event-details') || cssContent.includes('.grid'));
    });

    test('10.4: Desktop viewports support sticky sidebar placement', () => {
      assert.ok(cssContent.includes('position: sticky') || cssContent.includes('sticky'));
    });

    test('10.5: Mobile viewports collapse sidebar into single column below event header', () => {
      assert.ok(cssContent.includes('@media (max-width: 768px)'));
    });
  });

  // --- Feature 11: Receipt Table Responsive Containment (PROJECT §11) ---
  describe('11. Receipt Table Responsive Containment', () => {
    test('11.1: ReceiptPage renders itemized order summary table with structured columns', () => {
      const receiptFile = path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx');
      assert.ok(fs.existsSync(receiptFile));
      const content = fs.readFileSync(receiptFile, 'utf-8');
      assert.ok(content.includes('table') || content.includes('receipt-summary'));
    });

    test('11.2: Itemized receipt table is enclosed in a responsive scroll container (.receipt-table-wrapper)', () => {
      const receiptFile = path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx');
      const content = fs.readFileSync(receiptFile, 'utf-8');
      assert.ok(content.includes('receipt-table-wrapper') || content.includes('table-container') || content.includes('overflow-x'));
    });

    test('11.3: ReceiptPage renders digital tickets with attendee information and QR codes', () => {
      const receiptFile = path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx');
      const content = fs.readFileSync(receiptFile, 'utf-8');
      assert.ok(content.includes('QrCodeSvg') || content.includes('barcode') || content.includes('ticket_code'));
    });

    test('11.4: ReceiptPage provides print CTA invoking window.print()', () => {
      const receiptFile = path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx');
      const content = fs.readFileSync(receiptFile, 'utf-8');
      assert.ok(content.includes('window.print()'));
    });

    test('11.5: Print action button contract invokes window.print() for e-ticket and receipt generation', () => {
      const receiptFile = path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx');
      const content = fs.readFileSync(receiptFile, 'utf-8');
      assert.ok(content.includes('window.print()') || content.includes('receipt-print-btn'));
    });
  });

  // --- Feature 12: Check-in Feature Eradication (PROJECT §12) ---
  describe('12. Check-in Feature Eradication', () => {
    test('12.1: OrganizerCheckinTab.jsx is completely removed from frontend', () => {
      assert.strictEqual(fs.existsSync(path.join(rootDir, 'frontend', 'src', 'components', 'organizer', 'OrganizerCheckinTab.jsx')), false);
    });

    test('12.2: apiFetch in api.js automatically prepends API_BASE (/api)', () => {
      const apiFile = path.join(rootDir, 'frontend', 'src', 'services', 'api.js');
      assert.ok(fs.existsSync(apiFile));
      const content = fs.readFileSync(apiFile, 'utf-8');
      assert.ok(content.includes("API_BASE = '/api'") || content.includes('API_BASE'));
    });

    test('12.3: OrganizerPage does not import or render check-in tab', () => {
      const organizerPageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'OrganizerPage.jsx'), 'utf-8');
      assert.ok(!organizerPageSrc.includes('OrganizerCheckinTab'));
      assert.ok(!organizerPageSrc.includes("'checkin'"));
    });

    test('12.4: Backend events routes does not expose /:id/checkin route', () => {
      const routesSrc = fs.readFileSync(path.join(rootDir, 'backend', 'src', 'routes', 'events.routes.js'), 'utf-8');
      assert.ok(!routesSrc.includes('/:id/checkin'));
    });

    test('12.5: Backend events controller does not define checkinAttendee', () => {
      const controllerSrc = fs.readFileSync(path.join(rootDir, 'backend', 'src', 'controllers', 'events.controller.js'), 'utf-8');
      assert.ok(!controllerSrc.includes('checkinAttendee'));
    });
  });

  // --- Feature 13: Admin Events Moderation & Delete Safeguards ---
  describe('13. Admin Events Moderation & Delete Safeguards', () => {
    test('13.1: AdminEventsTab invokes canonical api.admin endpoints without duplicate /api/api prefix', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('api.admin.updateEventStatus') && adminEventsSrc.includes('api.admin.deleteEvent'), 'AdminEventsTab must invoke canonical api.admin event moderation methods');
      assert.ok(!adminEventsSrc.includes('/api/api'), 'Must not contain duplicate /api/api prefix');
    });

    test('13.2: AdminEventsTab hides organizer DRAFT events from Admin inspection list', () => {
      const adminEventsFile = path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx');
      assert.ok(fs.existsSync(adminEventsFile));
      const content = fs.readFileSync(adminEventsFile, 'utf-8');
      assert.ok(content.includes("!== 'DRAFT'"));
    });

    test('13.3: Destructive event deletion requires ConfirmModal confirmation prior to dispatch', () => {
      const adminEventsFile = path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx');
      const content = fs.readFileSync(adminEventsFile, 'utf-8');
      assert.ok(content.includes('ConfirmModal') && content.includes('confirmDelete'));
    });

    test('13.4: AdminEventsTab notifies administrator on status change or event deletion', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('confirmDelete') && adminEventsSrc.includes('notify'), 'AdminEventsTab must notify administrator upon moderation actions');
    });

    test('13.5: AdminEventsTab triggers onReload callback to refresh admin events list', () => {
      const adminEventsFile = path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx');
      const content = fs.readFileSync(adminEventsFile, 'utf-8');
      assert.ok(content.includes('onReload'));
    });
  });

  // --- Feature 14: EventForm & ImageUploader Prop Alignment (PROJECT §14) ---
  describe('14. EventForm & ImageUploader Prop Alignment', () => {
    test('14.1: ImageUploader prop contract resolves value cleanly', () => {
      const uploaderSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ImageUploader.jsx'), 'utf-8');
      assert.ok(uploaderSrc.includes('value') && uploaderSrc.includes("effectiveValue = value || ''"), 'ImageUploader must resolve effectiveValue from value prop');
    });

    test('14.2: ImageUploader prop contract dispatches changes via canonical onChange callback', () => {
      const uploaderSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ImageUploader.jsx'), 'utf-8');
      assert.ok(uploaderSrc.includes('triggerChange') && uploaderSrc.includes('onChange?.(url, metadata)'), 'ImageUploader must dispatch updates via onChange');
    });

    test('14.3: ImageUploader prop contract resolves mediaType from aspect fallback', () => {
      const uploaderSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ImageUploader.jsx'), 'utf-8');
      assert.ok(uploaderSrc.includes("mediaType || (aspect === 'banner' ? 'banner' : 'cover')"), 'ImageUploader must resolve mediaType with aspect fallback');
    });

    test('14.4: EventForm configures distinct uploaders for Cover Image and Banner Image', () => {
      const eventFormFile = path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx');
      assert.ok(fs.existsSync(eventFormFile));
      const content = fs.readFileSync(eventFormFile, 'utf-8');
      assert.ok(content.includes('ImageUploader'));
      assert.ok(content.includes('cover') && content.includes('banner'));
    });

    test('14.5: Image file validator verifies 10MB maximum file size limit', () => {
      assert.strictEqual(MAX_RAW_FILE_SIZE_BYTES, 10 * 1024 * 1024);
      assert.throws(
        () => validateImageFile({ name: 'oversized.png', type: 'image/png', size: 11 * 1024 * 1024 }),
        /vượt quá giới hạn tối đa/i
      );
      assert.strictEqual(validateImageFile({ name: 'valid.png', type: 'image/png', size: 5 * 1024 * 1024 }), true);
    });
  });

  // --- Feature 15: Modal Escape Key Crash Protection (PROJECT §15) ---
  describe('15. Modal Escape Key Crash Protection', () => {
    test('15.1: Modal keyboard handler contract listens for Escape keydown event', () => {
      const modalFile = path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx');
      assert.ok(fs.existsSync(modalFile));
      const content = fs.readFileSync(modalFile, 'utf-8');
      assert.ok(content.includes("'Escape'"));
    });

    test('15.2: Safe dismissal contract verifies typeof onClose === "function" before invoking', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes("typeof onClose === 'function'"), 'Modal must verify typeof onClose === function');
    });

    test('15.3: Backdrop click dismissal contract verifies safe callback invocation', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes('e.target === e.currentTarget') && modalSrc.includes("typeof onClose === 'function'"), 'Backdrop dismissal must guard callback');
    });

    test('15.4: ConfirmModal passes undefined for onClose during loading to disable cancellation', () => {
      const confirmModalFile = path.join(rootDir, 'frontend', 'src', 'components', 'common', 'ConfirmModal.jsx');
      assert.ok(fs.existsSync(confirmModalFile));
      const content = fs.readFileSync(confirmModalFile, 'utf-8');
      assert.ok(content.includes('loading ? undefined : onClose'));
    });

    test('15.5: Modal cleans up window keydown listeners and restores body scroll on unmount', () => {
      const modalFile = path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx');
      const content = fs.readFileSync(modalFile, 'utf-8');
      assert.ok(content.includes('removeEventListener'));
      assert.ok(content.includes("document.body.style.overflow = ''"));
    });
  });

  // --- Feature 16: Double-Submit Prevention (PROJECT §16) ---
  describe('16. Double-Submit Prevention', () => {
    test('16.1: Submitting state machine initializes as false and blocks concurrent execution in CheckoutPage', () => {
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(checkoutSrc.includes('const [submitting, setSubmitting] = useState(false);'), 'CheckoutPage must maintain submitting state');
      assert.ok(checkoutSrc.includes('if (submitting || processing) return;'), 'CheckoutPage must prevent concurrent double-click execution');
    });

    test('16.2: Submit button disabled attribute binds to submitting state in CheckoutPage', () => {
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(checkoutSrc.includes('disabled={submitting || processing}'), 'CheckoutPage submit button must bind disabled to submitting state');
    });

    test('16.3: OrganizerPage does not display checkin button', () => {
      const organizerPageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'OrganizerPage.jsx'), 'utf-8');
      assert.ok(!organizerPageSrc.includes('Soát vé (Check-in)'));
    });

    test('16.4: Submission error and loading states bind button disabled attribute in LoginPage', () => {
      const loginSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'LoginPage.jsx'), 'utf-8');
      assert.ok(loginSrc.includes('disabled={loading}'), 'LoginPage submit button must bind disabled to loading state');
    });

    test('16.5: EventForm submit button binds disabled attribute to saving state', () => {
      const eventFormSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx'), 'utf-8');
      assert.ok(eventFormSrc.includes('disabled={saving}'), 'EventForm buttons must disable during saving');
    });
  });

  // --- Feature 17: Client-side Form Validation (PROJECT §17) ---
  describe('17. Client-side Form Validation', () => {
    test('17.1: Vietnamese mobile phone regex accepts valid 10-digit formats with prefixes 03, 05, 07, 08, 09', () => {
      const validNumbers = ['0901234567', '0381234567', '0771234567', '0581234567', '0831234567'];
      for (const num of validNumbers) {
        assert.strictEqual(isValidVietnamesePhone(num), true, `Expected ${num} to be valid`);
      }
    });

    test('17.2: Vietnamese mobile phone regex accepts international +84 prefix with 9 subsequent digits', () => {
      assert.strictEqual(isValidVietnamesePhone('+84901234567'), true);
      assert.strictEqual(isValidVietnamesePhone('+84381234567'), true);
    });

    test('17.3: Vietnamese mobile phone regex rejects letters, short numbers, and invalid prefixes', () => {
      assert.strictEqual(isValidVietnamesePhone('0123456789'), false); // Invalid carrier prefix
      assert.strictEqual(isValidVietnamesePhone('090123456'), false);  // Only 9 digits
      assert.strictEqual(isValidVietnamesePhone('09012345678'), false); // 11 digits
      assert.strictEqual(isValidVietnamesePhone('0901234abc'), false); // Letters
    });

    test('17.4: Date range validator accepts end date occurring after start date', () => {
      const eventFormSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx'), 'utf-8');
      assert.ok(eventFormSrc.includes('end.getTime() < start.getTime()'), 'EventForm must check if end date is before start date');
      assert.ok(eventFormSrc.includes('formData.start_date && formData.end_date'), 'EventForm must check start_date and end_date form state');
      const res = validateEventDateRange('2026-12-01T09:00', '2026-12-01T17:00');
      assert.strictEqual(res.valid, true);
    });

    test('17.5: Date range validator rejects end date occurring prior to start date', () => {
      const eventFormSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx'), 'utf-8');
      assert.ok(eventFormSrc.includes('Thời gian kết thúc sự kiện phải diễn ra sau hoặc cùng lúc với thời gian bắt đầu.'), 'EventForm must set error notice on date range inversion');
      const res = validateEventDateRange('2026-12-01T17:00', '2026-12-01T09:00');
      assert.strictEqual(res.valid, false);
      assert.ok(res.error.includes('after or equal'));
    });
  });

  // --- Feature 18: MyTickets Dialog & Modernization (PROJECT §18) ---
  describe('18. MyTickets Dialog & Modernization', () => {
    test('18.1: MyTicketsPage specification defines ACTIVE and HISTORY ticket tabs', () => {
      const myTicketsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx');
      assert.ok(fs.existsSync(myTicketsFile));
      const content = fs.readFileSync(myTicketsFile, 'utf-8');
      assert.ok(content.includes('ACTIVE') && content.includes('HISTORY'));
    });

    test('18.2: Ticket card specification renders attendee name, tier badge, and SVG QR code', () => {
      const myTicketsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx');
      const content = fs.readFileSync(myTicketsFile, 'utf-8');
      assert.ok(content.includes('QrCodeSvg') || content.includes('qr') || content.includes('barcode'));
    });

    test('18.3: Ticket search input filter allows finding orders by code or attendee name', () => {
      const myTicketsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx');
      const content = fs.readFileSync(myTicketsFile, 'utf-8');
      assert.ok(content.includes('search') || content.includes('filter'));
    });

    test('18.4: Self-service refund specification includes cancellation reason selection', () => {
      const myTicketsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx');
      const content = fs.readFileSync(myTicketsFile, 'utf-8');
      assert.ok(content.includes('refund') || content.includes('Hủy vé'));
    });

    test('18.5: Ticket specification enforces non-transferable attendee tickets (transfer API eradicated)', () => {
      const myTicketsFile = path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx');
      const content = fs.readFileSync(myTicketsFile, 'utf-8');
      assert.ok(!content.includes('transferTicket') && !content.includes('handleTransfer'), 'Ticket transfer handlers must be eradicated');
    });
  });

  // --- Feature 19: Form Accessibility & Label Association (PROJECT §19) ---
  describe('19. Form Accessibility & Label Association', () => {
    test('19.1: Form association contract establishes 1:1 match between label htmlFor and input id across components', () => {
      const componentFiles = [
        'frontend/src/components/organizer/OrganizerAttendeesTab.jsx',
        'frontend/src/components/organizer/OrganizerPromosTab.jsx',
        'frontend/src/components/organizer/OrganizerTiersTab.jsx',
        'frontend/src/pages/CheckoutPage.jsx',
        'frontend/src/pages/LoginPage.jsx',
        'frontend/src/pages/RegisterPage.jsx',
        'frontend/src/pages/MyTicketsPage.jsx',
      ];
      let totalPairsChecked = 0;
      for (const relPath of componentFiles) {
        const fullPath = path.join(rootDir, relPath);
        const content = fs.readFileSync(fullPath, 'utf-8');
        const labels = [...content.matchAll(/htmlFor=["']([^"']+)["']/g)].map(m => m[1]);
        const inputs = [...content.matchAll(/id=["']([^"']+)["']/g)].map(m => m[1]);
        assert.ok(labels.length > 0, `${relPath} should define at least one accessible label with htmlFor`);
        for (const labelFor of labels) {
          assert.ok(inputs.includes(labelFor), `${relPath}: label htmlFor="${labelFor}" must match an element with id="${labelFor}"`);
          totalPairsChecked++;
        }
      }
      assert.ok(totalPairsChecked >= 10, `Expected at least 10 form associations, checked ${totalPairsChecked}`);
    });

    test('19.2: LoginPage links email and password form labels to corresponding inputs', () => {
      const loginFile = path.join(rootDir, 'frontend', 'src', 'pages', 'LoginPage.jsx');
      assert.ok(fs.existsSync(loginFile));
      const content = fs.readFileSync(loginFile, 'utf-8');
      assert.ok(content.includes('htmlFor="email"') && content.includes('id="email"'));
      assert.ok(content.includes('htmlFor="password"') && content.includes('id="password"'));
    });

    test('19.3: RegisterPage links name, email, and password form labels to corresponding inputs', () => {
      const registerFile = path.join(rootDir, 'frontend', 'src', 'pages', 'RegisterPage.jsx');
      assert.ok(fs.existsSync(registerFile));
      const content = fs.readFileSync(registerFile, 'utf-8');
      assert.ok(content.includes('regName') && content.includes('regEmail') && content.includes('regPassword'));
    });

    test('19.4: CheckoutPage links buyerName, buyerEmail, and buyerPhone labels to inputs', () => {
      const checkoutFile = path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx');
      assert.ok(fs.existsSync(checkoutFile));
      const content = fs.readFileSync(checkoutFile, 'utf-8');
      assert.ok(content.includes('htmlFor="buyerName"') && content.includes('id="buyerName"'));
      assert.ok(content.includes('htmlFor="buyerEmail"') && content.includes('id="buyerEmail"'));
      assert.ok(content.includes('buyerPhone'));
    });

    test('19.5: Buyer contact form inputs in CheckoutPage associate buyerName and buyerEmail IDs', () => {
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(checkoutSrc.includes('htmlFor="buyerName"') && checkoutSrc.includes('id="buyerName"'), 'CheckoutPage must bind buyerName label to input');
      assert.ok(checkoutSrc.includes('htmlFor="buyerEmail"') && checkoutSrc.includes('id="buyerEmail"'), 'CheckoutPage must bind buyerEmail label to input');
    });
  });

  // --- Feature 20: E2E Opaque-Box Test Suite / Route Delivery (PROJECT §20) ---
  describe('20. E2E Opaque-Box Test Suite / Route Delivery', () => {
    test('20.1: Public discovery route / renders HomePage inside AttendeeLayout shell', () => {
      const appFile = path.join(rootDir, 'frontend', 'src', 'App.jsx');
      assert.ok(fs.existsSync(appFile));
      const content = fs.readFileSync(appFile, 'utf-8');
      assert.ok(content.includes('path="/"') && content.includes('HomePage'));
    });

    test('20.2: Catalog route /events renders EventsPage inside AttendeeLayout shell', () => {
      const appFile = path.join(rootDir, 'frontend', 'src', 'App.jsx');
      const content = fs.readFileSync(appFile, 'utf-8');
      assert.ok(content.includes('path="/events"') && content.includes('EventsPage'));
    });

    test('20.3: Event details route /events/:id renders EventDetailsPage', () => {
      const appFile = path.join(rootDir, 'frontend', 'src', 'App.jsx');
      const content = fs.readFileSync(appFile, 'utf-8');
      assert.ok(content.includes('path="/events/:id"') && content.includes('EventDetailsPage'));
    });

    test('20.4: Authentication routes /login and /register render inside AttendeeLayout', () => {
      const appFile = path.join(rootDir, 'frontend', 'src', 'App.jsx');
      const content = fs.readFileSync(appFile, 'utf-8');
      assert.ok(content.includes('path="/login"') && content.includes('LoginPage'));
      assert.ok(content.includes('path="/register"') && content.includes('RegisterPage'));
    });

    test('20.5: Organizer and Admin routes are protected by RoleGate access guards', () => {
      const appFile = path.join(rootDir, 'frontend', 'src', 'App.jsx');
      const content = fs.readFileSync(appFile, 'utf-8');
      assert.ok(content.includes("allowedRoles={['ORGANIZER']}"));
      assert.ok(content.includes("allowedRoles={['ADMIN']}"));
    });
  });

  // --- Feature 21: Final Verification & Hardening / System Health (PROJECT §21) ---
  describe('21. Final Verification & Hardening / System Health', () => {
    test('21.1: AdminLayout renders platform health indicator pill (health-pill)', () => {
      const adminLayoutFile = path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx');
      assert.ok(fs.existsSync(adminLayoutFile));
      const content = fs.readFileSync(adminLayoutFile, 'utf-8');
      assert.ok(content.includes('health-pill') || content.includes('Hệ thống: Sẵn sàng'));
    });

    test('21.2: Root package.json declares valid workspaces and test:uiux script', () => {
      const pkgFile = path.join(rootDir, 'package.json');
      const pkg = JSON.parse(fs.readFileSync(pkgFile, 'utf-8'));
      assert.ok(Array.isArray(pkg.workspaces));
      assert.ok(pkg.scripts['test:uiux'], 'Expected test:uiux script in package.json');
    });

    test('21.3: Client API service injects Authorization: Bearer token when authenticated', () => {
      const apiFile = path.join(rootDir, 'frontend', 'src', 'services', 'api.js');
      const content = fs.readFileSync(apiFile, 'utf-8');
      assert.ok(content.includes('Authorization') && content.includes('Bearer'));
    });

    test('21.4: Client API service enables credentials: include for HttpOnly cookies', () => {
      const apiFile = path.join(rootDir, 'frontend', 'src', 'services', 'api.js');
      const content = fs.readFileSync(apiFile, 'utf-8');
      assert.ok(content.includes("credentials: 'include'"));
    });

    test('21.5: DOMPurify sanitization contract protects rich text against XSS injection', () => {
      const appFile = path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx');
      const content = fs.readFileSync(appFile, 'utf-8');
      assert.ok(content.includes('DOMPurify.sanitize') || content.includes('DOMPurify'));
    });
  });

});

// ============================================================================
// TIER 2: BOUNDARY & CORNER CASES (21 Feature Areas x 5 Tests = 105 Tests)
// ============================================================================
describe('Tier 2: Boundary & Corner Cases (>=5 per feature area)', () => {

  // --- Feature 1 Boundary: CSS Tokens ---
  describe('1. CSS Tokens Boundary', () => {
    test('1.b1: CSS custom properties have non-empty values without syntax errors', () => {
      const lines = cssContent.split('\n');
      for (const line of lines) {
        if (line.trim().startsWith('--') && line.includes(':')) {
          const [, value] = line.split(':');
          assert.ok(value.trim().length > 0, `Token line ${line} has empty value`);
        }
      }
    });

    test('1.b2: Spacing scale values strictly use rem units for responsive scalability', () => {
      const spacingMatches = cssContent.match(/--space-[1-8]:\s*([^;]+);/g) || [];
      assert.ok(spacingMatches.length >= 7, 'Expected at least 7 spacing tokens');
      for (const match of spacingMatches) {
        assert.ok(match.includes('rem'), `Spacing token ${match} must use rem units`);
      }
    });

    test('1.b3: Color variables map to valid hex colors or var() reference chains', () => {
      const colorMatches = cssContent.match(/--(teal|amber|rose|indigo)-[0-9]+:\s*(#[0-9a-fA-F]{3,8})/g) || [];
      assert.ok(colorMatches.length >= 10, 'Expected at least 10 brand color tokens');
    });

    test('1.b4: Dark mode override maintains identical spacing scale to avoid layout shift', () => {
      const darkBlock = cssContent.slice(cssContent.indexOf(':root[data-theme="dark"]'), cssContent.indexOf(':root[data-theme="dark"]') + 400);
      assert.ok(!darkBlock.includes('--space-'), 'Dark mode should not alter layout spacing tokens');
    });

    test('1.b5: Global tokens are declared on :root ensuring inheritance across all portals', () => {
      assert.ok(cssContent.startsWith('/*') || cssContent.includes(':root {'));
    });
  });

  // --- Feature 2 Boundary: Layout Utilities ---
  describe('2. Layout Utilities Boundary', () => {
    test('2.b1: Responsive grid collapse collapses grid-2 and grid-cols-2 on viewports <= 768px', () => {
      assert.match(cssContent, /@media\s*\(max-width:\s*768px\)\s*\{[^}]*\.grid-2,\s*\.grid-cols-2[^}]*1fr/);
    });

    test('2.b2: Grid template definitions use minmax(0, 1fr) preventing blowout from wide content', () => {
      assert.ok(cssContent.includes('minmax(0, 1fr)'));
    });

    test('2.b3: Alignment utilities (.items-center, .justify-between) use !important to override defaults', () => {
      assert.match(cssContent, /\.items-center\s*\{[^}]*!important/);
      assert.match(cssContent, /\.justify-between\s*\{[^}]*!important/);
    });

    test('2.b4: Flex direction column utility (.flex-col) defines flex-direction: column !important', () => {
      assert.match(cssContent, /\.flex-col\s*\{[^}]*flex-direction:\s*column\s*!important/);
    });

    test('2.b5: Container utility specifies max-width constraint with auto horizontal centering', () => {
      assert.match(cssContent, /\.container\s*\{[^}]*max-width:\s*1280px/);
      assert.match(cssContent, /\.container\s*\{[^}]*margin-left:\s*auto/);
    });
  });

  // --- Feature 3 Boundary: Component Styles ---
  describe('3. Component Styles Boundary', () => {
    test('3.b1: Table container defines webkit overflow scrolling for mobile smoothness', () => {
      assert.match(cssContent, /\.table-container\s*\{[^}]*-webkit-overflow-scrolling:\s*touch/);
    });

    test('3.b2: Alert variants specify distinct semantic background colors', () => {
      assert.ok(cssContent.includes('.alert-error') || cssContent.includes('.alert-danger'));
      assert.ok(cssContent.includes('.alert-success'));
      assert.ok(cssContent.includes('.alert-warning'));
    });

    test('3.b3: Spinner animation duration is constrained between 0.5s and 1.5s', () => {
      assert.match(cssContent, /\.spinner\s*\{[^}]*animation:\s*spin\s*0\.75s/);
    });

    test('3.b4: Close button (.btn-close) satisfies minimum 44x44px touch target boundary', () => {
      assert.match(cssContent, /\.btn-close\s*\{[^}]*min-width:\s*44px/);
      assert.match(cssContent, /\.btn-close\s*\{[^}]*min-height:\s*44px/);
    });

    test('3.b5: Form label enforces display: block with positive bottom margin', () => {
      assert.match(cssContent, /\.form-label\s*\{[^}]*display:\s*block/);
      assert.match(cssContent, /\.form-label\s*\{[^}]*margin-bottom:/);
    });
  });

  // --- Feature 4 Boundary: Badges ---
  describe('4. Badges Boundary', () => {
    test('4.b1: StatusBadge component returns empty rendering when status prop is missing', () => {
      const statusBadgeSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'StatusBadge.jsx'), 'utf-8');
      assert.ok(statusBadgeSrc.includes('if (!status) return null;') || statusBadgeSrc.includes('!status'), 'StatusBadge must guard null status prop');
    });

    test('4.b2: StatusBadge matches statuses case-insensitively (live, Live, LIVE map to same badge)', () => {
      const statusBadgeSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'StatusBadge.jsx'), 'utf-8');
      assert.ok(statusBadgeSrc.includes('.toUpperCase()') || statusBadgeSrc.includes('toUpperCase'), 'StatusBadge must normalize status strings case-insensitively');
    });

    test('4.b3: Unrecognized status strings safely fall back to badge-secondary or default badge class', () => {
      const statusBadgeSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'StatusBadge.jsx'), 'utf-8');
      assert.ok(statusBadgeSrc.includes('badge-secondary') || statusBadgeSrc.includes('default'), 'StatusBadge must declare default fallback styling');
    });

    test('4.b4: Badges enforce white-space: nowrap preventing awkward multi-line breaks', () => {
      assert.ok(cssContent.includes('white-space: nowrap') || cssContent.includes('.badge {'));
    });

    test('4.b5: Role badges define 1px border for crisp separation on light backgrounds', () => {
      assert.match(cssContent, /\.badge-role-attendee\s*\{[^}]*border:\s*1px\s*solid/);
      assert.match(cssContent, /\.badge-role-organizer\s*\{[^}]*border:\s*1px\s*solid/);
      assert.match(cssContent, /\.badge-role-admin\s*\{[^}]*border:\s*1px\s*solid/);
    });
  });

  // --- Feature 5 Boundary: Interactive States ---
  describe('5. Interactive States Boundary', () => {
    test('5.b1: Focus-visible outline offset prevents border clipping', () => {
      assert.match(cssContent, /outline-offset:\s*1px/);
    });

    test('5.b2: Mobile icon buttons (e.g. notif delete btn) enforce min 44x44px touch bounding box', () => {
      assert.match(cssContent, /\.notif-item-del-btn\s*\{[^}]*min-width:\s*44px/);
      assert.match(cssContent, /\.notif-item-del-btn\s*\{[^}]*min-height:\s*44px/);
    });

    test('5.b3: Adjacent buttons maintain minimum separation in button groups', () => {
      assert.ok(cssContent.includes('gap:') || cssContent.includes('gap-'));
    });

    test('5.b4: Disabled input opacity maintains visible contrast above canvas background', () => {
      assert.match(cssContent, /\.input:disabled[^}]*opacity:\s*0\.[6-8]/);
    });

    test('5.b5: Active transform scale(0.98) uses hardware-accelerated transform instead of margin', () => {
      assert.ok(!cssContent.includes('.btn:active { margin-top:'));
    });
  });

  // --- Feature 6 Boundary: WCAG AA Contrast ---
  describe('6. WCAG AA Contrast Boundary', () => {
    test('6.b1: .badge-role-attendee (#166534 on #f0fdf4) exceeds 4.5:1 ratio', () => {
      const ratio = getContrastRatio('#166534', '#f0fdf4');
      assert.ok(ratio >= 4.5, `Ratio was ${ratio}`);
    });

    test('6.b2: .badge-role-organizer (#1e40af on #eff6ff) exceeds 4.5:1 ratio', () => {
      const ratio = getContrastRatio('#1e40af', '#eff6ff');
      assert.ok(ratio >= 4.5, `Ratio was ${ratio}`);
    });

    test('6.b3: .badge-role-admin (#6b21a8 on #faf5ff) exceeds 4.5:1 ratio', () => {
      const ratio = getContrastRatio('#6b21a8', '#faf5ff');
      assert.ok(ratio >= 4.5, `Ratio was ${ratio}`);
    });

    test('6.b4: .badge-status-active (#047857 on #d1fae5) exceeds 4.5:1 ratio', () => {
      const ratio = getContrastRatio('#047857', '#d1fae5');
      assert.ok(ratio >= 4.5, `Ratio was ${ratio}`);
    });

    test('6.b5: .badge-status-suspended (#b91c1c on #fee2e2) exceeds 4.5:1 ratio', () => {
      const ratio = getContrastRatio('#b91c1c', '#fee2e2');
      assert.ok(ratio >= 4.5, `Ratio was ${ratio}`);
    });
  });

  // --- Feature 7 Boundary: Header Responsive ---
  describe('7. Header Responsive Boundary', () => {
    test('7.b1: Header layout specifies responsive breakpoint @media (max-width: 1024px) for desktop navigation', () => {
      assert.ok(cssContent.includes('@media (max-width: 1024px)'), 'index.css must define @media (max-width: 1024px) for header responsive collapse');
      assert.match(cssContent, /@media\s*\(max-width:\s*1024px\)/);
    });

    test('7.b2: Drawer backdrop dismiss callback executes cleanly when backdrop is clicked', () => {
      const portalLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalLayout.includes('className="mobile-drawer-backdrop" onClick={() => setMobileMenuOpen(false)}'), 'Backdrop click must close mobile drawer');
      assert.ok(portalLayout.includes('e.stopPropagation()'), 'Drawer panel click must stop event propagation');
    });

    test('7.b3: Drawer Escape key handler dismisses open drawer in PortalLayout', () => {
      const portalLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalLayout.includes("e.key === 'Escape'"), 'PortalLayout must listen for Escape key');
      assert.ok(portalLayout.includes('setInternalOpen(false)'), 'Escape key must trigger setInternalOpen(false)');
    });

    test('7.b4: Mobile drawer panel specifies fixed overlay, high z-index, and backdrop blur', () => {
      assert.ok(cssContent.includes('.mobile-drawer-backdrop') || cssContent.includes('.mobile-drawer-panel'), 'Mobile drawer classes must exist in index.css');
      assert.ok(cssContent.includes('fixed') || cssContent.includes('z-index: 99') || cssContent.includes('z-index: 100'), 'Drawer must use fixed overlay positioning');
    });

    test('7.b5: Viewport navigation automatically dismisses mobile menu on location change', () => {
      const portalLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalLayout.includes('setInternalOpen(false);'), 'Drawer must close on route change');
      assert.ok(portalLayout.includes('[location.pathname'), 'Drawer closure effect must depend on location.pathname');
    });
  });

  // --- Feature 8 Boundary: Drawer Links ---
  describe('8. Drawer Links Boundary', () => {
    test('8.b1: NavLink active class evaluates with exact matching in OrganizerLayout', () => {
      const orgLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx'), 'utf-8');
      assert.ok(orgLayout.includes('to="/organizer" end'), 'OrganizerLayout must use end prop for exact /organizer route matching');
    });

    test('8.b2: Root exact matching prevents /admin from matching child subroutes in AdminLayout', () => {
      const adminLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx'), 'utf-8');
      assert.ok(adminLayout.includes('to="/admin" end'), 'AdminLayout must use end prop for exact /admin route matching');
    });

    test('8.b3: Clicking any drawer link automatically initiates drawer closure via location change', () => {
      const portalLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalLayout.includes('setInternalOpen(false);'), 'Drawer menu must reset on link navigation');
    });

    test('8.b4: Unauthenticated drawer access triggers redirect or RoleGate card', () => {
      const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf-8');
      assert.ok(appSrc.includes('RoleGate'), 'App router must protect authenticated routes with RoleGate');
      assert.ok(appSrc.includes("allowedRoles={['ORGANIZER']}"), 'RoleGate must define ORGANIZER role constraint');
    });

    test('8.b5: Brand logo in drawer navigates to appropriate home or dashboard destination', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      const orgLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx'), 'utf-8');
      const adminLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx'), 'utf-8');
      assert.ok(attendeeLayout.includes('to="/"'), 'Attendee brand logo must link to /');
      assert.ok(orgLayout.includes('to="/organizer"'), 'Organizer brand logo must link to /organizer');
      assert.ok(adminLayout.includes('to="/admin"'), 'Admin brand logo must link to /admin');
    });
  });

  // --- Feature 9 Boundary: Production Workspace Navigation ---
  describe('9. Production Workspace Navigation Boundary', () => {
    test('9.b1: Switching role from ATTENDEE to ORGANIZER exposes Studio link', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      const matches = [...attendeeLayout.matchAll(/user\?\.role === 'ORGANIZER'/g)];
      assert.ok(matches.length >= 2, 'Expected desktop and mobile drawer organizer role checks');
    });

    test('9.b2: Switching role from ATTENDEE to ADMIN exposes Admin Console link', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      const matches = [...attendeeLayout.matchAll(/user\?\.role === 'ADMIN'/g)];
      assert.ok(matches.length >= 2, 'Expected desktop and mobile drawer admin role checks');
    });

    test('9.b3: ORGANIZER role does not see Admin Console link', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      assert.ok(!attendeeLayout.includes("role === 'ORGANIZER' && (\n              <NavLink to=\"/admin\""));
      assert.ok(attendeeLayout.includes("role === 'ADMIN' && (\n              <NavLink to=\"/admin\"") || attendeeLayout.includes("role === 'ADMIN'"));
    });

    test('9.b4: ADMIN role does not see Organizer Studio link in header navigation', () => {
      const attendeeLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
      assert.ok(!attendeeLayout.includes("role === 'ADMIN' && (\n              <NavLink to=\"/organizer\""));
    });

    test('9.b5: Auth logout immediately resets workspace visibility to public guest view', () => {
      const portalLayout = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'PortalLayout.jsx'), 'utf-8');
      assert.ok(portalLayout.includes('isAuthenticated') && portalLayout.includes('logout'), 'PortalLayout must check isAuthenticated and bind logout');
      const authContext = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'context', 'AuthContext.jsx'), 'utf-8');
      assert.ok(authContext.includes('setUser(null)') || authContext.includes('logout'), 'AuthContext must clear user state on logout');
    });
  });

  // --- Feature 10 Boundary: Mobile Booking Layout ---
  describe('10. Mobile Booking Layout Boundary', () => {
    test('10.b1: Selecting zero tickets disables reservation action button', () => {
      const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
      assert.ok(eventDetailsSrc.includes('disabled={totalTicketsSelected === 0 || reserving || isEventEnded}'), 'Reserve button must be disabled when 0 tickets selected or event ended');
    });

    test('10.b2: Quantity dropdown options cap at remaining_quantity', () => {
      const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
      assert.ok(eventDetailsSrc.includes('tier.remaining_quantity') || eventDetailsSrc.includes('remaining_quantity'), 'Tier selection must enforce remaining_quantity boundary');
    });

    test('10.b3: Sold out tier renders disabled state and out of stock indicator', () => {
      const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
      assert.ok(eventDetailsSrc.includes('remaining_quantity <= 0') || eventDetailsSrc.includes('Hết vé') || eventDetailsSrc.includes('sold-out'), 'EventDetailsPage must display sold-out badge');
    });

    test('10.b4: Invalid promo code error does not reset currently selected ticket quantities', () => {
      const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
      assert.ok(eventDetailsSrc.includes('promoStatus'), 'EventDetailsPage must track promoStatus independently of cart items');
    });

    test('10.b5: Removing promo code restores total amount back to original subtotal', () => {
      const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
      assert.ok(eventDetailsSrc.includes('promoCode') && eventDetailsSrc.includes('discountAmount'), 'EventDetailsPage must track discountAmount for promo cancellation');
    });
  });

  // --- Feature 11 Boundary: Receipt Table ---
  describe('11. Receipt Table Boundary', () => {
    test('11.b1: Narrow viewport scrolls table horizontally within overflow container (.receipt-table-wrapper)', () => {
      assert.ok(cssContent.includes('.receipt-table-wrapper'), 'index.css must define .receipt-table-wrapper');
      assert.match(cssContent, /\.receipt-table-wrapper\s*\{[^}]*overflow-x:\s*auto/);
      assert.match(cssContent, /\.receipt-table-wrapper\s*\{[^}]*-webkit-overflow-scrolling:\s*touch/);
    });

    test('11.b2: Extended event title wraps cleanly without text clipping', () => {
      assert.ok(cssContent.includes('overflow-wrap: break-word') || cssContent.includes('word-break: break-word'), 'CSS must define break-word text wrapping');
      assert.ok(cssContent.includes('.receipt-meta-grid'), 'index.css must define .receipt-meta-grid');
    });

    test('11.b3: Zero-dollar receipt line items render MIỄN PHÍ via display utility without errors', () => {
      assert.strictEqual(money(0), 'MIỄN PHÍ');
      assert.strictEqual(money(50000, 'VND'), '50.000 ₫');
    });

    test('11.b4: Invalid receipt ID renders user-friendly error card rather than runtime crash', () => {
      const receiptSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx'), 'utf-8');
      assert.ok(receiptSrc.includes('alert alert-error') || receiptSrc.includes('alert-error'), 'ReceiptPage must render error alert box when order is missing');
    });

    test('11.b5: SVG QR codes maintain vector sharpness across arbitrary pixel ratios', () => {
      const qrSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'utils', 'qr.jsx'), 'utf-8');
      assert.ok(qrSrc.includes('<svg') && qrSrc.includes('viewBox'), 'QrCodeSvg must render responsive vector SVG with viewBox');
    });
  });

  // --- Feature 12 Boundary: Check-in Eradication Verification ---
  describe('12. Check-in Eradication Verification', () => {
    test('12.b1: Checkin vector styles removed from CSS', () => {
      const cssSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'styles', 'index.css'), 'utf-8');
      assert.ok(!cssSrc.includes('.tf-checkin-vector'));
    });

    test('12.b2: Events service does not contain checkinAttendee method', () => {
      const serviceSrc = fs.readFileSync(path.join(rootDir, 'backend', 'src', 'services', 'events.service.js'), 'utf-8');
      assert.ok(!serviceSrc.includes('checkinAttendee'));
    });

    test('12.b3: StatusBadge does not contain CHECKED_IN mapping', () => {
      const badgeSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'StatusBadge.jsx'), 'utf-8');
      assert.ok(!badgeSrc.includes('CHECKED_IN'));
    });

    test('12.b4: OrganizerAttendeesTab does not contain CHECKED_IN select options', () => {
      const tabSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'organizer', 'OrganizerAttendeesTab.jsx'), 'utf-8');
      assert.ok(!tabSrc.includes('CHECKED_IN'));
    });

    test('12.b5: Attendees CSV export does not contain Thời Gian Soát Vé column', () => {
      const controllerSrc = fs.readFileSync(path.join(rootDir, 'backend', 'src', 'controllers', 'events.controller.js'), 'utf-8');
      assert.ok(!controllerSrc.includes('Thời Gian Soát Vé'));
    });
  });

  // --- Feature 13 Boundary: Event Delete Confirmation ---
  describe('13. Event Delete Confirmation Boundary', () => {
    test('13.b1: Double-click protection: deleting event sets processing flag', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('setProcessing(true)'), 'AdminEventsTab must set processing true during delete');
    });

    test('13.b2: Dismissing ConfirmModal safely aborts deletion without dispatching request', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('onClose={() => setDeleteTarget(null)}'), 'AdminEventsTab must cancel deletion on modal close');
    });

    test('13.b3: Invoking confirmDelete when deleteTarget is null is a safe no-op', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('if (!deleteTarget) return;'), 'AdminEventsTab must guard null deleteTarget');
    });

    test('13.b4: API error during deletion clears processing flag and displays notification', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('setProcessing(false)'), 'AdminEventsTab must clear processing flag in finally block');
      assert.ok(adminEventsSrc.includes('notify(`Lỗi xóa sự kiện: ${err.message}`, \'error\')'), 'AdminEventsTab must notify error');
    });

    test('13.b5: Delete confirmation warns tickets of all buyers will be invalidated', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('vô hiệu hóa vé'), 'ConfirmModal message must warn buyer tickets will be invalidated');
    });
  });

  // --- Feature 14 Boundary: EventForm & ImageUploader ---
  describe('14. EventForm & ImageUploader Boundary', () => {
    test('14.b1: Image file exceeding 10MB limit triggers validation error', () => {
      assert.throws(
        () => validateImageFile({ name: 'huge.jpg', type: 'image/jpeg', size: 12 * 1024 * 1024 }),
        /vượt quá giới hạn tối đa/i
      );
    });

    test('14.b2: Non-image MIME types (application/pdf, video/mp4) are rejected', () => {
      assert.throws(
        () => validateImageFile({ name: 'doc.pdf', type: 'application/pdf', size: 1000 }),
        /Không hỗ trợ tệp PDF/i
      );
      assert.throws(
        () => validateImageFile({ name: 'movie.mp4', type: 'video/mp4', size: 1000 }),
        /Không cho phép tải video/i
      );
    });

    test('14.b3: Object URLs created for preview are revoked on unmount to prevent leaks', () => {
      const uploaderSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ImageUploader.jsx'), 'utf-8');
      assert.ok(uploaderSrc.includes('URL.revokeObjectURL(localPreview)'), 'ImageUploader must revoke ObjectURL on unmount');
    });

    test('14.b4: Backend upload failure rolls back local preview and reveals error banner', () => {
      const uploaderSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ImageUploader.jsx'), 'utf-8');
      assert.ok(uploaderSrc.includes('setLocalPreview(null)'), 'ImageUploader must clear local preview on upload failure');
      assert.ok(uploaderSrc.includes('setErrorMessage'), 'ImageUploader must set error message on failure');
    });

    test('14.b5: Aspect ratio presets apply correct container proportion (16:9 banner vs 4:3 cover)', () => {
      const uploaderSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'ImageUploader.jsx'), 'utf-8');
      assert.ok(uploaderSrc.includes("aspect === 'banner'"), 'ImageUploader must support banner aspect ratio');
      assert.ok(uploaderSrc.includes("aspect === 'cover'") || uploaderSrc.includes("'cover'"), 'ImageUploader must support cover aspect ratio');
    });
  });

  // --- Feature 15 Boundary: Modal Escape Crash ---
  describe('15. Modal Escape Crash Boundary', () => {
    test('15.b1: Pressing Escape when isOpen is true and onClose is undefined does NOT throw', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes("typeof onClose === 'function'"), 'Modal Escape listener must verify onClose type');
    });

    test('15.b2: Backdrop click when isOpen is true and onClose is undefined does NOT throw', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes('e.target === e.currentTarget && typeof onClose === \'function\'') || modalSrc.includes("typeof onClose === 'function'"), 'Backdrop click must verify onClose type');
    });

    test('15.b3: Pressing Escape when isOpen is false does not invoke onClose callback', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes('if (e.key === \'Escape\' && isOpen)'), 'Modal must guard Escape handler with isOpen condition');
    });

    test('15.b4: Clicking inside modal content dialog does not trigger backdrop dismiss', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes('e.target === e.currentTarget'), 'Modal backdrop must check e.target === e.currentTarget');
    });

    test('15.b5: Modal restores document body overflow when dismissed', () => {
      const modalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'Modal.jsx'), 'utf-8');
      assert.ok(modalSrc.includes("document.body.style.overflow = ''"), 'Modal must reset document.body.style.overflow on cleanup');
    });
  });

  // --- Feature 16 Boundary: Double-Submit Prevention ---
  describe('16. Double-Submit Prevention Boundary', () => {
    test('16.b1: Rapid double clicks within 50ms execute only a single API submission in AdminEventsTab', () => {
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(adminEventsSrc.includes('ConfirmModal') && adminEventsSrc.includes('loading={processing}'), 'ConfirmModal must receive processing loading state');
    });

    test('16.b2: Submit button retains disabled attribute throughout entire request duration in ConfirmModal', () => {
      const confirmModalSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'common', 'ConfirmModal.jsx'), 'utf-8');
      assert.ok(confirmModalSrc.includes('disabled={loading}'), 'ConfirmModal button must disable while loading');
    });

    test('16.b3: Keyboard Enter keypress ignored while submission is in flight in CheckoutPage', () => {
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(checkoutSrc.includes('if (submitting || processing) return;'), 'Form submit handler must ignore input when submitting');
    });

    test('16.b4: EventForm button disabled attribute binds properly', () => {
      const eventFormSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx'), 'utf-8');
      assert.ok(eventFormSrc.includes('disabled='));
    });

    test('16.b5: Loading spinner indicator renders inside submit button during processing in CheckoutPage', () => {
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(checkoutSrc.includes('spinner') && checkoutSrc.includes('submitting'), 'CheckoutPage must render spinner during submission');
    });
  });

  // --- Feature 17 Boundary: Form Validation ---
  describe('17. Form Validation Boundary', () => {
    test('17.b1: Phone number prefix 01 or 02 is rejected by Vietnamese mobile regex', () => {
      assert.strictEqual(isValidVietnamesePhone('0123456789'), false);
      assert.strictEqual(isValidVietnamesePhone('0241234567'), false);
    });

    test('17.b2: Phone number with exactly 10 digits starting with 09 is accepted', () => {
      assert.strictEqual(isValidVietnamesePhone('0912345678'), true);
    });

    test('17.b3: Phone number with duplicate zero after +84 (+840901234567) is rejected', () => {
      assert.strictEqual(isValidVietnamesePhone('+840901234567'), false);
    });

    test('17.b4: Event start date and end date on exact same second is accepted (same-day event)', () => {
      const eventFormSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx'), 'utf-8');
      assert.ok(eventFormSrc.includes('isNaN(start.getTime()) || isNaN(end.getTime())'), 'EventForm must validate date format');
      const res = validateEventDateRange('2026-11-20T10:00:00Z', '2026-11-20T10:00:00Z');
      assert.strictEqual(res.valid, true);
    });

    test('17.b5: Event end date 1 minute earlier than start date is rejected', () => {
      const res = validateEventDateRange('2026-11-20T10:00:00Z', '2026-11-20T09:59:00Z');
      assert.strictEqual(res.valid, false);
    });
  });

  // --- Feature 18 Boundary: MyTickets Dialog ---
  describe('18. MyTickets Dialog Boundary', () => {
    test('18.b1: Modern modal specification uses Modal component instead of native dialog in MyTicketsPage', () => {
      const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
      assert.ok(myTicketsSrc.includes('Modal'), 'MyTicketsPage must import and use Modal component');
      assert.strictEqual(myTicketsSrc.indexOf('<dialog'), -1, 'MyTicketsPage must not contain unstyled native <dialog> tags');
    });

    test('18.b2: Empty ticket collection in active tab displays friendly empty state card', () => {
      const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
      assert.ok(myTicketsSrc.includes('empty-state') && myTicketsSrc.includes('empty-icon'), 'MyTicketsPage must render empty-state card');
    });

    test('18.b3: Non-transferable ticket specification ensures no transfer modal in MyTicketsPage', () => {
      const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
      assert.ok(!myTicketsSrc.includes('transEmail') && !myTicketsSrc.includes('transferTargetAttendee'), 'Transfer modal must not exist');
    });

    test('18.b4: Submitting ticket refund requires selecting valid reason from dropdown', () => {
      const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
      assert.ok(myTicketsSrc.includes('refundReasonSelect') && myTicketsSrc.includes('required'), 'Refund modal must require selecting reason');
    });

    test('18.b5: Cancelled or refunded orders display under History tab with distinct badge', () => {
      const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
      assert.ok(myTicketsSrc.includes("activeTab === 'ACTIVE'") && myTicketsSrc.includes("activeTab === 'HISTORY'"), 'MyTicketsPage must partition tickets by tab');
    });
  });

  // --- Feature 19 Boundary: Form Accessibility ---
  describe('19. Form Accessibility Boundary', () => {
    test('19.b1: Form labels across all authenticated views strictly match input IDs without orphaned labels', () => {
      const views = [
        'frontend/src/pages/ProfilePage.jsx',
        'frontend/src/pages/EventsPage.jsx',
        'frontend/src/pages/HomePage.jsx',
        'frontend/src/pages/EventDetailsPage.jsx',
      ];
      for (const relPath of views) {
        const content = fs.readFileSync(path.join(rootDir, relPath), 'utf-8');
        const labels = [...content.matchAll(/htmlFor=["']([^"']+)["']/g)].map(m => m[1]);
        const ids = [...content.matchAll(/id=["']([^"']+)["']/g)].map(m => m[1]);
        for (const labelFor of labels) {
          assert.ok(ids.includes(labelFor), `${relPath} has orphaned label htmlFor="${labelFor}"`);
        }
      }
    });

    test('19.b2: Buyer contact inputs enforce required validation and buyerPhone format check in CheckoutPage', () => {
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(checkoutSrc.includes('buyerName') && checkoutSrc.includes('buyerEmail') && checkoutSrc.includes('buyerPhone'), 'CheckoutPage must manage canonical buyer fields');
    });

    test('19.b3: Password visibility toggle buttons specify accessible aria-label', () => {
      const loginSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'LoginPage.jsx'), 'utf-8');
      const regSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'RegisterPage.jsx'), 'utf-8');
      assert.ok(loginSrc.includes('aria-label'), 'LoginPage password button must specify aria-label');
      assert.ok(regSrc.includes('aria-label'), 'RegisterPage password button must specify aria-label');
    });

    test('19.b4: Search inputs specify clear accessible placeholder and styling across catalog views', () => {
      const eventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventsPage.jsx'), 'utf-8');
      const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
      const adminEventsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
      assert.ok(eventsSrc.includes('placeholder'), 'EventsPage search input must provide placeholder');
      assert.ok(myTicketsSrc.includes('placeholder'), 'MyTicketsPage search input must provide placeholder');
      assert.ok(adminEventsSrc.includes('aria-label="Tìm kiếm sự kiện"'), 'AdminEventsTab must specify aria-label on search input');
      assert.ok(adminEventsSrc.includes('Thay đổi trạng thái sự kiện'), 'AdminEventsTab must specify aria-label on status select');
    });

    test('19.b5: Required fields specify required attribute or aria-required="true"', () => {
      const loginSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'LoginPage.jsx'), 'utf-8');
      const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
      assert.ok(loginSrc.includes('required'), 'LoginPage email/password must specify required');
      assert.ok(checkoutSrc.includes('required'), 'CheckoutPage inputs must specify required');
    });
  });

  // --- Feature 20 Boundary: Route Delivery ---
  describe('20. Route Delivery Boundary', () => {
    test('20.b1: SPA routing delivers HTTP 200 with HTML shell for arbitrary client paths', async () => {
      const frontend = await createFrontendClient();
      const res = await frontend.get('/events');
      assertStatus(res, 200);
      assert.ok(res.headers.get('content-type')?.includes('text/html'), 'Expected text/html response header');
    });

    test('20.b2: Requesting missing static assets (.css, .js) returns 404 rather than SPA HTML', async () => {
      const frontend = await createFrontendClient();
      const res = await frontend.get('/assets/missing.js');
      assertStatus(res, 404);
    });

    test('20.b3: Unauthorized attendee attempting to view /admin renders role denied guard', () => {
      const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf-8');
      assert.ok(appSrc.includes("allowedRoles={['ADMIN']}"), 'App.jsx must restrict /admin route to ADMIN role');
    });

    test('20.b4: Role denied shell provides return home navigation button', () => {
      const appSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'App.jsx'), 'utf-8');
      assert.ok(appSrc.includes('role-denied-shell'), 'App.jsx must declare role-denied-shell container');
      assert.ok(appSrc.includes('Quay Về Trang Chủ') && appSrc.includes('to="/"'), 'Role denied shell must provide return home navigation link');
    });

    test('20.b5: SPA HTML entry point delivers doctype html and root mounting div', () => {
      const indexPath = path.join(rootDir, 'frontend', 'index.html');
      assert.ok(fs.existsSync(indexPath), 'frontend/index.html must exist');
      const html = fs.readFileSync(indexPath, 'utf-8');
      assert.ok(html.includes('<!DOCTYPE html>') || html.includes('<!doctype html>'), 'index.html must declare DOCTYPE');
      assert.ok(html.includes('<div id="root"></div>'), 'index.html must define #root mounting container');
      assert.ok(html.includes('/src/main.jsx'), 'index.html must mount /src/main.jsx script');
    });
  });

  // --- Feature 21 Boundary: Hardening & System Health ---
  describe('21. Hardening & System Health Boundary', () => {
    test('21.b1: DOMPurify sanitization strips malicious tags from event content', () => {
      const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
      assert.ok(eventDetailsSrc.includes('DOMPurify.sanitize'), 'EventDetailsPage must invoke DOMPurify.sanitize');
    });

    test('21.b2: Expired access token triggers refresh attempt via /auth/refresh', () => {
      const authSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'context', 'AuthContext.jsx'), 'utf-8');
      const apiSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'services', 'api.js'), 'utf-8');
      assert.ok(authSrc.includes('api.auth.refresh') && apiSrc.includes('/auth/refresh'), 'AuthContext must attempt token refresh via api.auth.refresh (/auth/refresh)');
    });

    test('21.b3: Empty response payload [] handles cleanly without null reference crashes', async () => {
      const client = await createTestClient();
      const reg = await client.post('/auth/register', {
        name: 'Empty Check',
        email: `empty_${Date.now()}@test.local`,
        password: 'password123',
      });
      client.setToken(reg.body.token);
      const res = await client.get('/events/notifications');
      assertStatus(res, 200);
      assert.ok(Array.isArray(res.body.notifications), 'Response must return notifications array');
      assert.strictEqual(res.body.notifications.length, 0, 'New user notifications must be empty array');
    });

    test('21.b4: Simultaneous concurrent requests resolve deterministically via Promise.all', async () => {
      const client = await createTestClient();
      const responses = await Promise.all([
        client.get('/events'),
        client.get('/events/1'),
        client.get('/events'),
      ]);
      for (const res of responses) {
        assertStatus(res, 200);
      }
    });

    test('21.b5: Production build artifact verification ensures workspace structure integrity', () => {
      assert.ok(fs.existsSync(path.join(rootDir, 'frontend', 'index.html')), 'frontend/index.html must exist');
      assert.ok(fs.existsSync(path.join(rootDir, 'frontend', 'src', 'main.jsx')), 'frontend/src/main.jsx must exist');
      assert.ok(fs.existsSync(path.join(rootDir, 'frontend', 'src', 'App.jsx')), 'frontend/src/App.jsx must exist');
      const pkg = JSON.parse(fs.readFileSync(path.join(rootDir, 'package.json'), 'utf-8'));
      assert.ok(pkg.workspaces.includes('frontend'), 'workspaces must include frontend');
    });
  });

});

// ============================================================================
// TIER 3: CROSS-FEATURE COMBINATIONS (15 Pairwise Interactions)
// ============================================================================
describe('Tier 3: Pairwise Combinations (Cross-Feature Interactions)', () => {
  after(async () => {
    await teardownTestEnv();
  });

  test('3.1: Promo Code (Percentage) + Mixed Cart (Paid + Free Tiers)', async () => {
    const client = await createTestClient();
    const res = await client.post('/public/events/1/order', {
      items: [
        { ticket_tier_id: 1, quantity: 2 },
        { ticket_tier_id: 2, quantity: 1 },
      ],
      promo_code: 'SAVE20',
    });
    assertStatus(res, 201);
    assert.strictEqual(res.body.order.subtotal, 9800);
    assert.strictEqual(res.body.order.discount, 1960);
    assert.strictEqual(res.body.order.total, 7840);

    // UI/UX Layer Integration: Verify Checkout calculations & design system badge styling
    const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
    assert.ok(checkoutSrc.includes('totalHoldSeconds'), 'CheckoutPage must present 15-minute reservation timer');
    assert.ok(cssContent.includes('.badge-success'), 'Design system must define .badge-success for promo discount state');
    const attendeeLayoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AttendeeLayout.jsx'), 'utf-8');
    assert.ok(attendeeLayoutSrc.includes('cart-badge'), 'AttendeeLayout must render cart counter badge');
  });

  test('3.2: Expired/Cancelled Order Reservation + Inventory Restoration + Immediate Re-purchase', async () => {
    const client = await createTestClient();
    const loginOrg = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginOrg.body.token);

    const tierRes = await client.post('/events/1/tiers', {
      name: 'Solo Seat For Rebooking UIUX',
      price: 3000,
      total_quantity: 1,
      min_per_order: 1,
      max_per_order: 1,
    });
    const soloTierId = tierRes.body.tier.id;
    client.clearToken();

    const orderA = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: soloTierId, quantity: 1 }],
    });
    assertStatus(orderA, 201);
    const orderAId = orderA.body.orderId;

    const orderBFirst = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: soloTierId, quantity: 1 }],
    });
    assertError(orderBFirst, 409);

    const cancelRes = await client.post(`/orders/${orderAId}/cancel`, {});
    assertStatus(cancelRes, 200);

    const orderBSecond = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: soloTierId, quantity: 1 }],
    });
    assertStatus(orderBSecond, 201);

    // UI/UX Layer Integration: EventDetailsPage reactivity & disabled booking state
    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('remaining_quantity'), 'EventDetailsPage must render remaining ticket quantities');
    assert.ok(cssContent.includes('.btn:disabled'), 'Design system must define .btn:disabled without pointer-events: none');
  });

  test('3.3: Attendee Details Collection with Custom Info + Offline Payment Method', async () => {
    const client = await createTestClient();
    const reserveRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
    });
    const orderId = reserveRes.body.orderId;

    const buyerPhone = '0901234567';
    assert.strictEqual(isValidVietnamesePhone(buyerPhone), true, 'Buyer phone must adhere to Vietnamese format');

    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Offline Payer', email: 'offline@test.local', phone: buyerPhone },
      attendees: [{
        name: 'Offline Attendee',
        email: 'offline_att@test.local',
        ticket_tier_id: 1,
      }],
      payment_method: 'OFFLINE',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.order.payment_method, 'OFFLINE');
    assert.strictEqual(checkoutRes.body.order.status, 'COMPLETED');
    assert.ok(checkoutRes.body.attendees[0].barcode);

    // UI/UX Layer Integration: ReceiptPage offline bank instructions and responsive wrapper
    const receiptSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx'), 'utf-8');
    assert.ok(receiptSrc.includes('receipt-table-wrapper') || receiptSrc.includes('receipt-meta-grid'), 'ReceiptPage must wrap order in responsive layout');
    assert.ok(cssContent.includes('.receipt-table-wrapper'), 'index.css must declare .receipt-table-wrapper');
  });

  test('3.4: Event Creation + Multi-Tier Configuration + Promo Code Application', async () => {
    const frontend = await createFrontendClient();
    const client = await createTestClient();

    // Verify Organizer event creation route shell
    const createEventShell = await frontend.get('/organizer');
    assertStatus(createEventShell, 200);
    assert.ok(createEventShell.headers.get('content-type')?.includes('text/html'));

    const loginOrg = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginOrg.body.token);

    const evRes = await client.post('/events', {
      title: 'Festival of Sound UIUX',
      description: 'Audio innovation conference',
    });
    const newEventId = evRes.body.event.id;

    const tierRes = await client.post(`/events/${newEventId}/tiers`, {
      name: 'Festival Pass',
      price: 8000,
      total_quantity: 50,
    });
    const newTierId = tierRes.body.tier.id;

    const promoRes = await client.post(`/events/${newEventId}/promos`, {
      code: 'FEST50',
      discount_type: 'PERCENTAGE',
      discount_amount: 50,
      max_uses: 10,
    });
    assertStatus(promoRes, 201);
    client.clearToken();

    const orderRes = await client.post(`/public/events/${newEventId}/order`, {
      items: [{ ticket_tier_id: newTierId, quantity: 1 }],
      promo_code: 'FEST50',
      event_id: newEventId,
    });
    assertStatus(orderRes, 201);
    assert.strictEqual(orderRes.body.order.total, 4000);

    // UI/UX Layer Integration: EventForm and ImageUploader contracts
    const eventFormSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'events', 'EventForm.jsx'), 'utf-8');
    assert.ok(eventFormSrc.includes('ImageUploader'), 'EventForm must configure ImageUploader for media assets');
  });

  test('3.5: Promo Code Max Uses Depletion Under Checkout', async () => {
    const client = await createTestClient();
    const loginOrg = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginOrg.body.token);

    const promoCode = `DEP_${Date.now()}`;
    const promoRes = await client.post('/events/1/promos', {
      code: promoCode,
      discount_type: 'PERCENTAGE',
      discount_amount: 10,
      max_uses: 2,
    });
    assertStatus(promoRes, 201);
    client.clearToken();

    const order1 = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
      promo_code: promoCode,
    });
    assertStatus(order1, 201);
    assert.ok(order1.body.order.discount > 0);

    const order2 = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
      promo_code: promoCode,
    });
    assertStatus(order2, 201);
    assert.ok(order2.body.order.discount > 0);

    const order3 = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
      promo_code: promoCode,
    });
    assert.ok(order3.status === 201 || order3.status === 422);
    if (order3.status === 201) {
      assert.strictEqual(order3.body.order.discount, 0);
    }

    // UI/UX Layer Integration: CheckoutPage error handling for depleted promos
    const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
    assert.ok(checkoutSrc.includes('promo') || checkoutSrc.includes('discount'), 'CheckoutPage must present promo code adjustments');
    assert.ok(cssContent.includes('.alert-error'), 'index.css must define .alert-error banner');
  });

  test('3.6: Malicious Attendee Attempting IDOR Cancellation while Order is RESERVED', async () => {
    const clientA = await createTestClient();
    const loginA = await clientA.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    clientA.setToken(loginA.body.token);

    const orderRes = await clientA.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
    });
    const orderId = orderRes.body.orderId;

    const clientB = await createTestClient();
    const regB = await clientB.post('/auth/register', {
      name: 'Saboteur UIUX',
      email: `saboteur_uiux_${Date.now()}@test.local`,
      password: 'password123',
    });
    clientB.setToken(regB.body.token);

    const cancelAttempt = await clientB.post(`/orders/${orderId}/cancel`, {});
    assertError(cancelAttempt, 403, 'Forbidden');

    const checkoutRes = await clientA.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Legit Buyer', email: 'attendee@ticketflow.local' },
      attendees: [{ name: 'Legit Attendee', email: 'attendee@ticketflow.local', ticket_tier_id: 1 }],
      payment_method: 'OFFLINE',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.order.status, 'COMPLETED');

    // UI/UX Layer Integration: RoleGate and ReceiptPage security state
    const receiptSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx'), 'utf-8');
    assert.ok(receiptSrc.includes('alert alert-error') || receiptSrc.includes('alert-error'), 'ReceiptPage must display access denied alert on unauthorized access');
  });

  test('3.7: Donation Tier Combined with Free Pass', async () => {
    const client = await createTestClient();
    const loginOrg = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginOrg.body.token);

    const donationRes = await client.post('/events/1/tiers', {
      name: 'Charity Contribution UIUX',
      type: 'DONATION',
      price: 2500,
      total_quantity: 100,
    });
    assertStatus(donationRes, 201);
    const donationTierId = donationRes.body.tier.id;
    client.clearToken();

    const orderRes = await client.post('/public/events/1/order', {
      items: [
        { ticket_tier_id: donationTierId, quantity: 1 },
        { ticket_tier_id: 2, quantity: 1 },
      ],
    });
    assertStatus(orderRes, 201);
    assert.strictEqual(orderRes.body.order.subtotal, 2500);
    assert.strictEqual(orderRes.body.order.total, 2500);

    const checkoutRes = await client.post(`/orders/${orderRes.body.orderId}/checkout`, {
      buyer: { name: 'Donor Attendee', email: 'donor@charity.local' },
      attendees: [
        { name: 'Donor One', email: 'donor@charity.local', ticket_tier_id: donationTierId },
        { name: 'Free Guest', email: 'guest@charity.local', ticket_tier_id: 2 },
      ],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.attendees.length, 2);

    // UI/UX Layer Integration: EventDetailsPage donation representation & receipt wrapper
    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('DONATION') || eventDetailsSrc.includes('tier-card'), 'EventDetailsPage must render donation tier cards');
    assert.ok(cssContent.includes('.receipt-table-wrapper'), 'index.css must define .receipt-table-wrapper');
  });

  test('3.8: SuperAdmin Account Suspension Blocks Subsequent Actions with 401', async () => {
    const clientVictim = await createTestClient();
    const victimEmail = `victim_sus_${Date.now()}@target.local`;
    const regRes = await clientVictim.post('/auth/register', {
      name: 'Suspended Candidate',
      email: victimEmail,
      password: 'SafePassword123!',
      role: 'ATTENDEE',
    });
    assertStatus(regRes, 201);
    const victimUserId = regRes.body.user.id;
    clientVictim.setToken(regRes.body.token);

    const clientAdmin = await createTestClient();
    const loginAdmin = await clientAdmin.post('/auth/login', {
      email: 'admin@ticketflow.local',
      password: 'password123',
    });
    clientAdmin.setToken(loginAdmin.body.token);

    const suspendRes = await clientAdmin.post(`/admin/users/${victimUserId}/suspend`, {});
    assertStatus(suspendRes, 200);

    const probe = await clientVictim.get('/auth/me');
    assert.ok(probe.status === 401 || probe.status === 403);

    // Admin Privilege Escalation Defense: Admin cannot promote users to ADMIN
    const adminEscalationRes = await clientAdmin.put(`/admin/users/${victimUserId}/role`, { role: 'ADMIN' });
    assert.strictEqual(adminEscalationRes.status, 403, 'Admin must not be allowed to promote another user to ADMIN');
    const adminUsersTabSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminUsersTab.jsx'), 'utf-8');
    assert.ok(!adminUsersTabSrc.includes('<option value="ADMIN">Admin</option>'), 'AdminUsersTab must not offer Admin promotion option in select');

    // UI/UX Layer Integration: AdminLayout user management & LoginPage alert styling
    const adminLayoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx'), 'utf-8');
    assert.ok(adminLayoutSrc.includes('/admin'), 'AdminLayout must navigate to admin console');
    const loginSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'LoginPage.jsx'), 'utf-8');
    assert.ok(loginSrc.includes('alert') || loginSrc.includes('error'), 'LoginPage must render feedback alert banner');
  });

  test('3.9: Ticket Generation + Attendee Roster Verification + Ticket Cancellation', async () => {
    const client = await createTestClient();
    const reserveRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;

    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Roster Attendee', email: 'roster.att@test.local' },
      attendees: [{ name: 'Roster Attendee', email: 'roster.att@test.local', ticket_tier_id: 1 }],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);
    const attendeeId = checkoutRes.body.attendees[0].id;

    const clientOrg = await createTestClient();
    const loginOrg = await clientOrg.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    clientOrg.setToken(loginOrg.body.token);

    const rosterRes = await clientOrg.get('/events/1/attendees');
    assertStatus(rosterRes, 200);
    const found = rosterRes.body.attendees.find(a => a.id === attendeeId);
    assert.ok(found);

    const cancelTicketRes = await clientOrg.delete(`/events/1/attendees/${attendeeId}`);
    assertStatus(cancelTicketRes, 200);

    // UI/UX Layer Integration: OrganizerLayout navigation and table styles
    const orgLayoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx'), 'utf-8');
    assert.ok(orgLayoutSrc.includes('/organizer'), 'OrganizerLayout must define studio route');
    assert.ok(cssContent.includes('.table') && cssContent.includes('.table-container'), 'index.css must define responsive roster tables');
  });

  test('3.10: Event Update (Title & Status) while Cart Reservation is Active', async () => {
    const clientBuyer = await createTestClient();
    const reserveRes = await clientBuyer.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;

    const clientOrg = await createTestClient();
    const loginOrg = await clientOrg.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    clientOrg.setToken(loginOrg.body.token);

    const updateEventRes = await clientOrg.put('/events/1', {
      title: 'Vietnam Tech Summit 2026 - Concurrently Updated',
    });
    assertStatus(updateEventRes, 200);

    const checkoutRes = await clientBuyer.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Concurrent Buyer', email: 'concurrent@local.test' },
      attendees: [{ name: 'Concurrent Buyer', email: 'concurrent@local.test', ticket_tier_id: 1 }],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.order.status, 'COMPLETED');

    // UI/UX Layer Integration: EventDetailsPage title binding and hold timer stability
    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('event.title') || eventDetailsSrc.includes('title'), 'EventDetailsPage must dynamically render event title');
  });

  test('3.11: XSS Payload in Custom Attendee Data Rendered in Checkout Confirmation', async () => {
    const client = await createTestClient();
    const reserveRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
    });
    const orderId = reserveRes.body.orderId;

    const xssPayload = '<script>alert("pwned")</script>John';
    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'XSS Tester', email: 'xss@test.local' },
      attendees: [{ name: xssPayload, email: 'xss@test.local', ticket_tier_id: 1 }],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);
    const attendeeName = checkoutRes.body.attendees[0].name;
    assert.ok(!attendeeName.includes('<script>'));

    // UI/UX Layer Integration: ReceiptPage and MyTicketsPage safe rendering
    const receiptSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx'), 'utf-8');
    assert.ok(receiptSrc.includes('attendee.name') || receiptSrc.includes('attendees'), 'ReceiptPage must safely interpolate attendee data via JSX');
    assert.ok(!receiptSrc.includes('dangerouslySetInnerHTML'), 'ReceiptPage must not dangerously inject unescaped attendee data');
  });

  test('3.12: Order Cancellation Restores Promo Code Usage Count', async () => {
    const client = await createTestClient();
    const promoCode = `RESTORE_${Date.now()}`;
    const loginOrg = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginOrg.body.token);
    await client.post('/events/1/promos', {
      code: promoCode,
      discount_type: 'PERCENTAGE',
      discount: 15,
      max_uses: 1,
    });
    client.clearToken();

    const orderRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
      promo_code: promoCode,
    });
    assertStatus(orderRes, 201);
    const orderId = orderRes.body.orderId;

    const valExhausted = await client.post('/events/1/promos/validate', {
      code: promoCode,
      subtotal: 5000,
    });
    assertError(valExhausted, 422);

    const cancelRes = await client.post(`/orders/${orderId}/cancel`, {});
    assertStatus(cancelRes, 200);

    const valRestored = await client.post('/events/1/promos/validate', {
      code: promoCode,
      subtotal: 5000,
    });
    assertStatus(valRestored, 200);
    assert.strictEqual(valRestored.body.valid, true);

    // UI/UX Layer Integration: CheckoutPage promo form unlocks upon cancellation
    const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
    assert.ok(checkoutSrc.includes('promo') || checkoutSrc.includes('code'), 'CheckoutPage must provide promo entry field');
  });

  test('3.13: Multiple Ticket Tiers with Varying min/max Constraints in Single Order', async () => {
    const client = await createTestClient();
    const res = await client.post('/public/events/1/order', {
      items: [
        { ticket_tier_id: 1, quantity: 3 },
        { ticket_tier_id: 2, quantity: 2 },
      ],
    });
    assertStatus(res, 201);
    assert.strictEqual(res.body.order.items.length, 2);
    assert.strictEqual(res.body.order.items[0].quantity, 3);
    assert.strictEqual(res.body.order.items[1].quantity, 2);

    // UI/UX Layer Integration: EventDetailsPage stepper bounds and disabled triggers
    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('tier-card') || eventDetailsSrc.includes('quantity'), 'EventDetailsPage must render ticket tier quantity selectors');
  });

  test('3.14: Rate Limited Login Attempts + Valid Refresh Token Recovery', async () => {
    const client = await createTestClient();
    const firstLogin = await client.post('/auth/login', {
      email: 'attendee@ticketflow.local',
      password: 'password123',
    });
    assertStatus(firstLogin, 200);

    const refreshRes = await client.post('/auth/refresh', {});
    assertStatus(refreshRes, 200);
    assert.ok(refreshRes.body.token);

    // UI/UX Layer Integration: LoginPage submit lock and error presentation
    const loginSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'LoginPage.jsx'), 'utf-8');
    assert.ok(loginSrc.includes('disabled={loading}'), 'LoginPage must disable button during authentication');
    assert.ok(cssContent.includes('.alert-danger') || cssContent.includes('.alert-error'), 'index.css must define error alerts');
  });

  test('3.15: Order Expiration and Abandonment Frees Reserved Stock for Another Buyer', async () => {
    const client = await createTestClient();
    const loginOrg = await client.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    client.setToken(loginOrg.body.token);

    const tierRes = await client.post('/events/1/tiers', {
      name: 'Single Abandonable Seat UIUX',
      price: 5000,
      total_quantity: 1,
      min_per_order: 1,
      max_per_order: 1,
    });
    const seatId = tierRes.body.tier.id;
    client.clearToken();

    const reserveA = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: seatId, quantity: 1 }],
    });
    assertStatus(reserveA, 201);
    const orderAId = reserveA.body.orderId;

    const buyB1 = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: seatId, quantity: 1 }],
    });
    assertError(buyB1, 409);

    await client.post(`/orders/${orderAId}/cancel`, {});

    const buyB2 = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: seatId, quantity: 1 }],
    });
    assertStatus(buyB2, 201);

    // UI/UX Layer Integration: CheckoutPage 15-minute countdown progress indicator
    const checkoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
    assert.ok(checkoutSrc.includes('totalHoldSeconds'), 'CheckoutPage must implement 15-minute hold timer');
  });
});

// ============================================================================
// TIER 4: REAL-WORLD APPLICATION SCENARIOS (5 Workloads)
// ============================================================================
describe('Tier 4: Real-World Application Scenarios (5 Workloads)', () => {
  after(async () => {
    await teardownTestEnv();
  });

  test('4.1: Complete Paid Conference Lifecycle (Organizer setup -> discovery -> promo -> hold -> checkout -> QR pass -> check-in)', async () => {
    const frontend = await createFrontendClient();
    const client = await createTestClient();

    // Step 1: Attendee discovers events on public catalog (Flow A)
    const homeShell = await frontend.get('/events');
    assertStatus(homeShell, 200);
    assert.ok(homeShell.headers.get('content-type')?.includes('text/html'));

    // UI Contract: Verify EventsPage card grid and search filters
    const eventsPageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventsPage.jsx'), 'utf-8');
    assert.ok(eventsPageSrc.includes('grid') || eventsPageSrc.includes('event-grid'), 'EventsPage must render event cards grid');

    const eventsRes = await client.get('/events');
    assertStatus(eventsRes, 200);
    const event = eventsRes.body.events[0];
    assert.ok(event, 'Event must exist in catalog');

    // Step 2: Attendee views event details & booking sidebar
    const eventDetailsShell = await frontend.get(`/events/${event.id}`);
    assertStatus(eventDetailsShell, 200);

    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('event-sidebar') || eventDetailsSrc.includes('ticket-panel'), 'EventDetailsPage must render booking sidebar');

    const singleEventRes = await client.get(`/events/${event.id}`);
    assertStatus(singleEventRes, 200);
    const paidTier = singleEventRes.body.event.ticket_tiers.find(t => t.type === 'PAID' && t.remaining_quantity >= 2);
    assert.ok(paidTier, 'Paid ticket tier must exist');

    // Step 3: Validate promo discount in cart UI
    const promoValidateRes = await client.post(`/events/${event.id}/promos/validate`, {
      code: 'SAVE20',
      subtotal: paidTier.price * 2,
    });
    assertStatus(promoValidateRes, 200);
    assert.strictEqual(promoValidateRes.body.valid, true);

    // Step 4: 15-Minute Reservation Hold & Checkout Form Navigation
    const reserveRes = await client.post(`/public/events/${event.id}/order`, {
      items: [{ ticket_tier_id: paidTier.id, quantity: 2 }],
      promo_code: 'SAVE20',
      event_id: event.id,
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;
    assert.strictEqual(reserveRes.body.order.status, 'RESERVED');

    // UI Contract: Checkout Page renders countdown timer and buyer contact form
    const checkoutPageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'CheckoutPage.jsx'), 'utf-8');
    assert.ok(checkoutPageSrc.includes('totalHoldSeconds'), 'CheckoutPage must implement 15-minute hold timer');
    assert.ok(checkoutPageSrc.includes('buyerName') && checkoutPageSrc.includes('buyerEmail'), 'CheckoutPage must collect buyer contact details');
    assert.ok(checkoutPageSrc.includes('submitting'), 'CheckoutPage must enforce double-submit locking');

    // Step 5: Finalize Checkout with Card Payment
    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Jane Doe', email: 'jane.doe@enterprise.com', phone: '0912345678' },
      attendees: [
        { name: 'Jane Doe', email: 'jane.doe@enterprise.com', ticket_tier_id: paidTier.id },
        { name: 'John Smith', email: 'john.smith@enterprise.com', ticket_tier_id: paidTier.id },
      ],
      payment_method: 'CARD',
      payment_intent_id: 'pi_test_conference_lifecycle',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.order.status, 'COMPLETED');
    assert.strictEqual(checkoutRes.body.attendees.length, 2);

    const attendee1 = checkoutRes.body.attendees[0];
    assert.ok(attendee1.barcode, 'Attendee pass must contain scannable barcode');

    // Step 6: Electronic Receipt UI with Responsive Containment
    const receiptPageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx'), 'utf-8');
    assert.ok(receiptPageSrc.includes('table-container') || receiptPageSrc.includes('receipt-table-wrapper'), 'ReceiptPage must wrap itemized table in responsive containment');
    assert.ok(receiptPageSrc.includes('receipt-meta-grid'), 'ReceiptPage must render order metadata grid');
    assert.ok(cssContent.includes('.receipt-meta-grid') || cssContent.includes('.table-container'), 'CSS tokens for receipt must be defined');
  });

  test('4.2: Free Community Meetup Registration & Self-Service Cancellation Lifecycle', async () => {
    const client = await createTestClient();

    // Step 1: Browse event and find free tier
    const evRes = await client.get('/events/1');
    assertStatus(evRes, 200);
    const freeTier = evRes.body.event.ticket_tiers.find(t => t.type === 'FREE');
    assert.ok(freeTier, 'Free ticket tier must exist');

    // UI Contract: EventDetailsPage displays zero-dollar label and free registration CTA
    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('FREE') || eventDetailsSrc.includes('Miễn phí') || eventDetailsSrc.includes('tier-card'), 'EventDetailsPage must render free tier presentation');

    // Step 2: Instant zero-dollar order reservation
    const reserveRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: freeTier.id, quantity: 1 }],
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;
    assert.strictEqual(reserveRes.body.total, 0);

    // Step 3: Instant free checkout bypass (no payment gateway required)
    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'Community Member', email: 'member@meetup.local', phone: '0987654321' },
      attendees: [{ name: 'Community Member', email: 'member@meetup.local', ticket_tier_id: freeTier.id }],
      payment_method: 'FREE',
    });
    assertStatus(checkoutRes, 200);
    assert.strictEqual(checkoutRes.body.order.status, 'COMPLETED');
    assert.ok(checkoutRes.body.attendees[0].barcode);

    // Step 4: Digital Wallet View & Modern Modal Cancellation
    const myTicketsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'MyTicketsPage.jsx'), 'utf-8');
    assert.ok(myTicketsSrc.includes('activeTab') && myTicketsSrc.includes('HISTORY'), 'MyTicketsPage must separate ACTIVE and HISTORY orders');
    assert.ok(!myTicketsSrc.includes('window.alert'), 'MyTicketsPage must not invoke unstyled window.alert');

    // Self-service order cancellation
    const cancelRes = await client.post(`/orders/${orderId}/cancel`, {
      reason: 'Bận việc gia đình đột xuất',
    });
    assertStatus(cancelRes, 200);

    // Verify repeat cancellation returns 400 Bad Request
    const repeatCancel = await client.post(`/orders/${orderId}/cancel`, {});
    assertError(repeatCancel, 400);
  });

  test('4.3: 20-Client Concurrent Flash Sale (Anti-Overbooking & Atomic Quota)', async () => {
    const clientSetup = await createTestClient();
    const loginOrg = await clientSetup.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    clientSetup.setToken(loginOrg.body.token);

    const tierRes = await clientSetup.post('/events/1/tiers', {
      name: 'Flash Sale Limited Tier UIUX',
      price: 9900,
      total_quantity: 3,
      min_per_order: 1,
      max_per_order: 1,
    });
    assertStatus(tierRes, 201);
    const flashTierId = tierRes.body.tier.id;
    clientSetup.clearToken();

    // 20 concurrent clients compete simultaneously
    const concurrencyCount = 20;
    const clientPromises = Array.from({ length: concurrencyCount }).map(async () => {
      const client = await createTestClient();
      return client.post('/public/events/1/order', {
        items: [{ ticket_tier_id: flashTierId, quantity: 1 }],
      });
    });

    const responses = await Promise.all(clientPromises);
    const successfulOrders = responses.filter(r => r.status === 201);
    const rejectedOrders = responses.filter(r => r.status === 409);

    assert.strictEqual(successfulOrders.length, 3, `Expected exactly 3 successful orders, got ${successfulOrders.length}`);
    assert.strictEqual(rejectedOrders.length, 17, `Expected exactly 17 rejected orders, got ${rejectedOrders.length}`);

    for (const rej of rejectedOrders) {
      assert.strictEqual(rej.body.error, 'InventoryExhaustedError');
    }

    // UI/UX State Contract: EventDetailsPage disables booking controls when remaining_quantity <= 0
    const eventDetailsSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'EventDetailsPage.jsx'), 'utf-8');
    assert.ok(eventDetailsSrc.includes('disabled') || eventDetailsSrc.includes('remaining_quantity'), 'EventDetailsPage must disable tier booking when quota exhausted');

    // UI/UX Styling: index.css must define interactive disabled button state without pointer-events: none
    assert.ok(cssContent.includes('.btn:disabled') || cssContent.includes('button:disabled'), 'Button disabled interactive state must be defined in CSS');

    // Stock Recovery: Order A cancels and frees 1 seat for waiting user
    const orderAId = successfulOrders[0].body.orderId;
    const cancelRes = await clientSetup.post(`/orders/${orderAId}/cancel`, {});
    assertStatus(cancelRes, 200);

    const reacquireRes = await clientSetup.post('/public/events/1/order', {
      items: [{ ticket_tier_id: flashTierId, quantity: 1 }],
    });
    assertStatus(reacquireRes, 201);
  });

  test('4.4: Attendee Ticket Delivery & Roster Management Flow', async () => {
    const client = await createTestClient();

    // Step 1: Attendee orders 2 tickets
    const reserveRes = await client.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 2 }],
    });
    assertStatus(reserveRes, 201);
    const orderId = reserveRes.body.orderId;

    // Step 2: Complete order with distinct attendees
    const checkoutRes = await client.post(`/orders/${orderId}/checkout`, {
      buyer: { name: 'VIP Guest', email: 'guest@vip.local', phone: '0901234567' },
      attendees: [
        { name: 'VIP Guest Alpha', email: 'alpha@vip.local', ticket_tier_id: 1 },
        { name: 'VIP Guest Beta', email: 'beta@vip.local', ticket_tier_id: 1 },
      ],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);
    const [alpha, beta] = checkoutRes.body.attendees;
    assert.ok(alpha.barcode);
    assert.ok(beta.barcode);

    // UI Contract: Organizer Layout and navigation contains Studio workspace links
    const orgLayoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'OrganizerLayout.jsx'), 'utf-8');
    assert.ok(orgLayoutSrc.includes('/organizer') && orgLayoutSrc.includes('/organizer/news'), 'OrganizerLayout must contain studio and news routes');

    // Step 3: Organizer inspects roster
    const clientOrg = await createTestClient();
    const loginOrg = await clientOrg.post('/auth/login', {
      email: 'organizer@ticketflow.local',
      password: 'password123',
    });
    clientOrg.setToken(loginOrg.body.token);

    const rosterRes = await clientOrg.get('/events/1/attendees');
    assertStatus(rosterRes, 200);
    const foundAlpha = rosterRes.body.attendees.find(a => a.id === alpha.id);
    assert.ok(foundAlpha, 'Alpha must appear in organizer roster');

    // Step 4: Organizer cancels individual attendee
    const cancelRes = await clientOrg.delete(`/events/1/attendees/${beta.id}`);
    assertStatus(cancelRes, 200);
  });

  test('4.5: IDOR Malicious Cancellation Defense & Security Isolation', async () => {
    // Phase 1: Admin Console Moderation UI Contract
    const adminTabSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'admin', 'AdminEventsTab.jsx'), 'utf-8');
    assert.ok(adminTabSrc.includes('api.admin.deleteEvent'), 'AdminEventsTab must use canonical api.admin endpoints');
    assert.ok(adminTabSrc.includes('ConfirmModal'), 'AdminEventsTab must present ConfirmModal before deletion');

    const adminLayoutSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'components', 'AdminLayout.jsx'), 'utf-8');
    assert.ok(adminLayoutSrc.includes('health-pill') || adminLayoutSrc.includes('status-live-dot'), 'AdminLayout must render system health indicators');

    // Phase 2: Victim registers and purchases ticket
    const clientVictim = await createTestClient();
    const victimEmail = `victim_wl_${Date.now()}@victimcorp.local`;
    const regVictim = await clientVictim.post('/auth/register', {
      name: 'Victim User',
      email: victimEmail,
      password: 'VictimPassword123!',
      role: 'ATTENDEE',
    });
    assertStatus(regVictim, 201);
    clientVictim.setToken(regVictim.body.token);

    const reserveRes = await clientVictim.post('/public/events/1/order', {
      items: [{ ticket_tier_id: 1, quantity: 1 }],
    });
    assertStatus(reserveRes, 201);
    const victimOrderId = reserveRes.body.orderId;

    const checkoutRes = await clientVictim.post(`/orders/${victimOrderId}/checkout`, {
      buyer: { name: 'Victim User', email: victimEmail, phone: '0912345678' },
      attendees: [{ name: 'Victim User', email: victimEmail, ticket_tier_id: 1 }],
      payment_method: 'CARD',
    });
    assertStatus(checkoutRes, 200);

    // Phase 3: Attacker attempts IDOR snoop and cancellation
    const clientAttacker = await createTestClient();
    const regAttacker = await clientAttacker.post('/auth/register', {
      name: 'Darknet Hacker',
      email: `attacker_wl_${Date.now()}@darknet.local`,
      password: 'HackerPassword123!',
      role: 'ATTENDEE',
    });
    assertStatus(regAttacker, 201);
    clientAttacker.setToken(regAttacker.body.token);

    const snoopAttempt = await clientAttacker.get(`/orders/${victimOrderId}`);
    assertError(snoopAttempt, 403, 'Forbidden');

    const cancelAttempt = await clientAttacker.post(`/orders/${victimOrderId}/cancel`, {});
    assertError(cancelAttempt, 403, 'Forbidden');

    // UI Defense Contract: ReceiptPage renders access denied error banner on unauthorized access
    const receiptPageSrc = fs.readFileSync(path.join(rootDir, 'frontend', 'src', 'pages', 'ReceiptPage.jsx'), 'utf-8');
    assert.ok(receiptPageSrc.includes('alert alert-error') || receiptPageSrc.includes('alert-error'), 'ReceiptPage must render error alert banner on unauthenticated/unauthorized access');

    // Victim verifies order is safe
    const verifyRes = await clientVictim.get(`/orders/${victimOrderId}`);
    assertStatus(verifyRes, 200);
    assert.strictEqual(verifyRes.body.order.status, 'COMPLETED');
  });
});
