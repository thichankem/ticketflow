"""Persistent NDJSON stdin/stdout worker for sub-millisecond local Node<->Python IPC."""

from __future__ import annotations

import json
import sys
from pathlib import Path

ROOT_DIR = Path(__file__).resolve().parent
if str(ROOT_DIR) not in sys.path:
    sys.path.insert(0, str(ROOT_DIR))

from engine import RecommenderService  # noqa: E402


def _configure_stdio() -> None:
    if hasattr(sys.stdin, "reconfigure"):
        sys.stdin.reconfigure(encoding="utf-8")
    if hasattr(sys.stdout, "reconfigure"):
        sys.stdout.reconfigure(encoding="utf-8", line_buffering=True)


def run_worker() -> None:
    _configure_stdio()
    service = RecommenderService()

    # Signal worker readiness on startup
    sys.stdout.write(json.dumps({"ready": True, "engine": "python"}) + "\n")
    sys.stdout.flush()

    for raw_line in sys.stdin:
        line = raw_line.strip()
        if not line:
            continue

        req_id = None
        try:
            req = json.loads(line)
            req_id = req.get("id")
            action = str(req.get("action") or "")
            payload = req.get("payload") or {}
            result = service.dispatch(action, payload)
            response = {"id": req_id, "ok": True, "data": result}
        except Exception as exc:  # noqa: BLE001
            response = {"id": req_id, "ok": False, "error": str(exc)}

        sys.stdout.write(json.dumps(response, ensure_ascii=False) + "\n")
        sys.stdout.flush()


if __name__ == "__main__":
    run_worker()
