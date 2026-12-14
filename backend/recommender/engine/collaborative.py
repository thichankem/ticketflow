"""Vectorized Dual Collaborative Filtering engine (User-Based + Item-Based Cosine)."""

from __future__ import annotations

import math
from typing import Any, Sequence

import numpy as np

from .geo import compute_geo_similarity


def _build_interaction_structures(
    interactions: Sequence[Sequence[Any]],
) -> tuple[
    dict[str, dict[int, float]],
    dict[str, set[int]],
    dict[int, dict[str, Any]],
]:
    """Assemble actor->event weights, purchases map, and popularity counters."""
    matrix: dict[str, dict[int, float]] = {}
    purchases_by_actor: dict[str, set[int]] = {}
    popularity: dict[int, dict[str, Any]] = {}

    for row in interactions:
        if not row or len(row) < 3:
            continue
        actor_key = str(row[0])
        ev_id = int(row[1])
        weight = float(row[2])
        is_purchase = bool(row[3]) if len(row) > 3 else False
        if not actor_key or ev_id <= 0 or weight <= 0.0:
            continue

        actor_vec = matrix.setdefault(actor_key, {})
        if weight > actor_vec.get(ev_id, 0.0):
            actor_vec[ev_id] = weight

        if is_purchase:
            purchases_by_actor.setdefault(actor_key, set()).add(ev_id)

        pop = popularity.get(ev_id)
        if pop is None:
            pop = {"buyers": set(), "viewers": set(), "actors": set(), "total_weight": 0.0}
            popularity[ev_id] = pop
        pop["actors"].add(actor_key)
        if is_purchase:
            pop["buyers"].add(actor_key)
        else:
            pop["viewers"].add(actor_key)
        pop["total_weight"] += weight

    return matrix, purchases_by_actor, popularity


def recommend_collaborative(
    *,
    events: Sequence[dict[str, Any]],
    interactions: Sequence[Sequence[Any]],
    user_id: int | None = None,
    visitor_key: str | None = None,
    current_event_id: int | None = None,
    user_province: str | None = None,
    limit: int = 6,
) -> dict[str, Any]:
    """Run vectorized User-User & Item-Item Cosine Collaborative Filtering."""
    num_limit = max(1, int(limit or 6))
    exclude_id = int(current_event_id) if current_event_id else None
    live_events = [
        ev for ev in events
        if str(ev.get("status", "")).upper() == "LIVE"
        and (exclude_id is None or int(ev["id"]) != exclude_id)
    ]

    matrix, purchases_by_actor, popularity = _build_interaction_structures(interactions)

    target_keys: list[str] = []
    if user_id:
        target_keys.append(f"user:{int(user_id)}")
    if visitor_key:
        target_keys.append(f"guest:{str(visitor_key).strip()[:110]}")
    target_key_set = set(target_keys)

    target_vector: dict[int, float] = {}
    target_purchased: set[int] = set()
    for key in target_keys:
        vec = matrix.get(key)
        if vec:
            for ev_id, w in vec.items():
                if w > target_vector.get(ev_id, 0.0):
                    target_vector[ev_id] = w
        purch = purchases_by_actor.get(key)
        if purch:
            target_purchased.update(purch)

    unseen = [ev for ev in live_events if int(ev["id"]) not in target_purchased]
    effective_candidates = unseen if len(unseen) >= num_limit else live_events
    candidate_ids = [int(ev["id"]) for ev in effective_candidates]
    candidate_id_set = set(candidate_ids)

    user_cf_scores: dict[int, tuple[float, int]] = {}  # ev_id -> (score, matched_neighbors)
    item_cf_scores: dict[int, tuple[float, int]] = {}  # ev_id -> (score, co_occurrence_count)
    matched_neighbor_count = 0

    if target_vector and candidate_ids:
        non_target_actors = [k for k in matrix.keys() if k not in target_key_set]
        if non_target_actors:
            event_id_union: set[int] = set(target_vector.keys()) | candidate_id_set
            for actor_key in non_target_actors:
                event_id_union.update(matrix[actor_key].keys())

            ordered_ev_ids = sorted(event_id_union)
            ev_to_col = {ev_id: col for col, ev_id in enumerate(ordered_ev_ids)}
            n_actors = len(non_target_actors)
            n_events = len(ordered_ev_ids)

            # Actor x Event matrix for non-target actors
            M = np.zeros((n_actors, n_events), dtype=np.float64)
            for r_idx, actor_key in enumerate(non_target_actors):
                for ev_id, w in matrix[actor_key].items():
                    M[r_idx, ev_to_col[ev_id]] = w

            t_vec = np.zeros((n_events,), dtype=np.float64)
            for ev_id, w in target_vector.items():
                t_vec[ev_to_col[ev_id]] = w
            t_norm = float(np.linalg.norm(t_vec))

            # 1. User-Based CF (Cosine similarity with significance weighting)
            if t_norm > 0.0:
                row_norms = np.linalg.norm(M, axis=1)
                dots = M @ t_vec
                t_mask = (t_vec > 0.0).astype(np.float64)
                shared_counts = (M > 0.0).astype(np.float64) @ t_mask
                denom = row_norms * t_norm

                valid = (shared_counts > 0.0) & (dots > 0.0) & (denom > 0.0)
                sims = np.zeros((n_actors,), dtype=np.float64)
                sims[valid] = (dots[valid] / denom[valid]) * np.minimum(1.0, shared_counts[valid] / 2.0)

                pos_idx = np.flatnonzero(sims > 0.0)
                if pos_idx.size > 0:
                    sorted_idx = pos_idx[np.argsort(-sims[pos_idx])][:25]
                    matched_neighbor_count = int(sorted_idx.size)

                    top_sims = sims[sorted_idx]
                    top_M = M[sorted_idx]
                    cand_cols = [ev_to_col[cid] for cid in candidate_ids]
                    cand_sub = top_M[:, cand_cols]  # shape: (k, n_cand)
                    presence = cand_sub > 0.0

                    weighted_sum = top_sims @ cand_sub
                    sim_sum = top_sims @ presence.astype(np.float64)
                    neighbor_cnt = np.sum(presence, axis=0)

                    for pos, cid in enumerate(candidate_ids):
                        s_sum = float(sim_sum[pos])
                        cnt = int(neighbor_cnt[pos])
                        if s_sum > 0.0 and cnt > 0:
                            pred = (float(weighted_sum[pos]) / s_sum) * (1.0 + 0.2 * math.log1p(cnt))
                            user_cf_scores[cid] = (pred, cnt)

            # 2. Item-Based CF (Item-Item Cosine over non-target actors)
            hist_ids = sorted(target_vector.keys())
            hist_cols = [ev_to_col[hid] for hid in hist_ids]
            cand_cols = [ev_to_col[cid] for cid in candidate_ids]

            H = M[:, hist_cols]  # shape: (n_actors, n_hist)
            C = M[:, cand_cols]  # shape: (n_actors, n_cand)
            h_norms = np.linalg.norm(H, axis=0)
            c_norms = np.linalg.norm(C, axis=0)

            item_dots = H.T @ C  # shape: (n_hist, n_cand)
            shared_users_mat = (H > 0.0).astype(np.float64).T @ (C > 0.0).astype(np.float64)
            hist_weights = np.array([target_vector[hid] for hid in hist_ids], dtype=np.float64)

            for c_pos, cid in enumerate(candidate_ids):
                cn = float(c_norms[c_pos])
                if cn == 0.0:
                    continue
                weighted_total = 0.0
                sim_total = 0.0
                co_count = 0

                for h_pos, hid in enumerate(hist_ids):
                    if hid == cid:
                        continue
                    hn = float(h_norms[h_pos])
                    shared_u = int(shared_users_mat[h_pos, c_pos])
                    dot_hc = float(item_dots[h_pos, c_pos])
                    if hn > 0.0 and shared_u > 0 and dot_hc > 0.0:
                        item_sim = (dot_hc / (hn * cn)) * min(1.0, shared_u / 2.0)
                        weighted_total += item_sim * float(hist_weights[h_pos])
                        sim_total += item_sim
                        co_count += shared_u

                if sim_total > 0.0:
                    item_cf_scores[cid] = (weighted_total / sim_total, co_count)

    scored: list[dict[str, Any]] = []
    for ev in effective_candidates:
        ev_id = int(ev["id"])
        u_score, u_neighbors = user_cf_scores.get(ev_id, (0.0, 0))
        i_score, i_co_count = item_cf_scores.get(ev_id, (0.0, 0))
        pop = popularity.get(ev_id) or {"buyers": set(), "viewers": set(), "actors": set(), "total_weight": 0.0}

        combined_cf_raw = 0.7 * u_score + 0.3 * i_score
        is_already_interacted = ev_id in target_vector
        novelty_factor = 0.35 if is_already_interacted else 1.0
        cf_final_raw = combined_cf_raw * novelty_factor

        pop_score = (
            len(pop["buyers"]) * 5.0
            + len(pop["viewers"]) * 1.5
            + math.log1p(float(pop["total_weight"]))
        )

        cand_loc = ev.get("province") or ev.get("location")
        geo_sim, distance_info = (
            compute_geo_similarity(user_province, cand_loc) if user_province else (0.0, None)
        )

        has_cf_signal = cf_final_raw > 0.0
        if has_cf_signal:
            normalized_score = min(99.0, round(45.0 + cf_final_raw * 11.0, 2))
        else:
            normalized_score = round(min(44.0, 10.0 + pop_score * 1.8) + geo_sim * 6.0, 2)

        reasons: list[str] = []
        if u_neighbors > 0 and not is_already_interacted:
            reasons.append(f"Người dùng có sở thích tương đồng đã quan tâm ({u_neighbors} hồ sơ)")
        if i_co_count > 0 and not is_already_interacted:
            reasons.append("Thường được quan tâm cùng các sự kiện bạn đã xem/đặt")
        if not reasons:
            actor_cnt = len(pop["actors"])
            if actor_cnt > 0:
                reasons.append(f"Được {actor_cnt} người dùng quan tâm và đặt vé")
            else:
                reasons.append("Sự kiện nổi bật đang mở bán")
            if geo_sim >= 0.6 and distance_info:
                reasons.append(
                    "Tại khu vực của bạn" if distance_info.get("is_same_province") else "Gần khu vực của bạn"
                )

        scored.append({
            "id": ev_id,
            "recommendation_algorithm": "COLLABORATIVE_FILTERING",
            "recommendation_strategy": "collaborative_filtering" if has_cf_signal else "collaborative_popularity_fallback",
            "recommendation_score": normalized_score,
            "recommendation_reasons": reasons,
            "distance_info": distance_info,
            "cf_metrics": {
                "user_cf_score": round(u_score, 3),
                "item_cf_score": round(i_score, 3),
                "matched_neighbors": u_neighbors,
                "co_occurrence_count": i_co_count,
                "popularity_users": len(pop["actors"]),
                "is_novel": not is_already_interacted,
            },
        })

    scored.sort(
        key=lambda item: (
            -(1 if item["recommendation_strategy"] == "collaborative_filtering" else 0),
            -float(item["recommendation_score"]),
            int(item["id"]),
        )
    )

    results = scored[:num_limit]
    has_any_cf = any(r["recommendation_strategy"] == "collaborative_filtering" for r in results)

    return {
        "items": results,
        "meta": {
            "algorithm": "COLLABORATIVE_FILTERING",
            "strategy_used": "user_and_item_collaborative_filtering" if has_any_cf else "collaborative_popularity_fallback",
            "target_interactions_count": len(target_vector),
            "matched_neighbor_count": matched_neighbor_count,
            "engine": "python",
        },
    }
