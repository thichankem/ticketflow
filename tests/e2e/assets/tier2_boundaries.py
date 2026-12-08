"""Tier 2: Non-Emptiness (> 0 bytes), Readability, and Size Boundary Verification."""

import os
import sys
from typing import Any, Dict, List

try:
    from .config import (
        ALL_EXPECTED,
        ASSETS_DIR,
        EXPECTED_BANNERS,
        EXPECTED_DOCUMENTS,
        EXPECTED_ILLUSTRATIONS,
        PDF_MAX_BYTES,
        PDF_MIN_BYTES,
        SVG_MAX_BYTES,
        SVG_MIN_BYTES,
    )
except ImportError:
    from config import (
        ALL_EXPECTED,
        ASSETS_DIR,
        EXPECTED_BANNERS,
        EXPECTED_DOCUMENTS,
        EXPECTED_ILLUSTRATIONS,
        PDF_MAX_BYTES,
        PDF_MIN_BYTES,
        SVG_MAX_BYTES,
        SVG_MIN_BYTES,
    )


def verify_tier2(assets_dir=ASSETS_DIR) -> Dict[str, Any]:
    """Verify all 600 expected files exist, are readable, > 0 bytes, and within bounds."""
    errors: List[str] = []
    sizes: Dict[str, int] = {}
    assets_dir_str = os.fspath(assets_dir)

    if not os.path.isdir(assets_dir_str):
        return {
            "status": "FAIL",
            "checked_count": 0,
            "stats": {},
            "errors": [f"Assets directory does not exist: {assets_dir_str}"],
        }

    for fname in sorted(ALL_EXPECTED):
        fpath = os.path.join(assets_dir_str, fname)
        if not os.path.isfile(fpath):
            errors.append(f"File missing for size check: {fname}")
            continue

        try:
            with open(fpath, "rb") as fp:
                first_byte = fp.read(1)
        except OSError as exc:
            errors.append(f"File unreadable ({exc}): {fname}")
            continue

        size = os.path.getsize(fpath)
        sizes[fname] = size

        if size <= 0 or len(first_byte) == 0:
            errors.append(f"File is empty (0 bytes): {fname}")
            continue

        if fname in EXPECTED_BANNERS or fname in EXPECTED_ILLUSTRATIONS:
            if size < SVG_MIN_BYTES:
                errors.append(
                    f"SVG below min threshold ({size} < {SVG_MIN_BYTES} B): {fname}"
                )
            elif size > SVG_MAX_BYTES:
                errors.append(
                    f"SVG exceeds max threshold ({size} > {SVG_MAX_BYTES} B): {fname}"
                )
        elif fname in EXPECTED_DOCUMENTS:
            if size < PDF_MIN_BYTES:
                errors.append(
                    f"PDF below min threshold ({size} < {PDF_MIN_BYTES} B): {fname}"
                )
            elif size > PDF_MAX_BYTES:
                errors.append(
                    f"PDF exceeds max threshold ({size} > {PDF_MAX_BYTES} B): {fname}"
                )

    passed = len(errors) == 0
    stats: Dict[str, Any] = {}
    if sizes:
        vals = list(sizes.values())
        stats = {
            "min_size": min(vals),
            "max_size": max(vals),
            "avg_size": sum(vals) // len(vals),
            "total_size_mb": round(sum(vals) / (1024 * 1024), 2),
        }

    return {
        "status": "PASS" if passed else "FAIL",
        "checked_count": len(sizes),
        "stats": stats,
        "errors": errors,
    }


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else ASSETS_DIR
    res = verify_tier2(target)
    print(f"Tier 2 Result: {res['status']}")
    if res["errors"]:
        for err in res["errors"][:10]:
            print(f"  [ERROR] {err}")
        if len(res["errors"]) > 10:
            print(f"  ... and {len(res['errors']) - 10} more errors.")
        sys.exit(1)
    print(
        f"  Checked {res['checked_count']} files. All > 0 bytes and within bounds. "
        f"Stats: {res['stats']}"
    )
    sys.exit(0)
