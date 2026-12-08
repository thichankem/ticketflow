"""E2E verification suite for TicketFlow generated asset deliverables."""

from .config import (
    ALL_EXPECTED,
    ASSETS_DIR,
    BANNER_COUNT,
    BANNER_VIEWBOX,
    DOCUMENT_COUNT,
    EXPECTED_BANNERS,
    EXPECTED_DOCUMENTS,
    EXPECTED_ILLUSTRATIONS,
    ILLUSTRATION_COUNT,
    ILLUSTRATION_VIEWBOX,
    REPO_ROOT,
    TOTAL_COUNT,
)
from .tier1_counts import verify_tier1
from .tier2_boundaries import verify_tier2
from .tier3_format_validity import verify_tier3
from .tier4_integrity_audit import Tier4IntegrityAuditor, verify_tier4_integrity

__all__ = [
    "ALL_EXPECTED",
    "ASSETS_DIR",
    "BANNER_COUNT",
    "BANNER_VIEWBOX",
    "DOCUMENT_COUNT",
    "EXPECTED_BANNERS",
    "EXPECTED_DOCUMENTS",
    "EXPECTED_ILLUSTRATIONS",
    "ILLUSTRATION_COUNT",
    "ILLUSTRATION_VIEWBOX",
    "REPO_ROOT",
    "TOTAL_COUNT",
    "Tier4IntegrityAuditor",
    "verify_tier1",
    "verify_tier2",
    "verify_tier3",
    "verify_tier4_integrity",
]
