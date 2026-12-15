/**
 * Content Similarity & TF-IDF Utilities
 * File: backend/src/utils/content-similarity.js
 *
 * Shared pure-JS text normalization, tokenization, TF-IDF vectorization,
 * cosine similarity, and Jaccard similarity for Content-Based Filtering
 * across events, news posts, and stars/artists.
 */

const STOPWORDS = new Set([
  // Vietnamese common function words (accent-folded)
  'va', 'cua', 'la', 'cho', 'voi', 'tai', 'nhung', 'cac', 'mot', 'duoc', 'trong',
  'den', 'tu', 'nay', 'do', 'khi', 'neu', 'nhu', 've', 'ban', 'toi', 'chung',
  'minh', 'se', 'da', 'dang', 'khong', 'co', 'de', 'theo', 'tren', 'duoi',
  'cung', 'hay', 'hoac', 'nhieu', 'moi', 'ngay', 'nam', 'su', 'kien', 'trai',
  'nghiem', 'tham', 'gia', 'to', 'chuc', 'chinh', 'thuc', 'chao', 'mung', 'hang',
  'nghin', 'toan', 'bo', 'tat', 'ca', 'danh', 'rieng', 'nhan', 'uu', 'dai', 'hom',
  'dat', 'thong', 'tin', 'chi', 'tiet', 'cap', 'nhat',
  // English common stopwords
  'the', 'and', 'for', 'with', 'from', 'this', 'that', 'into', 'your', 'our',
  'are', 'was', 'were', 'has', 'have', 'had', 'will', 'can', 'not', 'but', 'all',
  'any', 'you', 'they', 'their', 'about', 'more', 'most', 'join', 'event',
]);

export function stripHtml(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return raw.replace(/<[^>]+>/g, ' ').replace(/&[a-z0-9#]+;/gi, ' ').replace(/\s+/g, ' ').trim();
}

export function normalizeText(raw) {
  if (!raw || typeof raw !== 'string') return '';
  return stripHtml(raw)
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/đ/g, 'd')
    .replace(/Đ/g, 'D')
    .toLowerCase()
    .replace(/[^a-z0-9\s]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function tokenizeText(raw, { removeStopwords = true } = {}) {
  const normalized = normalizeText(raw);
  if (!normalized) return [];
  return normalized
    .split(' ')
    .filter((tok) => tok.length >= 2 && (!removeStopwords || !STOPWORDS.has(tok)));
}

export function extractBlocksText(blocks) {
  if (!Array.isArray(blocks)) return '';
  const parts = [];
  for (const block of blocks) {
    if (!block || typeof block !== 'object') continue;
    if (block.text) parts.push(block.text);
    if (block.title) parts.push(block.title);
    if (block.content) parts.push(block.content);
    if (block.caption) parts.push(block.caption);
    if (block.desc) parts.push(block.desc);
    if (Array.isArray(block.items)) {
      for (const item of block.items) {
        if (typeof item === 'string') parts.push(item);
        else if (item && typeof item === 'object') {
          if (item.title) parts.push(item.title);
          if (item.desc || item.description) parts.push(item.desc || item.description);
        }
      }
    }
  }
  return parts.join(' ');
}

/**
 * Build TF-IDF vectors (Map<term, weight> + L2 norm) for a list of documents.
 * @template T
 * @param {Array<T>} docs
 * @param {(doc: T) => Array<{ text: string, weight?: number }>} getFields
 * @returns {Array<{ terms: Map<string, number>, norm: number }>}
 */
export function buildTfIdfVectors(docs, getFields) {
  const docCount = docs.length;
  if (docCount === 0) return [];

  const termFreqList = [];
  const docFreq = new Map();

  for (const doc of docs) {
    const tf = new Map();
    const fields = getFields(doc) || [];
    for (const field of fields) {
      const weight = Number(field?.weight ?? 1);
      if (!field?.text || weight <= 0) continue;
      const tokens = tokenizeText(String(field.text));
      for (const tok of tokens) {
        tf.set(tok, (tf.get(tok) || 0) + weight);
      }
    }
    for (const term of tf.keys()) {
      docFreq.set(term, (docFreq.get(term) || 0) + 1);
    }
    termFreqList.push(tf);
  }

  return termFreqList.map((tf) => {
    const weights = new Map();
    let normSq = 0;
    for (const [term, rawTf] of tf.entries()) {
      const df = docFreq.get(term) || 1;
      const sublinearTf = 1 + Math.log(rawTf);
      const idf = Math.log((docCount + 1) / (df + 1)) + 1;
      const w = sublinearTf * idf;
      weights.set(term, w);
      normSq += w * w;
    }
    return {
      terms: weights,
      norm: Math.sqrt(normSq),
    };
  });
}

/**
 * Compute cosine similarity between two TF-IDF vectors and return top overlapping terms.
 */
export function cosineSimilarity(vecA, vecB, topTermsLimit = 3) {
  if (!vecA || !vecB || vecA.norm === 0 || vecB.norm === 0) {
    return { similarity: 0, matchedTerms: [] };
  }

  // Iterate over the smaller term map for speed
  const [smaller, larger] = vecA.terms.size <= vecB.terms.size ? [vecA, vecB] : [vecB, vecA];
  let dot = 0;
  const contributions = [];

  for (const [term, wSmall] of smaller.terms.entries()) {
    const wLarge = larger.terms.get(term);
    if (wLarge !== undefined) {
      const contrib = wSmall * wLarge;
      dot += contrib;
      contributions.push({ term, contrib });
    }
  }

  if (dot <= 0) return { similarity: 0, matchedTerms: [] };

  contributions.sort((a, b) => b.contrib - a.contrib);
  const similarity = Math.min(1, Math.max(0, dot / (vecA.norm * vecB.norm)));
  return {
    similarity,
    matchedTerms: contributions.slice(0, topTermsLimit).map((c) => c.term),
  };
}

/**
 * Compute normalized Jaccard similarity between two string lists.
 */
export function jaccardSimilarity(listA = [], listB = [], ignoreSet = null) {
  const toSet = (arr) => {
    const s = new Set();
    for (const item of arr || []) {
      const norm = normalizeText(String(item));
      if (!norm) continue;
      if (ignoreSet && ignoreSet.has(norm)) continue;
      s.add(norm);
    }
    return s;
  };

  const setA = toSet(listA);
  const setB = toSet(listB);
  if (setA.size === 0 || setB.size === 0) return 0;

  let intersection = 0;
  for (const item of setA) {
    if (setB.has(item)) intersection++;
  }
  const union = setA.size + setB.size - intersection;
  return union > 0 ? intersection / union : 0;
}

/**
 * Pure-JS TF-IDF + metadata fallback ranker when the Python recommender service is unavailable.
 * @template T
 */
export function rankByTfIdfSimilarity({ sourceDoc, candidates = [], getFields, extraScoreFn = null, limit = 6 }) {
  if (!Array.isArray(candidates) || candidates.length === 0) return [];
  const allDocs = sourceDoc ? [sourceDoc, ...candidates] : candidates;
  const vectors = buildTfIdfVectors(allDocs, getFields);
  const sourceVec = sourceDoc ? vectors[0] : null;
  const candOffset = sourceDoc ? 1 : 0;

  return candidates
    .map((item, idx) => {
      const textSim = sourceVec ? cosineSimilarity(sourceVec, vectors[candOffset + idx]).similarity : 0;
      const bonus = extraScoreFn ? Number(extraScoreFn(item, sourceDoc) || 0) : 0;
      return { item, score: textSim * 0.7 + bonus };
    })
    .sort((a, b) => b.score - a.score)
    .slice(0, limit)
    .map((entry) => entry.item);
}
