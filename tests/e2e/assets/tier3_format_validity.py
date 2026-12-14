"""Tier 3: Format Validity, XML ElementTree Parsing, and Strict PDF Parsing/Rendering."""

import logging
import os
import re
import sys
from typing import Any, Dict, List
import xml.etree.ElementTree as ET
import pymupdf
import pypdf

PDF_HEADER_REGEX = re.compile(rb"^%PDF-(1\.[0-7]|2\.0)(?=[\r\n\s]|$)")
STARTXREF_REGEX = re.compile(rb"startxref\s+(\d+)\s+%%EOF\s*$")


class _PypdfWarningCapture(logging.Handler):
    """Captures pypdf warnings such as silent xref repairs."""

    def __init__(self) -> None:
        super().__init__(level=logging.WARNING)
        self.messages: List[str] = []

    def emit(self, record: logging.LogRecord) -> None:
        self.messages.append(self.format(record))

try:
    from .config import (
        ASSETS_DIR,
        BANNER_VIEWBOX,
        EXPECTED_BANNERS,
        EXPECTED_DOCUMENTS,
        EXPECTED_ILLUSTRATIONS,
        ILLUSTRATION_VIEWBOX,
        SVG_NAMESPACE,
    )
except ImportError:
    from config import (
        ASSETS_DIR,
        BANNER_VIEWBOX,
        EXPECTED_BANNERS,
        EXPECTED_DOCUMENTS,
        EXPECTED_ILLUSTRATIONS,
        ILLUSTRATION_VIEWBOX,
        SVG_NAMESPACE,
    )


def _validate_svg(fpath: str, expected_viewbox: str) -> None:
    fname = os.path.basename(fpath)
    try:
        tree = ET.parse(fpath)
    except ET.ParseError as exc:
        raise AssertionError(f"XML ParseError in {fname}: {exc}") from exc

    root = tree.getroot()
    tag = root.tag
    local_tag = tag.split("}")[-1] if "}" in tag else tag
    if local_tag != "svg":
        raise AssertionError(f"Root tag must be <svg>, got <{local_tag}> in {fname}")

    if tag.startswith("{"):
        ns = tag[1 : tag.find("}")]
        if ns != SVG_NAMESPACE:
            raise AssertionError(
                f"Invalid namespace '{ns}' in {fname}, expected '{SVG_NAMESPACE}'"
            )
    elif root.attrib.get("xmlns") != SVG_NAMESPACE:
        raise AssertionError(f"Missing xmlns='{SVG_NAMESPACE}' in {fname}")

    viewbox = root.attrib.get("viewBox")
    if viewbox != expected_viewbox:
        raise AssertionError(
            f"viewBox mismatch in {fname}: expected '{expected_viewbox}', got '{viewbox}'"
        )

    if len(list(root)) < 2:
        raise AssertionError(f"SVG has fewer than 2 child elements in {fname}")


def _validate_xref_table(raw: bytes, xref_offset: int, fname: str) -> None:
    """Validate byte-exact xref header and every active object's byte offset."""
    if xref_offset < 0 or xref_offset + 4 > len(raw):
        raise AssertionError(
            f"PDF startxref offset {xref_offset} out of bounds in {fname}"
        )
    if raw[xref_offset : xref_offset + 4] != b"xref":
        raise AssertionError(
            f"PDF startxref offset {xref_offset} does not point to 'xref' "
            f"(got {raw[xref_offset:xref_offset + 12]!r}) in {fname}"
        )

    pos = xref_offset + 4
    while pos < len(raw) and raw[pos : pos + 1] in b" \t\r\n":
        pos += 1

    while pos < len(raw) and not raw[pos : pos + 7] == b"trailer":
        nl = raw.find(b"\n", pos)
        if nl == -1:
            raise AssertionError(f"Malformed xref subsection in {fname}")
        header_line = raw[pos:nl].strip()
        pos = nl + 1
        parts = header_line.split()
        if len(parts) != 2 or not parts[0].isdigit() or not parts[1].isdigit():
            raise AssertionError(
                f"Malformed xref subsection header {header_line!r} in {fname}"
            )
        start_id, count = int(parts[0]), int(parts[1])
        for obj_idx in range(count):
            nl = raw.find(b"\n", pos)
            if nl == -1:
                raise AssertionError(f"Truncated xref entry in {fname}")
            entry = raw[pos:nl].rstrip(b"\r")
            pos = nl + 1
            eparts = entry.split()
            if len(eparts) < 3 or not eparts[0].isdigit() or not eparts[1].isdigit():
                raise AssertionError(
                    f"Malformed xref entry {entry!r} in {fname}"
                )
            if eparts[2] == b"n":
                obj_off = int(eparts[0])
                expected_prefix = f"{start_id + obj_idx} {int(eparts[1])} obj".encode(
                    "ascii"
                )
                if raw[obj_off : obj_off + len(expected_prefix)] != expected_prefix:
                    raise AssertionError(
                        f"Broken xref entry for object {start_id + obj_idx} at byte "
                        f"{obj_off} (got {raw[obj_off:obj_off + 24]!r}) in {fname}"
                    )
        while pos < len(raw) and raw[pos : pos + 1] in b" \t\r\n":
            pos += 1


def _validate_pdf(fpath: str) -> None:
    fname = os.path.basename(fpath)

    # 1. Strict Header / Trailing %%EOF / Byte-exact startxref & xref table check
    with open(fpath, "rb") as fp:
        raw = fp.read()
    if not PDF_HEADER_REGEX.match(raw):
        raise AssertionError(
            f"PDF missing valid %PDF-(1.0..1.7|2.0) header in {fname}"
        )
    if not raw.rstrip().endswith(b"%%EOF"):
        raise AssertionError(
            f"PDF does not end with %%EOF (trailing bytes detected) in {fname}"
        )
    sx_match = STARTXREF_REGEX.search(raw)
    if not sx_match:
        raise AssertionError(
            f"PDF missing valid 'startxref <offset> %%EOF' trailer in {fname}"
        )
    xref_offset = int(sx_match.group(1))
    _validate_xref_table(raw, xref_offset, fname)

    # 2. Strict AST parse with pypdf (capturing silent xref-repair warnings, all pages)
    pypdf_logger = logging.getLogger("pypdf")
    warn_handler = _PypdfWarningCapture()
    pypdf_logger.addHandler(warn_handler)
    try:
        reader = pypdf.PdfReader(fpath, strict=True)
        if len(reader.pages) < 1:
            raise AssertionError(f"PDF has 0 pages in {fname}")
        for page_idx, page in enumerate(reader.pages):
            if page.mediabox is None:
                raise AssertionError(
                    f"PDF missing MediaBox on page {page_idx} in {fname}"
                )
            if float(page.mediabox.width) <= 0 or float(page.mediabox.height) <= 0:
                raise AssertionError(
                    f"PDF invalid MediaBox dimensions ({page.mediabox}) on page {page_idx} in {fname}"
                )
            _ = page.extract_text()
        if warn_handler.messages:
            joined = "; ".join(warn_handler.messages)
            raise AssertionError(
                f"pypdf emitted structural warnings for {fname}: {joined}"
            )
    except AssertionError:
        raise
    except Exception as exc:
        raise AssertionError(f"pypdf strict AST failed for {fname}: {exc}") from exc
    finally:
        pypdf_logger.removeHandler(warn_handler)

    # 3. Rendering, xref-repair, all-page validation, and zero MuPDF warnings check
    pymupdf.TOOLS.mupdf_warnings(reset=True)
    try:
        doc = pymupdf.open(fpath)
        try:
            if doc.page_count < 1:
                raise AssertionError(f"PyMuPDF reports 0 pages in {fname}")
            if doc.is_repaired:
                raise AssertionError(
                    f"PDF required repair by MuPDF (damaged xref/offsets) in {fname}"
                )
            for page_idx in range(doc.page_count):
                page = doc.load_page(page_idx)
                if page.rect.width <= 0 or page.rect.height <= 0:
                    raise AssertionError(
                        f"Invalid page {page_idx} dimensions in {fname}: {page.rect}"
                    )
                pix = page.get_pixmap()
                if pix.width <= 0 or pix.height <= 0 or len(pix.samples) == 0:
                    raise AssertionError(
                        f"Rendered pixmap is empty on page {page_idx} in {fname}"
                    )
        finally:
            doc.close()

        mupdf_warnings = pymupdf.TOOLS.mupdf_warnings(reset=True)
        if mupdf_warnings and mupdf_warnings.strip():
            raise AssertionError(
                f"PyMuPDF emitted parser/render warnings in {fname}: {mupdf_warnings.strip()}"
            )
    except AssertionError:
        pymupdf.TOOLS.mupdf_warnings(reset=True)
        raise
    except Exception as exc:
        pymupdf.TOOLS.mupdf_warnings(reset=True)
        raise AssertionError(f"PyMuPDF rendering failed for {fname}: {exc}") from exc


def verify_tier3(assets_dir=ASSETS_DIR) -> Dict[str, Any]:
    """Validate XML structure of all 400 SVGs and strict AST/rendering of all 200 PDFs."""
    errors: List[str] = []
    passed_banners = 0
    passed_illustrations = 0
    passed_documents = 0
    assets_dir_str = os.fspath(assets_dir)

    if not os.path.isdir(assets_dir_str):
        return {
            "status": "FAIL",
            "passed_banners": 0,
            "passed_illustrations": 0,
            "passed_documents": 0,
            "total_passed": 0,
            "errors": [f"Assets directory does not exist: {assets_dir_str}"],
        }

    # 1. Verify Banners
    for fname in sorted(EXPECTED_BANNERS):
        fpath = os.path.join(assets_dir_str, fname)
        if not os.path.isfile(fpath):
            errors.append(f"Banner missing: {fname}")
            continue
        try:
            _validate_svg(fpath, BANNER_VIEWBOX)
            passed_banners += 1
        except Exception as exc:
            errors.append(str(exc))

    # 2. Verify Illustrations
    for fname in sorted(EXPECTED_ILLUSTRATIONS):
        fpath = os.path.join(assets_dir_str, fname)
        if not os.path.isfile(fpath):
            errors.append(f"Illustration missing: {fname}")
            continue
        try:
            _validate_svg(fpath, ILLUSTRATION_VIEWBOX)
            passed_illustrations += 1
        except Exception as exc:
            errors.append(str(exc))

    # 3. Verify PDFs
    for fname in sorted(EXPECTED_DOCUMENTS):
        fpath = os.path.join(assets_dir_str, fname)
        if not os.path.isfile(fpath):
            errors.append(f"Document missing: {fname}")
            continue
        try:
            _validate_pdf(fpath)
            passed_documents += 1
        except Exception as exc:
            errors.append(str(exc))

    passed = len(errors) == 0
    return {
        "status": "PASS" if passed else "FAIL",
        "passed_banners": passed_banners,
        "passed_illustrations": passed_illustrations,
        "passed_documents": passed_documents,
        "total_passed": passed_banners + passed_illustrations + passed_documents,
        "errors": errors,
    }


if __name__ == "__main__":
    target = sys.argv[1] if len(sys.argv) > 1 else ASSETS_DIR
    res = verify_tier3(target)
    print(f"Tier 3 Result: {res['status']}")
    if res["errors"]:
        for err in res["errors"][:10]:
            print(f"  [ERROR] {err}")
        if len(res["errors"]) > 10:
            print(f"  ... and {len(res['errors']) - 10} more errors.")
        sys.exit(1)
    print(
        f"  All {res['total_passed']} assets passed XML parsing and strict PDF AST & rendering!"
    )
    sys.exit(0)
