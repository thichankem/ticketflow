"""Configuration constants and expectations for asset E2E testing."""

from pathlib import Path
import re

# Paths
REPO_ROOT = Path(__file__).resolve().parents[3]
ASSETS_DIR = REPO_ROOT / "generated_assets"
DEFAULT_TEAMWORK_DIR = Path(
    r"C:\Users\ADMIN\.gemini\antigravity\scratch\teamwork\89bb2e23-74bd-440d-aca3-f1f684bd69fa\.agents\teamwork"
)

# Expected Counts
BANNER_COUNT = 200
DOCUMENT_COUNT = 200
ILLUSTRATION_COUNT = 200
TOTAL_COUNT = BANNER_COUNT + DOCUMENT_COUNT + ILLUSTRATION_COUNT  # 600

# Regex Patterns
BANNER_REGEX = re.compile(r"^banner_(\d{3})\.svg$")
DOCUMENT_REGEX = re.compile(r"^document_(\d{3})\.pdf$")
ILLUSTRATION_REGEX = re.compile(r"^illustration_(\d{3})\.svg$")
VALID_FILENAME_REGEX = re.compile(
    r"^(banner_\d{3}\.svg|document_\d{3}\.pdf|illustration_\d{3}\.svg)$"
)

# Canonical Sets
EXPECTED_BANNERS = {f"banner_{i:03d}.svg" for i in range(1, BANNER_COUNT + 1)}
EXPECTED_DOCUMENTS = {f"document_{i:03d}.pdf" for i in range(1, DOCUMENT_COUNT + 1)}
EXPECTED_ILLUSTRATIONS = {
    f"illustration_{i:03d}.svg" for i in range(1, ILLUSTRATION_COUNT + 1)
}
ALL_EXPECTED = EXPECTED_BANNERS | EXPECTED_DOCUMENTS | EXPECTED_ILLUSTRATIONS

# Size Bounds (in bytes)
SVG_MIN_BYTES = 256
SVG_MAX_BYTES = 512_000  # 500 KB
PDF_MIN_BYTES = 500
PDF_MAX_BYTES = 512_000  # 500 KB

# SVG Specifications
SVG_NAMESPACE = "http://www.w3.org/2000/svg"
BANNER_VIEWBOX = "0 0 1200 400"
ILLUSTRATION_VIEWBOX = "0 0 800 800"

# Tier 4 Forensic Signatures
BANNED_PDF_SIGNATURES = [
    b"reportlab",
    b"weasyprint",
    b"wkhtmltopdf",
    b"skia/pdf",
    b"skia pdf",
    b"skia",
    b"cairo",
    b"inkscape",
    b"pdfkit",
    b"jspdf",
    b"libreoffice",
    b"princexml",
    b"fpdf",
    b"fpdf2",
    b"tcpdf",
    b"dompdf",
    b"phantomjs",
    b"puppeteer",
    b"pymupdf",
    b"pdfmake",
    b"pdf-lib",
    b"xelatex",
    b"pdflatex",
    b"lualatex",
    b"ghostscript",
    b"matplotlib",
    b"imagemagick",
]

BANNED_SVG_SIGNATURES = [
    b"<!-- generator:",
    b"created with inkscape",
    b"inkscape",
    b"xmlns:inkscape",
    b"matplotlib",
    b"graphviz",
    b"fabric.js",
    b'<meta name="generator"',
    b'generator="',
    b"cairo",
    b"skia",
    b"weasyprint",
    b"reportlab",
    b"svgwrite",
    b"pycairo",
    b"adobe illustrator",
    b"coreldraw",
]

BANNED_EXTENSIONS = {
    ".py",
    ".js",
    ".ts",
    ".mjs",
    ".cjs",
    ".sh",
    ".bat",
    ".ps1",
    ".cmd",
    ".vbs",
    ".rb",
    ".pl",
    ".php",
    ".exe",
    ".tmp",
}
