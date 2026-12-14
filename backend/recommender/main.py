"""Standalone FastAPI HTTP microservice for TicketFlow Recommendation System."""

from __future__ import annotations

import os
import sys
from pathlib import Path
from typing import Any

from fastapi import FastAPI, HTTPException
from pydantic import BaseModel, Field

ROOT_DIR = Path(__file__).resolve().parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from engine import RecommenderService  # noqa: E402

service = RecommenderService()

app = FastAPI(
    title="TicketFlow Python Recommender Service",
    version="1.0.0",
    docs_url="/docs" if os.getenv("NODE_ENV") != "production" else None,
    redoc_url=None,
)


class EventRecommendRequest(BaseModel):
    mode: str | None = None
    events: list[dict[str, Any]] = Field(default_factory=list)
    interactions: list[list[Any]] = Field(default_factory=list)
    source_event: dict[str, Any] | None = None
    user_id: int | None = None
    visitor_key: str | None = None
    current_event_id: int | None = None
    category: str | None = None
    tags: list[str] = Field(default_factory=list)
    user_province: str | None = None
    limit: int = Field(default=6, ge=1, le=50)


class NewsRecommendRequest(BaseModel):
    source_post: dict[str, Any]
    posts: list[dict[str, Any]] = Field(default_factory=list)
    limit: int = Field(default=4, ge=1, le=20)


class StarRecommendRequest(BaseModel):
    source_star: dict[str, Any]
    stars: list[dict[str, Any]] = Field(default_factory=list)
    limit: int = Field(default=6, ge=1, le=24)


@app.get("/health")
def health_check() -> dict[str, Any]:
    return {"ok": True, "engine": "python", "pid": os.getpid(), "status": "UP"}


@app.post("/recommend/events")
def recommend_events(body: EventRecommendRequest) -> dict[str, Any]:
    try:
        return service.dispatch("events", body.model_dump())
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/recommend/news")
def recommend_news(body: NewsRecommendRequest) -> dict[str, Any]:
    try:
        return service.dispatch("news", body.model_dump())
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=str(exc)) from exc


@app.post("/recommend/stars")
def recommend_stars(body: StarRecommendRequest) -> dict[str, Any]:
    try:
        return service.dispatch("stars", body.model_dump())
    except Exception as exc:  # noqa: BLE001
        raise HTTPException(status_code=400, detail=str(exc)) from exc
