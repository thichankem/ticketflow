"""Tier 1: Deliverable Counts and Strict Filename Pattern Verification."""

import os
import sys
from typing import Any, Dict, List

try:
    from .config import (
        ALL_EXPECTED,
        ASSETS_DIR,
        BANNER_COUNT,
        BANNER_REGEX,
        DOCUMENT_COUNT,
        DOCUMENT_REGEX,
        EXPECTED_BANNERS,
        EXPECTED_DOCUMENTS,
        EXPECTED_ILLUSTRATIONS,
        ILLUSTRATION_COUNT,
        ILLUSTRATION_REGEX,
        TOTAL_COUNT,
    )
except ImportError:
    from config import (
        ALL_EXPECTED,
        ASSETS_DIR,
        BANNER_COUNT,
        BANNER_REGEX,
        DOCUMENT_COUNT,
        DOCUMENT_REGEX,
        EXPECTED_BANNERS,
        EXPECTED_DOCUMENTS,
        EXPECTED_ILLUSTRATIONS,
        ILLUSTRATION_COUNT,
        ILLUSTRATION_REGEX,
        TOTAL_COUNT,
    )


def verify_tier1(assets_dir=ASSETS_DIR) -> Dict[str, Any]:
    """Verify exact deliverable counts (200/200/200 = 600) and strict naming."""
    errors: List[str] = []
    assets_dir_str = os.fspath(assets_dir)

    if not os.path.isdir(assets_dir_str):
        return {
            "status": "FAIL",
            "total_files": 0,
            "banners_count": 0,
            "documents_count": 0,
            "illustrations_count": 0,
            "extra_count": 0,
            "extra_files": [],
            "missing_banners_count": BANNER_COUNT,
            "missing_documents_count": DOCUMENT_COUNT,
            "missing_illustrations_count": ILLUSTRATION_COUNT,
            "errors": [f"Assets directory does not exist: {assets_dir_str}"],
        }

    entries = os.listdir(assets_dir_str)
    actual_files = {
        e for e in entries if os.path.isfile(os.path.join(assets_dir_str, e))
    }
    actual_dirs = {
        e for e in entries if os.path.isdir(os.path.join(assets_dir_str, e))
    }
    other_entries = sorted(set(entries) - actual_files - actual_dirs)

    if actual_dirs:
        errors.append(
            f"Unexpected subdirectories found in assets dir: {sorted(actual_dirs)}"
        )

    if other_entries:
        errors.append(
            f"Unexpected non-file/non-dir entries found in assets dir: {other_entries}"
        )

    # Strict regex + canonical set validation (ensures exact case on Windows)
    regex_matched_banners = {
        f for f in actual_files if BANNER_REGEX.match(f) and f in EXPECTED_BANNERS
    }
    regex_matched_docs = {
        f for f in actual_files if DOCUMENT_REGEX.match(f) and f in EXPECTED_DOCUMENTS
    }
    regex_matched_illustrations = {
        f
        for f in actual_files
        if ILLUSTRATION_REGEX.match(f) and f in EXPECTED_ILLUSTRATIONS
    }

    missing_banners = sorted(EXPECTED_BANNERS - regex_matched_banners)
    missing_docs = sorted(EXPECTED_DOCUMENTS - regex_matched_docs)
    missing_illustrations = sorted(EXPECTED_ILLUSTRATIONS - regex_matched_illustrations)

    if len(regex_matched_banners) != BANNER_COUNT:
        errors.append(
            f"Banners count mismatch: expected {BANNER_COUNT}, "
            f"found {len(regex_matched_banners)}. Missing sample: {missing_banners[:5]}"
        )

    if len(regex_matched_docs) != DOCUMENT_COUNT:
        errors.append(
            f"Documents count mismatch: expected {DOCUMENT_COUNT}, "
            f"found {len(regex_matched_docs)}. Missing sample: {missing_docs[:5]}"
        )

    if len(regex_matched_illustrations) != ILLUSTRATION_COUNT:
        errors.append(
            f"Illustrations count mismatch: expected {ILLUSTRATION_COUNT}, "
            f"found {len(regex_matched_illustrations)}. Missing sample: {missing_illustrations[:5]}"
        )

    extra_files = sorted(actual_files - ALL_EXPECTED)
    if extra_files:
        errors.append(
            f"Unexpected extra files found ({len(extra_files)}): {extra_files[:10]}"
        )

    if len(actual_files) != TOTAL_COUNT:
        errors.append(
            f"Total file count mismatch: expected {TOTAL_COUNT}, got {len(actual_files)}"
        )

    passed = len(errors) == 0
    return {
        "status": "PASS" if passed else "FAIL",
        "total_files": len(actual_files),
        "banners_count": len(regex_matched_banners),
        "documents_count": len(regex_matched_docs),
        "illustrations_count": len(regex_matched_illustrations),
        "extra_count": len(extra_files),
        "extra_files": extra_files,
        "missing_banners_count": len(missing_banners),
        "missing_documents_count": len(missing_docs),
        "missing_illustrations_count": len(missing_illustrations),
        "errors": errors,
    }


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else ASSETS_DIR
    res = verify_tier1(target)
    print(f"Tier 1 Result: {res['status']}")
    if res["errors"]:
        for err in res["errors"]:
            print(f"  [ERROR] {err}")
        sys.exit(1)
    print(
        f"  All {res['total_files']} files matched canonical counts and strict naming "
        f"(Banners: {res['banners_count']}, Docs: {res['documents_count']}, "
        f"Illustrations: {res['illustrations_count']})."
    )
    sys.exit(0)
