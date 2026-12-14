"""Content-Based Filtering engines for Events, News Posts, and Stars."""

from __future__ import annotations

import math
import re
from typing import Any, Sequence

from .geo import compute_geo_similarity
from .text import TfidfCorpus, extract_blocks_text, jaccard_similarity, normalize_text

BOILERPLATE_TAGS: frozenset[str] = frozenset({
    "ticketflow", "event", "events", "su kien", "su kien 2026", "su kien noi bat",
})

RELATED_CATEGORIES: dict[str, frozenset[str]] = {
    "TECH": frozenset({"BUSINESS", "DESIGN"}),
    "BUSINESS": frozenset({"TECH", "COMMUNITY"}),
    "DESIGN": frozenset({"TECH", "FILM", "MUSIC"}),
    "MUSIC": frozenset({"FILM", "DESIGN", "COMMUNITY"}),
    "FILM": frozenset({"MUSIC", "DESIGN"}),
    "SPORTS": frozenset({"COMMUNITY", "FOOD"}),
    "COMMUNITY": frozenset({"SPORTS", "FOOD", "BUSINESS"}),
    "FOOD": frozenset({"COMMUNITY", "SPORTS"}),
}

_GENRE_SPLIT_RE = re.compile(r"[,/&|]+")


def _compute_starting_price(event: dict[str, Any]) -> float | None:
    if event.get("min_price") is not None:
        try:
            val = float(event["min_price"])
            return val if val >= 0 else None
        except (TypeError, ValueError):
            pass

    tiers = event.get("ticket_tiers") or event.get("tiers") or []
    if not isinstance(tiers, list) or not tiers:
        return None
    prices: list[float] = []
    for tier in tiers:
        if not isinstance(tier, dict):
            continue
        try:
            p = float(tier.get("price"))
            if not math.isnan(p) and p >= 0:
                prices.append(p)
        except (TypeError, ValueError):
            continue
    return min(prices) if prices else None


def _compute_price_similarity(ev_a: dict[str, Any], ev_b: dict[str, Any]) -> float:
    price_a = _compute_starting_price(ev_a)
    price_b = _compute_starting_price(ev_b)
    if price_a is None or price_b is None:
        return 0.5
    if price_a == 0.0 and price_b == 0.0:
        return 1.0
    if price_a == 0.0 or price_b == 0.0:
        return 0.15
    log_diff = abs(math.log1p(price_a) - math.log1p(price_b))
    return max(0.0, 1.0 - log_diff / 3.0)


def _compute_category_similarity(cat_a: str | None, cat_b: str | None) -> float:
    a = str(cat_a or "").upper().strip()
    b = str(cat_b or "").upper().strip()
    if not a or not b:
        return 0.0
    if a == b:
        return 1.0
    if b in RELATED_CATEGORIES.get(a, ()):
        return 0.35
    return 0.0


def _extract_event_fields(ev: dict[str, Any]) -> list[tuple[str, float]]:
    tags = ev.get("tags")
    tags_text = " ".join(str(t) for t in tags) if isinstance(tags, list) else ""
    blocks_text = extract_blocks_text(ev.get("blocks") or ev.get("blog_blocks"))
    loc_text = " ".join(
        str(p) for p in (ev.get("venue_name"), ev.get("province"), ev.get("location")) if p
    )
    return [
        (str(ev.get("title") or ""), 3.0),
        (tags_text, 2.5),
        (str(ev.get("category") or ""), 2.0),
        (str(ev.get("description") or ""), 1.0),
        (blocks_text, 1.0),
        (loc_text, 0.8),
    ]


def recommend_events_content_based(
    *,
    events: Sequence[dict[str, Any]],
    source_event: dict[str, Any] | None = None,
    current_event_id: int | None = None,
    category: str | None = None,
    tags: Sequence[str] | None = None,
    user_province: str | None = None,
    limit: int = 8,
) -> dict[str, Any]:
    """Rank similar LIVE events using TF-IDF + Category + Tags + Geo + Price similarity."""
    num_limit = max(1, int(limit or 8))
    exclude_id = int(current_event_id) if current_event_id else None
    candidates = [
        ev for ev in events
        if str(ev.get("status", "")).upper() == "LIVE"
        and (exclude_id is None or int(ev["id"]) != exclude_id)
    ]

    if not candidates:
        return {
            "items": [],
            "meta": {
                "algorithm": "CONTENT_BASED",
                "strategy_used": "content_based",
                "source_event_id": exclude_id,
                "engine": "python",
            },
        }

    fallback_tags = [str(t) for t in (tags or []) if t]
    effective_source: dict[str, Any] = source_event or {
        "id": exclude_id or 0,
        "title": " ".join(fallback_tags),
        "category": category or "",
        "tags": fallback_tags,
        "description": "",
        "location": user_province or "",
        "province": user_province or "",
        "ticket_tiers": [],
    }

    corpus = TfidfCorpus.from_documents([effective_source, *candidates], _extract_event_fields)
    tfidf_results = corpus.similarity_against_first(top_terms_limit=3)

    src_tags = effective_source.get("tags") or fallback_tags
    src_geo = (
        effective_source.get("province")
        or effective_source.get("province_code")
        or effective_source.get("location")
        or user_province
    )

    scored: list[dict[str, Any]] = []
    for idx, cand in enumerate(candidates):
        tfidf_sim, matched_terms = tfidf_results[idx]
        cat_sim = _compute_category_similarity(effective_source.get("category") or category, cand.get("category"))
        cand_tags = cand.get("tags") if isinstance(cand.get("tags"), list) else []
        tags_jaccard = jaccard_similarity(src_tags, cand_tags, BOILERPLATE_TAGS)

        cand_geo = cand.get("province") or cand.get("province_code") or cand.get("location")
        src_geo_sim, src_dist = compute_geo_similarity(src_geo, cand_geo)
        user_geo_sim, user_dist = (
            compute_geo_similarity(user_province, cand_geo) if user_province else (0.0, None)
        )
        geo_sim = min(1.0, src_geo_sim + (user_geo_sim * 0.2 if user_province else 0.0))
        price_sim = _compute_price_similarity(effective_source, cand)

        total_normalized = (
            0.45 * tfidf_sim
            + 0.25 * cat_sim
            + 0.15 * tags_jaccard
            + 0.10 * geo_sim
            + 0.05 * price_sim
        )
        score = round(total_normalized * 100.0, 2)

        reasons: list[str] = []
        cand_cat = cand.get("category")
        if cat_sim >= 1.0 and cand_cat:
            reasons.append(f"Cùng chủ đề {cand_cat}")
        elif cat_sim > 0.0 and cand_cat:
            reasons.append(f"Chủ đề liên quan ({cand_cat})")
        if tfidf_sim > 0.08 and matched_terms:
            reasons.append(f"Nội dung tương đồng ({', '.join(matched_terms)})")
        if tags_jaccard > 0.0:
            reasons.append("Thẻ chủ đề tương đồng")
        if geo_sim >= 0.6:
            reasons.append("Cùng hoặc gần khu vực tổ chức")
        if not reasons:
            reasons.append("Đặc điểm sự kiện phù hợp")

        scored.append({
            "id": int(cand["id"]),
            "recommendation_algorithm": "CONTENT_BASED",
            "recommendation_strategy": "content_based",
            "recommendation_score": score,
            "recommendation_reasons": reasons,
            "distance_info": user_dist or src_dist,
            "cb_metrics": {
                "tfidf_similarity": round(tfidf_sim, 3),
                "category_similarity": round(cat_sim, 3),
                "tags_jaccard": round(tags_jaccard, 3),
                "geo_similarity": round(geo_sim, 3),
                "price_similarity": round(price_sim, 3),
                "matched_terms": matched_terms,
            },
        })

    scored.sort(
        key=lambda item: (
            -float(item["recommendation_score"]),
            -float(item["cb_metrics"]["tfidf_similarity"]),
            int(item["id"]),
        )
    )

    return {
        "items": scored[:num_limit],
        "meta": {
            "algorithm": "CONTENT_BASED",
            "strategy_used": "content_based",
            "source_event_id": exclude_id,
            "engine": "python",
        },
    }


def _extract_news_fields(post: dict[str, Any]) -> list[tuple[str, float]]:
    body_text = f"{post.get('content') or ''} {extract_blocks_text(post.get('blocks'))}"
    return [
        (str(post.get("title") or ""), 3.0),
        (str(post.get("summary") or ""), 2.0),
        (str(post.get("category") or ""), 2.0),
        (str(post.get("event_title") or ""), 2.0),
        (str(post.get("event_category") or ""), 1.5),
        (body_text, 1.0),
    ]


def recommend_related_news(
    *,
    source_post: dict[str, Any],
    posts: Sequence[dict[str, Any]],
    limit: int = 4,
) -> dict[str, Any]:
    """Rank related news articles via TF-IDF + event & category alignment."""
    num_id = int(source_post["id"])
    num_limit = min(20, max(1, int(limit or 4)))
    candidates = [p for p in posts if int(p["id"]) != num_id]

    if not candidates:
        return {
            "items": [],
            "meta": {"algorithm": "CONTENT_BASED", "source_post_id": num_id, "engine": "python"},
        }

    corpus = TfidfCorpus.from_documents([source_post, *candidates], _extract_news_fields)
    tfidf_results = corpus.similarity_against_first(top_terms_limit=3)

    src_event_id = source_post.get("event_id")
    src_cat = str(source_post.get("category") or "").upper()
    src_ev_cat = str(source_post.get("event_category") or "").upper()

    scored: list[dict[str, Any]] = []
    for idx, cand in enumerate(candidates):
        tfidf_sim, matched_terms = tfidf_results[idx]
        same_event = 1 if (src_event_id and cand.get("event_id") and int(cand["event_id"]) == int(src_event_id)) else 0
        same_cat = 1 if src_cat == str(cand.get("category") or "").upper() else 0
        same_ev_cat = (
            1
            if (src_ev_cat and str(cand.get("event_category") or "").upper() == src_ev_cat)
            else 0
        )

        score = round(
            (0.50 * tfidf_sim + 0.25 * same_event + 0.15 * same_cat + 0.10 * same_ev_cat) * 100.0,
            2,
        )
        scored.append({
            "id": int(cand["id"]),
            "recommendation_algorithm": "CONTENT_BASED",
            "recommendation_strategy": "content_based",
            "recommendation_score": score,
            "cb_metrics": {
                "tfidf_similarity": round(tfidf_sim, 3),
                "same_event": bool(same_event),
                "same_category": bool(same_cat),
                "matched_terms": matched_terms,
            },
        })

    scored.sort(key=lambda item: (-float(item["recommendation_score"]), -int(item["id"])))
    return {
        "items": scored[:num_limit],
        "meta": {"algorithm": "CONTENT_BASED", "source_post_id": num_id, "engine": "python"},
    }


def _split_genres(raw: Any) -> list[str]:
    return [part.strip() for part in _GENRE_SPLIT_RE.split(str(raw or "")) if part.strip()]


def _extract_star_fields(star: dict[str, Any]) -> list[tuple[str, float]]:
    highlights = star.get("highlights")
    highlights_txt = " ".join(str(h) for h in highlights) if isinstance(highlights, list) else ""
    events_list = star.get("events")
    events_txt = (
        " ".join(f"{e.get('title') or ''} {e.get('category') or ''}" for e in events_list if isinstance(e, dict))
        if isinstance(events_list, list)
        else ""
    )
    return [
        (str(star.get("genre") or ""), 3.5),
        (str(star.get("role") or ""), 2.0),
        (str(star.get("name") or ""), 1.5),
        (f"{star.get('bio') or ''} {star.get('quote') or ''} {highlights_txt}", 1.5),
        (str(star.get("location") or ""), 1.0),
        (events_txt, 1.5),
    ]


def recommend_related_stars(
    *,
    source_star: dict[str, Any],
    stars: Sequence[dict[str, Any]],
    limit: int = 6,
) -> dict[str, Any]:
    """Rank related artists/organizers via TF-IDF + Genre Jaccard + Role + Location."""
    src_id = int(source_star["id"])
    num_limit = min(24, max(1, int(limit or 6)))
    candidates = [s for s in stars if int(s["id"]) != src_id]

    if not candidates:
        return {
            "items": [],
            "meta": {"algorithm": "CONTENT_BASED", "source_star_id": src_id, "engine": "python"},
        }

    corpus = TfidfCorpus.from_documents([source_star, *candidates], _extract_star_fields)
    tfidf_results = corpus.similarity_against_first(top_terms_limit=3)

    src_genres = _split_genres(source_star.get("genre"))
    src_role = str(source_star.get("role_type") or "").upper()
    src_loc = normalize_text(str(source_star.get("location") or ""))

    scored: list[dict[str, Any]] = []
    for idx, cand in enumerate(candidates):
        tfidf_sim, matched_terms = tfidf_results[idx]
        genre_jaccard = jaccard_similarity(src_genres, _split_genres(cand.get("genre")))
        same_role = 1 if src_role == str(cand.get("role_type") or "").upper() else 0
        cand_loc = normalize_text(str(cand.get("location") or ""))
        same_loc = 1 if (src_loc and cand_loc and (src_loc == cand_loc or src_loc in cand_loc or cand_loc in src_loc)) else 0

        score = round(
            (0.45 * tfidf_sim + 0.30 * genre_jaccard + 0.15 * same_role + 0.10 * same_loc) * 100.0,
            2,
        )
        scored.append({
            "id": int(cand["id"]),
            "followers_count": int(cand.get("followers_count") or 0),
            "recommendation_algorithm": "CONTENT_BASED",
            "recommendation_strategy": "content_based",
            "recommendation_score": score,
            "cb_metrics": {
                "tfidf_similarity": round(tfidf_sim, 3),
                "genre_jaccard": round(genre_jaccard, 3),
                "same_role_type": bool(same_role),
                "matched_terms": matched_terms,
            },
        })

    scored.sort(key=lambda item: (-float(item["recommendation_score"]), -int(item["followers_count"])))
    top = scored[:num_limit]
    for item in top:
        item.pop("followers_count", None)

    return {
        "items": top,
        "meta": {"algorithm": "CONTENT_BASED", "source_star_id": src_id, "engine": "python"},
    }
