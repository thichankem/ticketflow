import { useCallback, useEffect, useRef } from 'react';

export const DEFAULT_EVENT_BLOCKS = [
  {
    id: 'block_intro_default',
    type: 'paragraph',
    title: 'Giới thiệu chi tiết',
    content: '',
    text: '',
    url: '',
    media_url: '',
    caption: '',
    items: [],
  },
];

export function createContentBlock(type = 'paragraph') {
  return {
    id: `block_${Date.now()}_${Math.random().toString(36).substring(2, 7)}`,
    type,
    title: '',
    content: '',
    text: '',
    url: '',
    media_url: '',
    caption: '',
    filename: '',
    size: '',
    items: type === 'schedule' ? [{ id: 'item_1', time: '', title: '', desc: '' }] : [],
  };
}

/**
 * Reusable CRUD handlers for rich content blocks (paragraph / schedule / media / pdf).
 */
export function useContentBlocks(setFormState, field = 'blocks') {
  const addBlock = useCallback(
    (type = 'paragraph') => {
      setFormState((prev) => ({
        ...prev,
        [field]: [...(prev[field] || []), createContentBlock(type)],
      }));
    },
    [setFormState, field]
  );

  const removeBlock = useCallback(
    (id) => {
      setFormState((prev) => ({
        ...prev,
        [field]: (prev[field] || []).filter((b) => b.id !== id),
      }));
    },
    [setFormState, field]
  );

  const moveBlock = useCallback(
    (index, direction) => {
      setFormState((prev) => {
        const blocks = [...(prev[field] || [])];
        const targetIndex = index + direction;
        if (targetIndex < 0 || targetIndex >= blocks.length) return prev;
        [blocks[index], blocks[targetIndex]] = [blocks[targetIndex], blocks[index]];
        return { ...prev, [field]: blocks };
      });
    },
    [setFormState, field]
  );

  const updateBlock = useCallback(
    (id, key, value) => {
      setFormState((prev) => ({
        ...prev,
        [field]: (prev[field] || []).map((b) => {
          if (b.id !== id) return b;
          const updated = { ...b, [key]: value };
          if (key === 'content') updated.text = value;
          if (key === 'text') updated.content = value;
          if (key === 'url') updated.media_url = value;
          if (key === 'media_url') updated.url = value;
          return updated;
        }),
      }));
    },
    [setFormState, field]
  );

  const addScheduleItem = useCallback(
    (blockId) => {
      setFormState((prev) => ({
        ...prev,
        [field]: (prev[field] || []).map((b) =>
          b.id !== blockId
            ? b
            : {
                ...b,
                items: [
                  ...(b.items || []),
                  { id: `item_${Date.now()}_${(b.items || []).length + 1}`, time: '', title: '', desc: '' },
                ],
              }
        ),
      }));
    },
    [setFormState, field]
  );

  const updateScheduleItem = useCallback(
    (blockId, itemId, key, value) => {
      setFormState((prev) => ({
        ...prev,
        [field]: (prev[field] || []).map((b) =>
          b.id !== blockId
            ? b
            : {
                ...b,
                items: (b.items || []).map((it) => {
                  if (it.id !== itemId) return it;
                  const updated = { ...it, [key]: value };
                  if (key === 'desc') updated.description = value;
                  if (key === 'description') updated.desc = value;
                  return updated;
                }),
              }
        ),
      }));
    },
    [setFormState, field]
  );

  const removeScheduleItem = useCallback(
    (blockId, itemId) => {
      setFormState((prev) => ({
        ...prev,
        [field]: (prev[field] || []).map((b) =>
          b.id !== blockId ? b : { ...b, items: (b.items || []).filter((it) => it.id !== itemId) }
        ),
      }));
    },
    [setFormState, field]
  );

  return { addBlock, removeBlock, moveBlock, updateBlock, addScheduleItem, updateScheduleItem, removeScheduleItem };
}

export function useWindowReturn(callback, enabled = true) {
  const cbRef = useRef(callback);
  cbRef.current = callback;

  useEffect(() => {
    if (!enabled) return;
    const onFocus = () => cbRef.current?.();
    const onVisibility = () => {
      if (document.visibilityState === 'visible') cbRef.current?.();
    };
    window.addEventListener('focus', onFocus);
    document.addEventListener('visibilitychange', onVisibility);
    return () => {
      window.removeEventListener('focus', onFocus);
      document.removeEventListener('visibilitychange', onVisibility);
    };
  }, [enabled]);
}

export const resolvePostContent = (content, blocks = [], fallbackTitle = '') => {
  const trimmed = (content || '').trim();
  if (trimmed) return trimmed;
  if (!Array.isArray(blocks) || blocks.length === 0) return '';
  return (
    blocks
      .map((b) => (b.title ? `${b.title}\n${b.content || b.caption || b.desc || ''}` : (b.content || b.caption || b.desc || '')))
      .filter(Boolean)
      .join('\n\n') || String(fallbackTitle || '').trim()
  );
};
