"""Unified dispatcher for TicketFlow Python Recommendation Engine."""

from __future__ import annotations

from typing import Any

from .collaborative import recommend_collaborative
from .content_based import (
    recommend_events_content_based,
    recommend_related_news,
    recommend_related_stars,
)


class RecommenderService:
    """Stateless recommendation service supporting stdio worker and HTTP microservice entrypoints."""

    def dispatch(self, action: str, payload: dict[str, Any] | None = None) -> dict[str, Any]:
        data = payload or {}

        if action == "health":
            return {"ok": True, "engine": "python", "status": "UP"}

        if action == "events":
            mode = str(data.get("mode") or "").lower().strip()
            current_event_id = data.get("current_event_id")
            if mode in ("content_based", "content based") or (current_event_id and mode != "collaborative"):
                return recommend_events_content_based(
                    events=data.get("events") or [],
                    source_event=data.get("source_event"),
                    current_event_id=current_event_id,
                    category=data.get("category"),
                    tags=data.get("tags"),
                    user_province=data.get("user_province"),
                    limit=int(data.get("limit") or 8),
                )
            return recommend_collaborative(
                events=data.get("events") or [],
                interactions=data.get("interactions") or [],
                user_id=data.get("user_id"),
                visitor_key=data.get("visitor_key"),
                current_event_id=current_event_id,
                user_province=data.get("user_province"),
                limit=int(data.get("limit") or 6),
            )

        if action == "events_cf":
            return recommend_collaborative(
                events=data.get("events") or [],
                interactions=data.get("interactions") or [],
                user_id=data.get("user_id"),
                visitor_key=data.get("visitor_key"),
                current_event_id=data.get("current_event_id"),
                user_province=data.get("user_province"),
                limit=int(data.get("limit") or 6),
            )

        if action == "events_cb":
            return recommend_events_content_based(
                events=data.get("events") or [],
                source_event=data.get("source_event"),
                current_event_id=data.get("current_event_id"),
                category=data.get("category"),
                tags=data.get("tags"),
                user_province=data.get("user_province"),
                limit=int(data.get("limit") or 8),
            )

        if action == "news":
            return recommend_related_news(
                source_post=data["source_post"],
                posts=data.get("posts") or [],
                limit=int(data.get("limit") or 4),
            )

        if action == "stars":
            return recommend_related_stars(
                source_star=data["source_star"],
                stars=data.get("stars") or [],
                limit=int(data.get("limit") or 6),
            )

        raise ValueError(f"Unsupported recommender action: {action}")
