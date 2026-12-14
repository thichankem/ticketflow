"""Comprehensive unit & integration tests for TicketFlow Python Recommender."""

from __future__ import annotations

import json
import subprocess
import sys
from pathlib import Path

from fastapi.testclient import TestClient

RECOMMENDER_ROOT = Path(__file__).resolve().parents[1]
if str(RECOMMENDER_ROOT) not in sys.path:
    sys.path.insert(0, str(RECOMMENDER_ROOT))

from engine import RecommenderService  # noqa: E402
from engine.geo import calculate_distance, compute_geo_similarity, find_province  # noqa: E402
from engine.text import TfidfCorpus, jaccard_similarity, tokenize_text  # noqa: E402
from main import app  # noqa: E402


def test_text_normalization_and_tfidf_cosine() -> None:
    tokens = tokenize_text("<p>Hội thảo Công nghệ AI &amp; Cloud Computing 2026!</p>")
    assert {"cong", "nghe", "ai", "cloud"}.issubset(set(tokens))

    docs = [
        {"title": "Vietnam Tech AI Cloud Summit", "tags": ["TECH", "AI", "Cloud"]},
        {"title": "Hanoi AI and Cloud Expo", "tags": ["TECH", "AI"]},
        {"title": "Saigon Indie Jazz Acoustic Night", "tags": ["MUSIC", "Jazz"]},
    ]
    corpus = TfidfCorpus.from_documents(
        docs,
        lambda d: [(d["title"], 3.0), (" ".join(d["tags"]), 2.0)],
    )
    sims = corpus.similarity_against_first(top_terms_limit=3)
    sim_tech, matched_tech = sims[0]
    sim_music, _ = sims[1]

    assert sim_tech > sim_music
    assert any(t in matched_tech for t in ("ai", "cloud"))

    jac = jaccard_similarity(
        ["TECH", "AI", "TicketFlow"],
        ["TECH", "Cloud", "TicketFlow"],
        ignore_set={"ticketflow"},
    )
    assert round(jac, 4) == round(1.0 / 3.0, 4)


def test_vietnamese_geo_lookup_and_haversine() -> None:
    hcm = find_province("TPHCM")
    hn = find_province("Hà Nội")
    assert hcm is not None and hcm.code == "HCM"
    assert hn is not None and hn.code == "HN"

    same = calculate_distance("Sài Gòn", "TP. Hồ Chí Minh")
    assert same["is_same_province"] is True
    assert same["distance_km"] == 0

    sim_nearby, _ = compute_geo_similarity("HCM", "Bình Dương")
    assert sim_nearby == 0.6

    sim_far, far_info = compute_geo_similarity("HCM", "HN")
    assert sim_far == 0.0
    assert far_info is not None and far_info["distance_km"] > 1000


def test_collaborative_filtering_and_cold_start() -> None:
    service = RecommenderService()
    events = [
        {"id": 1, "status": "LIVE", "title": "Tech Summit", "category": "TECH", "province": "HCM"},
        {"id": 2, "status": "LIVE", "title": "Cloud Day", "category": "TECH", "province": "HCM"},
        {"id": 3, "status": "LIVE", "title": "AI Workshop", "category": "TECH", "province": "HN"},
        {"id": 4, "status": "LIVE", "title": "Rock Festival", "category": "MUSIC", "province": "DN"},
    ]
    interactions = [
        ["guest:uA", 1, 5.0, True],
        ["guest:uA", 2, 1.0, False],
        ["guest:uB", 1, 5.0, True],
        ["guest:uB", 2, 1.0, False],
        ["guest:uB", 3, 5.0, True],
        ["guest:uC", 4, 1.0, False],
    ]

    res = service.dispatch("events", {
        "events": events,
        "interactions": interactions,
        "visitor_key": "uA",
        "limit": 3,
    })
    assert res["meta"]["algorithm"] == "COLLABORATIVE_FILTERING"
    assert res["meta"]["strategy_used"] == "user_and_item_collaborative_filtering"
    ids = [item["id"] for item in res["items"]]
    assert 1 not in ids  # Already purchased excluded
    top_ev3 = next((item for item in res["items"] if item["id"] == 3), None)
    assert top_ev3 is not None
    assert top_ev3["recommendation_strategy"] == "collaborative_filtering"
    assert top_ev3["cf_metrics"]["matched_neighbors"] >= 1

    # Cold start visitor falls back gracefully to popularity & geo
    cold = service.dispatch("events", {
        "events": events,
        "interactions": interactions,
        "visitor_key": "brand_new_guest",
        "user_province": "TP. Hồ Chí Minh",
        "limit": 3,
    })
    assert cold["meta"]["target_interactions_count"] == 0
    assert len(cold["items"]) == 3
    assert all(i["recommendation_strategy"] == "collaborative_popularity_fallback" for i in cold["items"])


def test_content_based_events_news_stars() -> None:
    service = RecommenderService()
    events = [
        {"id": 1, "status": "LIVE", "title": "Global Tech AI Summit", "category": "TECH", "tags": ["AI", "Cloud"], "province": "HCM", "min_price": 100000},
        {"id": 2, "status": "LIVE", "title": "Saigon Jazz Acoustic", "category": "MUSIC", "tags": ["Jazz", "Live"], "province": "HCM", "min_price": 300000},
        {"id": 3, "status": "LIVE", "title": "Cloud & AI Engineering Forum", "category": "TECH", "tags": ["Cloud", "Dev"], "province": "HN", "min_price": 120000},
    ]
    ev_res = service.dispatch("events", {
        "mode": "content_based",
        "current_event_id": 1,
        "source_event": events[0],
        "events": events,
        "limit": 5,
    })
    assert ev_res["meta"]["algorithm"] == "CONTENT_BASED"
    assert ev_res["items"][0]["id"] == 3
    assert all(i["id"] != 1 for i in ev_res["items"])

    posts = [
        {"id": 10, "title": "Ra mắt Hackathon AI 2026", "summary": "Sân chơi AI lớn nhất", "category": "TECH", "event_id": 1, "event_category": "TECH"},
        {"id": 11, "title": "Hướng dẫn dự Hackathon AI", "summary": "Kinh nghiệm thi AI Cloud", "category": "TECH", "event_id": 1, "event_category": "TECH"},
        {"id": 12, "title": "Lịch diễn Đêm nhạc Jazz", "summary": "Nghệ sĩ khách mời", "category": "MUSIC", "event_id": 2, "event_category": "MUSIC"},
    ]
    news_res = service.dispatch("news", {"source_post": posts[0], "posts": posts, "limit": 2})
    assert news_res["items"][0]["id"] == 11
    assert news_res["meta"]["algorithm"] == "CONTENT_BASED"

    stars = [
        {"id": 1, "name": "Đen Vâu", "genre": "Rap, Hip-hop", "role_type": "ARTIST", "location": "Quảng Ninh", "followers_count": 500},
        {"id": 2, "name": "Suboi", "genre": "Rap, Hip-hop", "role_type": "ARTIST", "location": "TP. Hồ Chí Minh", "followers_count": 400},
        {"id": 3, "name": "TechConf Org", "genre": "AI, Cloud", "role_type": "ORGANIZER", "location": "Hà Nội", "followers_count": 900},
    ]
    star_res = service.dispatch("stars", {"source_star": stars[0], "stars": stars, "limit": 2})
    assert star_res["items"][0]["id"] == 2
    assert star_res["meta"]["algorithm"] == "CONTENT_BASED"


def test_fastapi_endpoints_and_stdio_worker() -> None:
    client = TestClient(app)
    h = client.get("/health")
    assert h.status_code == 200
    assert h.json()["engine"] == "python"

    ev_req = {
        "events": [
            {"id": 1, "status": "LIVE", "title": "Dev Summit", "category": "TECH", "tags": ["Dev"]},
            {"id": 2, "status": "LIVE", "title": "Indie Concert", "category": "MUSIC", "tags": ["Indie"]},
        ],
        "interactions": [["guest:v1", 1, 5.0, True], ["guest:v2", 1, 5.0, True], ["guest:v2", 2, 2.5, False]],
        "visitor_key": "v1",
        "limit": 4,
    }
    res = client.post("/recommend/events", json=ev_req)
    assert res.status_code == 200
    body = res.json()
    assert body["meta"]["engine"] == "python"
    assert body["items"][0]["id"] == 2

    # Stdio NDJSON worker test
    worker_path = RECOMMENDER_ROOT / "worker.py"
    proc = subprocess.Popen(
        [sys.executable, "-u", str(worker_path)],
        stdin=subprocess.PIPE,
        stdout=subprocess.PIPE,
        stderr=subprocess.PIPE,
        text=True,
        encoding="utf-8",
    )
    try:
        ready_line = proc.stdout.readline()
        assert json.loads(ready_line)["ready"] is True

        req_line = json.dumps({"id": "req-1", "action": "events", "payload": ev_req}) + "\n"
        proc.stdin.write(req_line)
        proc.stdin.flush()
        resp_line = proc.stdout.readline()
        resp = json.loads(resp_line)
        assert resp["id"] == "req-1"
        assert resp["ok"] is True
        assert resp["data"]["items"][0]["id"] == 2
    finally:
        proc.terminate()
        proc.wait(timeout=5)
