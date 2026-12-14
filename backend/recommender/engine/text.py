"""Vietnamese-aware text normalization, tokenization, TF-IDF vectorization, and Jaccard similarity."""

from __future__ import annotations

import html
import math
import re
import unicodedata
from collections import Counter
from typing import Any, Callable, Iterable, Sequence

import numpy as np

STOPWORDS: frozenset[str] = frozenset({
    # Vietnamese common function words (accent-folded)
    "va", "cua", "la", "cho", "voi", "tai", "nhung", "cac", "mot", "duoc", "trong",
    "den", "tu", "nay", "do", "khi", "neu", "nhu", "ve", "ban", "toi", "chung",
    "minh", "se", "da", "dang", "khong", "co", "de", "theo", "tren", "duoi",
    "cung", "hay", "hoac", "nhieu", "moi", "ngay", "nam", "su", "kien", "trai",
    "nghiem", "tham", "gia", "to", "chuc", "chinh", "thuc", "chao", "mung", "hang",
    "nghin", "toan", "bo", "tat", "ca", "danh", "rieng", "nhan", "uu", "dai", "hom",
    "dat", "thong", "tin", "chi", "tiet", "cap", "nhat",
    # English common stopwords
    "the", "and", "for", "with", "from", "this", "that", "into", "your", "our",
    "are", "was", "were", "has", "have", "had", "will", "can", "not", "but", "all",
    "any", "you", "they", "their", "about", "more", "most", "join", "event",
})

_HTML_TAG_RE = re.compile(r"<[^>]+>")
_HTML_ENTITY_RE = re.compile(r"&[a-z0-9#]+;", re.IGNORECASE)
_NON_ALNUM_RE = re.compile(r"[^a-z0-9\s]+")
_MULTI_SPACE_RE = re.compile(r"\s+")


def strip_html(raw: str | None) -> str:
    """Strip HTML tags and entities cleanly from rich content."""
    if not raw or not isinstance(raw, str):
        return ""
    unescaped = html.unescape(raw)
    cleaned = _HTML_TAG_RE.sub(" ", unescaped)
    cleaned = _HTML_ENTITY_RE.sub(" ", cleaned)
    return _MULTI_SPACE_RE.sub(" ", cleaned).strip()


def normalize_text(raw: str | None) -> str:
    """Fold Vietnamese diacritics, lowercase, and keep clean alphanumeric tokens."""
    if not raw or not isinstance(raw, str):
        return ""
    text = strip_html(raw).replace("đ", "d").replace("Đ", "D")
    nfd = unicodedata.normalize("NFD", text)
    folded = "".join(ch for ch in nfd if unicodedata.category(ch) != "Mn").lower()
    alnum = _NON_ALNUM_RE.sub(" ", folded)
    return _MULTI_SPACE_RE.sub(" ", alnum).strip()


def tokenize_text(raw: str | None, *, remove_stopwords: bool = True) -> list[str]:
    """Tokenize normalized text into meaningful >= 2-character terms."""
    normalized = normalize_text(raw)
    if not normalized:
        return []
    return [
        tok for tok in normalized.split(" ")
        if len(tok) >= 2 and (not remove_stopwords or tok not in STOPWORDS)
    ]


def extract_blocks_text(blocks: Any) -> str:
    """Extract readable text across structured content blocks (paragraph, schedule, media)."""
    if not isinstance(blocks, list):
        return ""
    parts: list[str] = []
    for block in blocks:
        if not isinstance(block, dict):
            continue
        for key in ("text", "title", "content", "caption", "desc"):
            val = block.get(key)
            if val:
                parts.append(str(val))
        items = block.get("items")
        if isinstance(items, list):
            for item in items:
                if isinstance(item, str):
                    parts.append(item)
                elif isinstance(item, dict):
                    val = item.get("title")
                    if val:
                        parts.append(str(val))
                    desc = item.get("desc") or item.get("description")
                    if desc:
                        parts.append(str(desc))
    return " ".join(parts)


class TfidfCorpus:
    """Vectorized weighted sublinear TF-IDF corpus backed by NumPy cosine similarity."""

    def __init__(self, matrix: np.ndarray, norms: np.ndarray, vocab: list[str]) -> None:
        self.matrix = matrix  # shape: (n_docs, n_terms)
        self.norms = norms    # shape: (n_docs,)
        self.vocab = vocab

    @classmethod
    def from_documents(
        cls,
        docs: Sequence[dict[str, Any]],
        field_extractor: Callable[[dict[str, Any]], Sequence[tuple[str, float]]],
    ) -> "TfidfCorpus":
        doc_count = len(docs)
        if doc_count == 0:
            return cls(np.zeros((0, 0), dtype=np.float64), np.zeros((0,), dtype=np.float64), [])

        term_freqs: list[dict[str, float]] = []
        doc_freq: Counter[str] = Counter()

        for doc in docs:
            tf: dict[str, float] = {}
            for text_val, weight in field_extractor(doc):
                if not text_val or weight <= 0:
                    continue
                for tok in tokenize_text(str(text_val)):
                    tf[tok] = tf.get(tok, 0.0) + float(weight)
            for term in tf:
                doc_freq[term] += 1
            term_freqs.append(tf)

        vocab = sorted(doc_freq.keys())
        if not vocab:
            return cls(np.zeros((doc_count, 0), dtype=np.float64), np.zeros((doc_count,), dtype=np.float64), [])

        vocab_idx = {term: idx for idx, term in enumerate(vocab)}
        idf = np.array(
            [math.log((doc_count + 1.0) / (doc_freq[term] + 1.0)) + 1.0 for term in vocab],
            dtype=np.float64,
        )

        matrix = np.zeros((doc_count, len(vocab)), dtype=np.float64)
        for row_idx, tf in enumerate(term_freqs):
            for term, raw_tf in tf.items():
                col_idx = vocab_idx[term]
                matrix[row_idx, col_idx] = (1.0 + math.log(raw_tf)) * idf[col_idx]

        norms = np.linalg.norm(matrix, axis=1)
        return cls(matrix=matrix, norms=norms, vocab=vocab)

    def similarity_against_first(self, top_terms_limit: int = 3) -> list[tuple[float, list[str]]]:
        """Compute cosine similarity and top matched terms of doc[0] against doc[1:]."""
        n_docs = self.matrix.shape[0]
        if n_docs <= 1:
            return []
        if self.matrix.shape[1] == 0 or self.norms[0] == 0.0:
            return [(0.0, []) for _ in range(n_docs - 1)]

        source_vec = self.matrix[0]
        source_norm = float(self.norms[0])
        cand_matrix = self.matrix[1:]
        cand_norms = self.norms[1:]

        dots = cand_matrix @ source_vec
        denom = cand_norms * source_norm
        results: list[tuple[float, list[str]]] = []

        for idx in range(cand_matrix.shape[0]):
            d = float(dots[idx])
            den = float(denom[idx])
            if d <= 0.0 or den <= 0.0:
                results.append((0.0, []))
                continue

            sim = min(1.0, max(0.0, d / den))
            contribs = cand_matrix[idx] * source_vec
            nonzero_cols = np.flatnonzero(contribs > 0.0)
            if nonzero_cols.size > 0:
                order = nonzero_cols[np.argsort(-contribs[nonzero_cols])]
                matched = [self.vocab[int(col)] for col in order[:top_terms_limit]]
            else:
                matched = []
            results.append((sim, matched))

        return results


def jaccard_similarity(
    list_a: Iterable[Any] | None,
    list_b: Iterable[Any] | None,
    ignore_set: frozenset[str] | set[str] | None = None,
) -> float:
    """Compute normalized Jaccard similarity between two tag/genre collections."""
    def to_set(items: Iterable[Any] | None) -> set[str]:
        out: set[str] = set()
        if not items:
            return out
        for item in items:
            norm = normalize_text(str(item))
            if not norm or (ignore_set and norm in ignore_set):
                continue
            out.add(norm)
        return out

    set_a = to_set(list_a)
    set_b = to_set(list_b)
    if not set_a or not set_b:
        return 0.0
    intersection = len(set_a & set_b)
    union = len(set_a | set_b)
    return intersection / union if union > 0 else 0.0
