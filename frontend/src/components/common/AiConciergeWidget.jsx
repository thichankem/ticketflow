import React, { useState, useEffect, useRef, useMemo, useCallback } from 'react';
import { Link, useMatch, useNavigate } from 'react-router-dom';
import { api } from '../../services/api';
import { useBooking } from '../../context/BookingContext';
import { money, formatDate, eventCoverImage, SUPABASE_DEFAULT_EVENT_COVER } from '../../utils/display';
import { Icon } from '../ui/Icon';

const CHAT_STORAGE_KEY = 'tf_ai_concierge_v1';
const PANEL_RECT_STORAGE_KEY = 'tf_ai_panel_rect_v1';

const DEFAULT_WIDTH = 420;
const DEFAULT_HEIGHT = 600;
const MIN_WIDTH = 320;
const MIN_HEIGHT = 380;
const EDGE_MARGIN = 12;

const RESIZE_HANDLES = [
  { dir: 'n', label: 'Thay đổi chiều cao phía trên' },
  { dir: 's', label: 'Thay đổi chiều cao phía dưới' },
  { dir: 'e', label: 'Thay đổi chiều rộng bên phải' },
  { dir: 'w', label: 'Thay đổi chiều rộng bên trái' },
  { dir: 'nw', label: 'Kéo góc trên-trái để đổi kích thước' },
  { dir: 'ne', label: 'Kéo góc trên-phải để đổi kích thước' },
  { dir: 'sw', label: 'Kéo góc dưới-trái để đổi kích thước' },
  { dir: 'se', label: 'Kéo góc dưới-phải để đổi kích thước' },
];

const DEFAULT_PROMPTS = [
  'Sự kiện miễn phí sắp tới',
  'Nhạc sống ở Hà Nội dưới 1 triệu',
  'Thanh toán VietQR & vé QR',
];

const EVENT_DETAIL_PROMPTS = [
  'Địa điểm & hướng dẫn gửi xe',
  'Hạng vé & giá vé còn lại',
  'Chính sách hoàn vé ra sao?',
];

function getViewportSize() {
  if (typeof window === 'undefined') return { vw: 1280, vh: 800 };
  return { vw: window.innerWidth, vh: window.innerHeight };
}

function getDefaultRect() {
  const { vw, vh } = getViewportSize();
  const width = Math.min(DEFAULT_WIDTH, vw - EDGE_MARGIN * 2);
  const height = Math.min(DEFAULT_HEIGHT, vh - EDGE_MARGIN * 2);
  return {
    width,
    height,
    left: Math.max(EDGE_MARGIN, vw - width - 20),
    top: Math.max(EDGE_MARGIN, vh - height - 20),
  };
}

function clampRect(rect) {
  const { vw, vh } = getViewportSize();
  const minW = Math.min(MIN_WIDTH, vw - EDGE_MARGIN * 2);
  const minH = Math.min(MIN_HEIGHT, vh - EDGE_MARGIN * 2);
  const width = Math.max(minW, Math.min(rect.width, vw - EDGE_MARGIN * 2));
  const height = Math.max(minH, Math.min(rect.height, vh - EDGE_MARGIN * 2));
  const left = Math.max(EDGE_MARGIN, Math.min(rect.left, vw - width - EDGE_MARGIN));
  const top = Math.max(EDGE_MARGIN, Math.min(rect.top, vh - height - EDGE_MARGIN));
  return { width, height, left, top };
}

function readStoredRect() {
  try {
    const raw = sessionStorage.getItem(PANEL_RECT_STORAGE_KEY);
    if (!raw) return getDefaultRect();
    const parsed = JSON.parse(raw);
    if (
      typeof parsed?.width === 'number' &&
      typeof parsed?.height === 'number' &&
      typeof parsed?.left === 'number' &&
      typeof parsed?.top === 'number'
    ) {
      return clampRect(parsed);
    }
  } catch {}
  return getDefaultRect();
}

function readStoredSession() {
  try {
    const raw = sessionStorage.getItem(CHAT_STORAGE_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (Array.isArray(parsed?.messages) && parsed.messages.length > 0) {
      return parsed;
    }
    return null;
  } catch {
    return null;
  }
}

function renderInlineFormatting(text) {
  const segments = String(text || '').split(/(\*\*[^*]+\*\*|`[^`]+`)/g);
  return segments.map((part, idx) => {
    if (part.startsWith('**') && part.endsWith('**') && part.length > 4) {
      return (
        <strong key={idx} className="ai-msg-strong">
          {part.slice(2, -2)}
        </strong>
      );
    }
    if (part.startsWith('`') && part.endsWith('`') && part.length > 2) {
      return (
        <code key={idx} className="ai-msg-code">
          {part.slice(1, -1)}
        </code>
      );
    }
    return <React.Fragment key={idx}>{part}</React.Fragment>;
  });
}

function FormattedMessageBody({ text, isUser }) {
  const normalized = String(text || '').replace(/\r\n/g, '\n').trim();
  if (!normalized) return null;
  if (isUser) {
    return <div className="ai-msg-user-text">{normalized}</div>;
  }

  const lines = normalized.split('\n');
  const blocks = [];
  let paragraphLines = [];
  let listItems = [];
  let listOrdered = false;

  const flushParagraph = () => {
    if (paragraphLines.length > 0) {
      blocks.push({ type: 'p', text: paragraphLines.join(' ') });
      paragraphLines = [];
    }
  };

  const flushList = () => {
    if (listItems.length > 0) {
      blocks.push({ type: 'list', ordered: listOrdered, items: listItems });
      listItems = [];
    }
  };

  for (const rawLine of lines) {
    const line = rawLine.trim();
    if (!line) {
      flushParagraph();
      flushList();
      continue;
    }

    const bulletMatch = line.match(/^(?:[-•*]|\u2022)\s+(.+)$/);
    const orderedMatch = line.match(/^\d+[.)]\s+(.+)$/);

    if (bulletMatch || orderedMatch) {
      flushParagraph();
      const ordered = Boolean(orderedMatch);
      if (listItems.length > 0 && listOrdered !== ordered) {
        flushList();
      }
      listOrdered = ordered;
      listItems.push((bulletMatch || orderedMatch)[1]);
    } else {
      flushList();
      paragraphLines.push(line);
    }
  }
  flushParagraph();
  flushList();

  return (
    <div className="ai-msg-structured">
      {blocks.map((block, bIdx) => {
        if (block.type === 'list') {
          const Tag = block.ordered ? 'ol' : 'ul';
          return (
            <Tag key={bIdx} className={`ai-msg-list ${block.ordered ? 'is-ordered' : ''}`}>
              {block.items.map((item, iIdx) => (
                <li key={iIdx}>{renderInlineFormatting(item)}</li>
              ))}
            </Tag>
          );
        }
        return (
          <p key={bIdx} className="ai-msg-p">
            {renderInlineFormatting(block.text)}
          </p>
        );
      })}
    </div>
  );
}

export const AiConciergeWidget = () => {
  const eventMatch = useMatch('/events/:id');
  const currentEventId = eventMatch?.params?.id || null;
  const navigate = useNavigate();
  const { reserveDirectSelection } = useBooking();

  const initialSession = useMemo(() => readStoredSession(), []);
  const [isOpen, setIsOpen] = useState(false);
  const [input, setInput] = useState('');
  const [sending, setSending] = useState(false);
  const [showPrompts, setShowPrompts] = useState(true);
  const [reservingMsgId, setReservingMsgId] = useState(null);
  const [draftErrors, setDraftErrors] = useState({});
  const [interactionId, setInteractionId] = useState(() => initialSession?.interactionId || null);
  const [aiMode, setAiMode] = useState(() => initialSession?.aiMode || null);
  const [panelRect, setPanelRect] = useState(() => readStoredRect());
  const [isInteracting, setIsInteracting] = useState(false);
  const [messages, setMessages] = useState(() =>
    initialSession?.messages || [
      {
        id: 'welcome',
        role: 'bot',
        text: 'Xin chào! Mình là trợ lý AI **TicketFlow**.\n\n- Hỏi sự kiện theo **thành phố, thể loại hoặc ngân sách**\n- Tra cứu **hạng vé, địa điểm, gửi xe & chính sách hoàn vé**\n\nBạn muốn tìm sự kiện nào hôm nay?',
        events: [],
        prompts: null,
      },
    ]
  );

  const scrollEndRef = useRef(null);
  const textareaRef = useRef(null);
  const gestureRef = useRef(null);

  useEffect(() => {
    try {
      sessionStorage.setItem(
        CHAT_STORAGE_KEY,
        JSON.stringify({
          interactionId,
          aiMode,
          messages: messages.slice(-24),
        })
      );
    } catch {}
  }, [interactionId, aiMode, messages]);

  useEffect(() => {
    try {
      sessionStorage.setItem(PANEL_RECT_STORAGE_KEY, JSON.stringify(panelRect));
    } catch {}
  }, [panelRect]);

  useEffect(() => {
    const onResize = () => {
      setPanelRect((prev) => clampRect(prev));
    };
    window.addEventListener('resize', onResize);
    return () => window.removeEventListener('resize', onResize);
  }, []);

  useEffect(() => {
    if (isOpen) {
      setPanelRect((prev) => clampRect(prev));
      setTimeout(() => {
        scrollEndRef.current?.scrollIntoView({ behavior: 'smooth' });
        textareaRef.current?.focus();
      }, 60);
    }
  }, [isOpen, messages.length, sending]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e) => {
      if (e.key === 'Escape') setIsOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen]);

  // Auto-size composer textarea smoothly up to 3-4 lines
  useEffect(() => {
    const el = textareaRef.current;
    if (!el) return;
    el.style.height = 'auto';
    const nextH = Math.min(el.scrollHeight, 108);
    el.style.height = `${nextH}px`;
    el.style.overflowY = el.scrollHeight > 108 ? 'auto' : 'hidden';
  }, [input, isOpen]);

  useEffect(() => {
    if (!isInteracting) return;

    const handlePointerMove = (e) => {
      const g = gestureRef.current;
      if (!g) return;
      const dx = e.clientX - g.startX;
      const dy = e.clientY - g.startY;
      const { vw, vh } = getViewportSize();
      const minW = Math.min(MIN_WIDTH, vw - EDGE_MARGIN * 2);
      const minH = Math.min(MIN_HEIGHT, vh - EDGE_MARGIN * 2);

      if (g.type === 'drag') {
        const nextLeft = Math.max(EDGE_MARGIN, Math.min(g.startRect.left + dx, vw - g.startRect.width - EDGE_MARGIN));
        const nextTop = Math.max(EDGE_MARGIN, Math.min(g.startRect.top + dy, vh - g.startRect.height - EDGE_MARGIN));
        setPanelRect((prev) => ({ ...prev, left: nextLeft, top: nextTop }));
        return;
      }

      if (g.type === 'resize') {
        const dir = g.dir;
        let { left, top, width, height } = g.startRect;
        const right = left + width;
        const bottom = top + height;

        if (dir.includes('e')) {
          width = Math.max(minW, Math.min(g.startRect.width + dx, vw - EDGE_MARGIN - left));
        }
        if (dir.includes('s')) {
          height = Math.max(minH, Math.min(g.startRect.height + dy, vh - EDGE_MARGIN - top));
        }
        if (dir.includes('w')) {
          const nextLeft = Math.max(EDGE_MARGIN, Math.min(g.startRect.left + dx, right - minW));
          width = right - nextLeft;
          left = nextLeft;
        }
        if (dir.includes('n')) {
          const nextTop = Math.max(EDGE_MARGIN, Math.min(g.startRect.top + dy, bottom - minH));
          height = bottom - nextTop;
          top = nextTop;
        }

        setPanelRect({ left, top, width, height });
      }
    };

    const handlePointerUp = () => {
      gestureRef.current = null;
      setIsInteracting(false);
    };

    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    window.addEventListener('pointercancel', handlePointerUp);
    return () => {
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      window.removeEventListener('pointercancel', handlePointerUp);
    };
  }, [isInteracting]);

  const startDrag = useCallback(
    (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      if (e.target.closest('button, a, input, textarea')) return;
      e.preventDefault();
      gestureRef.current = {
        type: 'drag',
        startX: e.clientX,
        startY: e.clientY,
        startRect: { ...panelRect },
      };
      setIsInteracting(true);
    },
    [panelRect]
  );

  const startResize = useCallback(
    (dir, e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      e.preventDefault();
      e.stopPropagation();
      gestureRef.current = {
        type: 'resize',
        dir,
        startX: e.clientX,
        startY: e.clientY,
        startRect: { ...panelRect },
      };
      setIsInteracting(true);
    },
    [panelRect]
  );

  const isExpanded = panelRect.width >= 540 || panelRect.height >= 690;

  const toggleExpandSize = () => {
    const { vw, vh } = getViewportSize();
    if (isExpanded) {
      setPanelRect(getDefaultRect());
    } else {
      const targetW = Math.min(680, vw - 40);
      const targetH = Math.min(760, vh - 40);
      setPanelRect(
        clampRect({
          width: targetW,
          height: targetH,
          left: vw - targetW - 20,
          top: vh - targetH - 20,
        })
      );
    }
  };

  const activePrompts = useMemo(() => {
    const lastBot = [...messages].reverse().find((m) => m.role === 'bot');
    if (Array.isArray(lastBot?.prompts) && lastBot.prompts.length > 0) {
      return lastBot.prompts;
    }
    return currentEventId ? EVENT_DETAIL_PROMPTS : DEFAULT_PROMPTS;
  }, [messages, currentEventId]);

  const handleResetChat = () => {
    setInteractionId(null);
    setMessages([
      {
        id: `welcome-${Date.now()}`,
        role: 'bot',
        text: currentEventId
          ? 'Đã làm mới cuộc trò chuyện. Bạn muốn hỏi thêm gì về sự kiện này hoặc tìm sự kiện khác?'
          : 'Đã bắt đầu cuộc trò chuyện mới. Bạn cần tìm sự kiện nào hôm nay?',
        events: [],
        prompts: null,
      },
    ]);
  };

  const sendMessage = async (textToSend) => {
    const clean = String(textToSend || '').trim();
    if (!clean || sending) return;

    const userMsg = { id: `u-${Date.now()}`, role: 'user', text: clean };
    setMessages((prev) => [...prev, userMsg]);
    setInput('');
    setSending(true);

    try {
      const userProvince = localStorage.getItem('tf_user_province') || 'ALL';
      const res = await api.ai.chat({
        message: clean,
        previous_interaction_id: interactionId,
        current_event_id: currentEventId ? Number(currentEventId) : null,
        user_province: userProvince,
      });

      if (res?.interaction_id) setInteractionId(res.interaction_id);
      if (res?.mode) setAiMode(res.mode);

      setMessages((prev) => [
        ...prev,
        {
          id: `b-${Date.now()}`,
          role: 'bot',
          text: res?.reply || 'Mình đã ghi nhận câu hỏi nhưng chưa có phản hồi phù hợp.',
          events: Array.isArray(res?.events) ? res.events : [],
          prompts: Array.isArray(res?.suggested_prompts) ? res.suggested_prompts : null,
          comparison: res?.comparison || null,
          booking_draft: res?.booking_draft || null,
        },
      ]);
    } catch (err) {
      const isTimeout = err?.status === 408 || /timed out|abort/i.test(err?.message || '');
      setMessages((prev) => [
        ...prev,
        {
          id: `err-${Date.now()}`,
          role: 'bot',
          text: isTimeout
            ? 'Trợ lý AI phản hồi hơi lâu do kết nối mạng chậm. Bạn vui lòng bấm gửi lại giúp mình nhé.'
            : (err?.message || 'Không thể kết nối trợ lý AI lúc này. Bạn vui lòng thử lại sau ít giây.'),
          events: [],
          prompts: null,
        },
      ]);
    } finally {
      setSending(false);
    }
  };

  const handleConfirmDraft = async (msgId, draft) => {
    if (!draft || reservingMsgId) return;
    setReservingMsgId(msgId);
    setDraftErrors((prev) => ({ ...prev, [msgId]: null }));
    try {
      await reserveDirectSelection({
        eventId: draft.event_id,
        tierId: draft.tier_id,
        tierName: draft.tier_name,
        unitPrice: draft.unit_price,
        quantity: draft.quantity,
        promoCode: draft.promo_code || '',
        discountAmount: draft.discount_amount || 0,
        eventMeta: {
          title: draft.event_title,
          location: draft.venue_label,
        },
      });
      setIsOpen(false);
      navigate('/checkout');
    } catch (err) {
      setDraftErrors((prev) => ({
        ...prev,
        [msgId]: err?.message || 'Không thể giữ chỗ lúc này. Bạn thử chọn trực tiếp trên trang sự kiện nhé.',
      }));
    } finally {
      setReservingMsgId(null);
    }
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    sendMessage(input);
  };

  // IME-safe Enter to send (preserves Telex/VNI composition & Shift+Enter newline)
  const handleTextareaKeyDown = (e) => {
    if (e.key !== 'Enter' || e.shiftKey || e.ctrlKey || e.metaKey || e.altKey) return;
    e.preventDefault();
    if (e.nativeEvent?.isComposing || e.keyCode === 229) return;
    if (!e.repeat && input.trim() && !sending) {
      sendMessage(input);
    }
  };

  return (
    <div className="ai-concierge-root">
      {!isOpen ? (
        <button
          type="button"
          className="ai-concierge-launcher"
          onClick={() => setIsOpen(true)}
          aria-label="Mở trợ lý AI tư vấn sự kiện"
        >
          <span className="ai-launcher-pulse" aria-hidden="true" />
          <Icon name="zap" size="sm" ariaHidden />
          <span>Trợ lý AI</span>
        </button>
      ) : (
        <section
          className={`ai-concierge-panel ${isInteracting ? 'is-interacting' : ''}`}
          role="dialog"
          aria-label="Trợ lý AI TicketFlow"
          style={{
            left: `${panelRect.left}px`,
            top: `${panelRect.top}px`,
            width: `${panelRect.width}px`,
            height: `${panelRect.height}px`,
          }}
        >
          {RESIZE_HANDLES.map(({ dir, label }) => (
            <div
              key={dir}
              className={`ai-resize-handle is-${dir}`}
              onPointerDown={(e) => startResize(dir, e)}
              role="separator"
              aria-label={label}
              title={dir.length === 2 ? 'Kéo góc để thay đổi kích thước' : undefined}
            />
          ))}

          <header
            className="ai-concierge-header"
            onPointerDown={startDrag}
            onDoubleClick={(e) => {
              if (!e.target.closest('button')) toggleExpandSize();
            }}
            title="Kéo để di chuyển khung chat · Nhấp đúp để phóng to/thu gọn"
          >
            <div className="ai-concierge-header-left">
              <div className="ai-concierge-avatar">
                <Icon name="zap" size="sm" ariaHidden />
                <span className="ai-online-dot" aria-hidden="true" />
              </div>
              <div style={{ minWidth: 0 }}>
                <div className="ai-concierge-title-row">
                  <h2 className="ai-concierge-title">Trợ lý AI TicketFlow</h2>
                  <span className="ai-drag-grip" aria-hidden="true">
                    <span />
                    <span />
                  </span>
                </div>
                <div className="ai-concierge-sub">
                  {currentEventId
                    ? 'Đang hỗ trợ theo sự kiện bạn xem'
                    : 'Tư vấn sự kiện & đặt vé thông minh'}
                </div>
              </div>
            </div>

            <div className="ai-concierge-header-actions">
              <button
                type="button"
                className="ai-concierge-icon-btn"
                onClick={toggleExpandSize}
                title={isExpanded ? 'Thu nhỏ kích thước mặc định' : 'Mở rộng khung chat'}
                aria-label={isExpanded ? 'Thu nhỏ khung chat' : 'Mở rộng khung chat'}
              >
                {isExpanded ? (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="4 14 10 14 10 20" />
                    <polyline points="20 10 14 10 14 4" />
                    <line x1="14" y1="10" x2="21" y2="3" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </svg>
                ) : (
                  <svg width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.2" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                    <polyline points="15 3 21 3 21 9" />
                    <polyline points="9 21 3 21 3 15" />
                    <line x1="21" y1="3" x2="14" y2="10" />
                    <line x1="3" y1="21" x2="10" y2="14" />
                  </svg>
                )}
              </button>
              <button
                type="button"
                className="ai-concierge-icon-btn"
                onClick={handleResetChat}
                title="Cuộc trò chuyện mới"
                aria-label="Cuộc trò chuyện mới"
              >
                <Icon name="refresh" size="xs" ariaHidden />
              </button>
              <button
                type="button"
                className="ai-concierge-icon-btn"
                onClick={() => setIsOpen(false)}
                title="Thu gọn hộp chat (Esc)"
                aria-label="Đóng hộp chat"
              >
                <Icon name="x" size="xs" ariaHidden />
              </button>
            </div>
          </header>

          <div className="ai-concierge-messages">
            {messages.map((msg) => (
              <div key={msg.id} className={`ai-msg-row ${msg.role === 'user' ? 'is-user' : 'is-bot'}`}>
                <div className="ai-msg-content-wrap">
                  {msg.role === 'bot' && (
                    <div className="ai-msg-bot-badge" aria-hidden="true">
                      <Icon name="zap" size="xs" ariaHidden />
                    </div>
                  )}
                  <div className="ai-msg-column">
                    <div className="ai-msg-bubble">
                      <FormattedMessageBody text={msg.text} isUser={msg.role === 'user'} />
                    </div>

                    {msg.role === 'bot' && msg.comparison && Array.isArray(msg.comparison.items) && msg.comparison.items.length >= 2 && (
                      <div className="ai-comparison-card">
                        <div className="ai-comparison-header">
                          <Icon name="layers" size="xs" ariaHidden />
                          <span>{msg.comparison.title || 'So sánh nhanh'}</span>
                        </div>
                        <div className="ai-comparison-grid">
                          {msg.comparison.items.map((item) => (
                            <div key={item.event_id} className="ai-comparison-col">
                              <Link to={`/events/${item.event_id}`} className="ai-comparison-title">
                                {item.title}
                              </Link>
                              <div className="ai-comparison-row">
                                <span className="ai-comp-label">Thời gian</span>
                                <span className="ai-comp-val">{item.date_label}</span>
                              </div>
                              <div className="ai-comparison-row">
                                <span className="ai-comp-label">Địa điểm</span>
                                <span className="ai-comp-val">{item.venue_label}</span>
                              </div>
                              <div className="ai-comparison-row">
                                <span className="ai-comp-label">Giá vé</span>
                                <span className="ai-comp-val is-price">{item.price_label}</span>
                              </div>
                              <div className="ai-comparison-row">
                                <span className="ai-comp-label">Hoàn vé</span>
                                <span className="ai-comp-val">{item.refund_label}</span>
                              </div>
                              {item.promo_label && item.promo_label !== 'Không có' && (
                                <div className="ai-comparison-row">
                                  <span className="ai-comp-label">Ưu đãi</span>
                                  <span className="ai-comp-val is-promo">{item.promo_label}</span>
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}

                    {msg.role === 'bot' && msg.booking_draft && (
                      <div className="ai-booking-draft-card">
                        <div className="ai-draft-badge-row">
                          <span className="ai-draft-pill">Xác nhận giữ chỗ từ AI</span>
                          <span className="ai-draft-remain">Còn {msg.booking_draft.remaining_after_check} vé</span>
                        </div>
                        <div className="ai-draft-title">{msg.booking_draft.event_title}</div>
                        <div className="ai-draft-meta">
                          {msg.booking_draft.venue_label}
                          {msg.booking_draft.start_label ? ` · ${msg.booking_draft.start_label}` : ''}
                        </div>
                        <div className="ai-draft-summary-box">
                          <div className="ai-draft-line">
                            <span>
                              {msg.booking_draft.quantity} × {msg.booking_draft.tier_name}
                            </span>
                            <strong>{money(msg.booking_draft.unit_price * msg.booking_draft.quantity)}</strong>
                          </div>
                          {msg.booking_draft.promo_code && (
                            <div className="ai-draft-line is-discount">
                              <span>Mã ưu đãi {msg.booking_draft.promo_code}</span>
                              <strong>-{money(msg.booking_draft.discount_amount)}</strong>
                            </div>
                          )}
                          <div className="ai-draft-line is-total">
                            <span>Tạm tính</span>
                            <strong>{msg.booking_draft.estimated_total === 0 ? 'Miễn phí' : money(msg.booking_draft.estimated_total)}</strong>
                          </div>
                        </div>
                        {draftErrors[msg.id] && (
                          <div className="ai-draft-error">{draftErrors[msg.id]}</div>
                        )}
                        <div className="ai-draft-actions">
                          <button
                            type="button"
                            className="ai-draft-confirm-btn"
                            onClick={() => handleConfirmDraft(msg.id, msg.booking_draft)}
                            disabled={reservingMsgId === msg.id}
                          >
                            {reservingMsgId === msg.id ? 'Đang giữ chỗ 15 phút...' : 'Giữ chỗ & đi tới thanh toán →'}
                          </button>
                          <Link to={`/events/${msg.booking_draft.event_id}`} className="ai-draft-detail-link">
                            Xem trang sự kiện
                          </Link>
                        </div>
                      </div>
                    )}

                    {msg.role === 'bot' && Array.isArray(msg.events) && msg.events.length > 0 && (
                      <div className="ai-msg-events-list">
                        {msg.events.map((ev) => (
                          <Link
                            key={ev.id}
                            to={`/events/${ev.id}`}
                            className="ai-mini-event-card"
                          >
                            <img
                              src={eventCoverImage(ev)}
                              alt={ev.title}
                              className="ai-mini-event-thumb"
                              onError={(e) => {
                                e.currentTarget.onerror = null;
                                e.currentTarget.src = SUPABASE_DEFAULT_EVENT_COVER;
                              }}
                            />
                            <div className="ai-mini-event-info">
                              <div className="ai-mini-event-title">{ev.title}</div>
                              <div className="ai-mini-event-meta">
                                {ev.province}
                                {ev.start_date ? ` · ${formatDate(ev.start_date)}` : ''}
                              </div>
                              <div className="ai-mini-event-price">
                                {ev.min_price === null ? 'Đang cập nhật' : ev.min_price === 0 ? 'Miễn phí' : `Từ ${money(ev.min_price)}`}
                              </div>
                            </div>
                            <span className="ai-mini-event-arrow" aria-hidden="true">
                              <Icon name="arrow-right" size="xs" ariaHidden />
                            </span>
                          </Link>
                        ))}
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}

            {sending && (
              <div className="ai-msg-row is-bot">
                <div className="ai-msg-content-wrap">
                  <div className="ai-msg-bot-badge" aria-hidden="true">
                    <Icon name="zap" size="xs" ariaHidden />
                  </div>
                  <div className="ai-msg-bubble ai-typing-bubble">
                    <div className="ai-typing-dots" aria-label="Đang suy nghĩ">
                      <span />
                      <span />
                      <span />
                    </div>
                    <span className="ai-typing-label">Đang tra cứu dữ liệu...</span>
                  </div>
                </div>
              </div>
            )}
            <div ref={scrollEndRef} />
          </div>

          {!sending && activePrompts.length > 0 && (
            <div className="ai-prompts-section">
              <button
                type="button"
                className="ai-prompts-toggle-btn"
                onClick={() => setShowPrompts((v) => !v)}
                aria-expanded={showPrompts}
                aria-label={showPrompts ? 'Ẩn câu hỏi gợi ý' : 'Hiện câu hỏi gợi ý'}
              >
                <span>Gợi ý câu hỏi nhanh</span>
                <Icon
                  name="chevron-down"
                  size="xs"
                  className={`ai-prompts-chevron ${showPrompts ? 'is-open' : ''}`}
                  ariaHidden
                />
              </button>
              {showPrompts && (
                <div className="ai-prompt-chips" aria-label="Gợi ý câu hỏi nhanh">
                  {activePrompts.slice(0, 3).map((p, idx) => (
                    <button
                      key={`${p}-${idx}`}
                      type="button"
                      className="ai-prompt-chip"
                      onClick={() => sendMessage(p)}
                    >
                      {p}
                    </button>
                  ))}
                </div>
              )}
            </div>
          )}

          <form onSubmit={handleSubmit} className="ai-concierge-form">
            <div className="ai-concierge-composer">
              <textarea
                ref={textareaRef}
                rows={1}
                className="ai-concierge-input"
                placeholder="Hỏi sự kiện, giá vé, địa điểm..."
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={handleTextareaKeyDown}
                disabled={sending}
                maxLength={1000}
                aria-label="Nhập câu hỏi cho Trợ lý AI"
              />
              <button
                type="submit"
                className="ai-concierge-send-btn"
                disabled={!input.trim() || sending}
                title="Gửi tin nhắn"
                aria-label="Gửi tin nhắn"
              >
                <svg width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.3" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
                  <line x1="12" y1="19" x2="12" y2="5" />
                  <polyline points="5 12 12 5 19 12" />
                </svg>
              </button>
            </div>
          </form>

          <div className="ai-corner-grip-visual" aria-hidden="true" />
        </section>
      )}
    </div>
  );
};
