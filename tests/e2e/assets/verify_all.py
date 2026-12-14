"""Master E2E Verification Runner for TicketFlow Asset Deliverables.

Executes Tiers 1, 2, 3, and 4 in sequence and outputs structured results.
Exit code: 0 on complete pass, 1 on any failure.
"""

import argparse
import sys
import time

try:
    from .config import ASSETS_DIR, DEFAULT_TEAMWORK_DIR, REPO_ROOT
    from .tier1_counts import verify_tier1
    from .tier2_boundaries import verify_tier2
    from .tier3_format_validity import verify_tier3
    from .tier4_integrity_audit import verify_tier4_integrity
except ImportError:
    from config import ASSETS_DIR, DEFAULT_TEAMWORK_DIR, REPO_ROOT
    from tier1_counts import verify_tier1
    from tier2_boundaries import verify_tier2
    from tier3_format_validity import verify_tier3
    from tier4_integrity_audit import verify_tier4_integrity


def _print_errors(errors, verbose: bool) -> None:
    limit = len(errors) if verbose else 5
    for err in errors[:limit]:
        print(f"    - {err}")
    if not verbose and len(errors) > limit:
        print(f"    - ... and {len(errors) - limit} more errors (use --verbose for full list)")


def main() -> None:
    parser = argparse.ArgumentParser(description="TicketFlow Assets E2E Verifier")
    parser.add_argument(
        "--tier",
        choices=["1", "2", "3", "4", "all"],
        default="all",
        help="Specific tier to verify (default: all)",
    )
    parser.add_argument(
        "--assets-dir",
        default=str(ASSETS_DIR),
        help="Path to generated_assets directory",
    )
    parser.add_argument(
        "--repo-root",
        default=str(REPO_ROOT),
        help="Path to repository root for Tier 4 git forensics",
    )
    parser.add_argument(
        "--teamwork-dir",
        default=str(DEFAULT_TEAMWORK_DIR) if DEFAULT_TEAMWORK_DIR.is_dir() else None,
        help="Path to teamwork scratch state directory for Tier 4 audit",
    )
    parser.add_argument(
        "--verbose",
        "-v",
        action="store_true",
        help="Print all error details and Tier 4 forensic check evidence",
    )
    args = parser.parse_args()

    assets_dir = args.assets_dir
    overall_passed = True
    start_time = time.perf_counter()

    print("=" * 72)
    print(" TicketFlow Asset Deliverables E2E Verification Harness")
    print(f" Target Directory: {assets_dir}")
    print("=" * 72)

    # Tier 1: Deliverable Counts & Strict Naming
    if args.tier in ("1", "all"):
        print("\n--- Running Tier 1: Counts & Strict Pattern Matching ---")
        t0 = time.perf_counter()
        r1 = verify_tier1(assets_dir)
        dt1 = time.perf_counter() - t0
        if r1["status"] == "PASS":
            print(
                f" [PASS] Tier 1 ({dt1:.3f}s): {r1['total_files']} files "
                f"(Banners: {r1['banners_count']}, Docs: {r1['documents_count']}, "
                f"Illustrations: {r1['illustrations_count']}, Extra: {r1['extra_count']})"
            )
        else:
            overall_passed = False
            print(f" [FAIL] Tier 1 ({dt1:.3f}s):")
            _print_errors(r1["errors"], args.verbose)

    # Tier 2: Non-Emptiness & Size Bounds
    if args.tier in ("2", "all"):
        print("\n--- Running Tier 2: Non-Emptiness & Size Bounds ---")
        t0 = time.perf_counter()
        r2 = verify_tier2(assets_dir)
        dt2 = time.perf_counter() - t0
        if r2["status"] == "PASS":
            print(
                f" [PASS] Tier 2 ({dt2:.3f}s): {r2['checked_count']} files verified "
                f"non-empty and within bounds. Stats: {r2['stats']}"
            )
        else:
            overall_passed = False
            print(f" [FAIL] Tier 2 ({dt2:.3f}s):")
            _print_errors(r2["errors"], args.verbose)

    # Tier 3: Format Validity & Strict Parsing
    if args.tier in ("3", "all"):
        print("\n--- Running Tier 3: Format Validity & Strict Parsing ---")
        t0 = time.perf_counter()
        r3 = verify_tier3(assets_dir)
        dt3 = time.perf_counter() - t0
        if r3["status"] == "PASS":
            print(
                f" [PASS] Tier 3 ({dt3:.3f}s): {r3['total_passed']} assets validated "
                f"(Banners: {r3['passed_banners']}, Illustrations: {r3['passed_illustrations']}, "
                f"Docs: {r3['passed_documents']})"
            )
        else:
            overall_passed = False
            print(f" [FAIL] Tier 3 ({dt3:.3f}s):")
            _print_errors(r3["errors"], args.verbose)

    # Tier 4: Integrity Forensics Audit (Requirement R4)
    if args.tier in ("4", "all"):
        print("\n--- Running Tier 4: Integrity Forensics Audit (R4) ---")
        t0 = time.perf_counter()
        r4 = verify_tier4_integrity(
            assets_dir=assets_dir,
            repo_root=args.repo_root,
            teamwork_dir=args.teamwork_dir,
        )
        dt4 = time.perf_counter() - t0
        if r4["passed"]:
            print(
                f" [PASS] Tier 4 ({dt4:.3f}s): All 6 R4 integrity forensic checks passed."
            )
        else:
            overall_passed = False
            print(f" [FAIL] Tier 4 ({dt4:.3f}s): Failed checks -> {r4['failures']}")
        if args.verbose or not r4["passed"]:
            for check_key, check_val in r4["details"].items():
                sub_status = "PASS" if check_val["passed"] else "FAIL"
                print(f"    [{sub_status}] {check_key}: {check_val['evidence']}")

    total_time = time.perf_counter() - start_time
    print("\n" + "=" * 72)
    if overall_passed:
        print(f" OVERALL RESULT: ALL TIERS PASSED [Total time: {total_time:.3f}s]")
        print("=" * 72)
        sys.exit(0)
    else:
        print(f" OVERALL RESULT: VERIFICATION FAILED [Total time: {total_time:.3f}s]")
        print("=" * 72)
        sys.exit(1)


if __name__ == "__main__":
    main()
