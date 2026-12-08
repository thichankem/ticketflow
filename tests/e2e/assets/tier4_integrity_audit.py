"""
Tier 4: Integrity Forensics Audit (Requirement R4).

Opaque-box forensic verification ensuring all 600 deliverables were authored
directly via agent write_file actions without using external generator scripts.
"""

import os
import re
import subprocess
import sys
import zlib
from typing import Any, Dict, List, Optional, Tuple
import pypdf

try:
    from .config import (
        ASSETS_DIR,
        BANNED_EXTENSIONS,
        BANNED_PDF_SIGNATURES,
        BANNED_SVG_SIGNATURES,
        DEFAULT_TEAMWORK_DIR,
        REPO_ROOT,
        VALID_FILENAME_REGEX,
    )
except ImportError:
    from config import (
        ASSETS_DIR,
        BANNED_EXTENSIONS,
        BANNED_PDF_SIGNATURES,
        BANNED_SVG_SIGNATURES,
        DEFAULT_TEAMWORK_DIR,
        REPO_ROOT,
        VALID_FILENAME_REGEX,
    )


class Tier4IntegrityAuditor:
    """Performs 6 forensic checks verifying Requirement R4 (no-script generation)."""

    BANNED_PDF_SIGNATURES = BANNED_PDF_SIGNATURES
    BANNED_SVG_SIGNATURES = BANNED_SVG_SIGNATURES
    VALID_FILENAME_REGEX = VALID_FILENAME_REGEX
    BANNED_EXTENSIONS = BANNED_EXTENSIONS

    def __init__(
        self,
        assets_dir: str,
        repo_root: str,
        teamwork_dir: Optional[str] = None,
    ):
        self.assets_dir = os.path.abspath(os.fspath(assets_dir))
        self.repo_root = os.path.abspath(os.fspath(repo_root))
        self.teamwork_dir = (
            os.path.abspath(os.fspath(teamwork_dir)) if teamwork_dir else None
        )

    def check_assets_directory_cleanliness(self) -> Tuple[bool, Dict[str, Any]]:
        """Check 1: Ensure generated_assets contains only valid assets and no scripts."""
        if not os.path.isdir(self.assets_dir):
            return False, {"error": f"Directory not found: {self.assets_dir}"}

        files = os.listdir(self.assets_dir)
        unexpected_files: List[str] = []
        banned_script_files: List[str] = []

        for fname in files:
            fpath = os.path.join(self.assets_dir, fname)
            if not os.path.isfile(fpath) or not self.VALID_FILENAME_REGEX.match(fname):
                unexpected_files.append(fname)
            ext = os.path.splitext(fname)[1].lower()
            if ext in self.BANNED_EXTENSIONS:
                banned_script_files.append(fname)

        passed = (len(unexpected_files) == 0) and (len(banned_script_files) == 0)
        return passed, {
            "total_files": len(files),
            "unexpected_files": unexpected_files[:20],
            "banned_script_files": banned_script_files[:20],
        }

    SVG_GENERATOR_ATTR_REGEX = re.compile(rb'generator\s*=\s*[\'"]', re.IGNORECASE)
    PDF_STREAM_REGEX = re.compile(rb"stream\r?\n(.*?)\r?\nendstream", re.DOTALL)
    PDF_HEX_REGEX = re.compile(rb"<([0-9a-fA-F\s]{8,})>")
    GENERATOR_SCRIPT_PATTERN = re.compile(
        r"(?:^|[_\-/\\])(gen|generate|create|make|batch|build|render|export)"
        r".*(asset|banner|pdf|doc|illustration|svg|image|file)"
        r".*\.(py|js|ts|mjs|cjs|sh|ps1|bat|cmd|vbs)$",
        re.IGNORECASE,
    )

    def _extract_pdf_searchable_chunks(self, fpath: str, raw_bytes: bytes) -> List[bytes]:
        """Extract raw, decompressed FlateDecode, hex-decoded, UTF-16, and metadata bytes."""
        chunks: List[bytes] = [raw_bytes.lower()]

        # Decompress raw PDF stream blocks (catches FlateDecode-compressed signatures)
        for match in self.PDF_STREAM_REGEX.finditer(raw_bytes):
            stream_data = match.group(1)
            for candidate in (stream_data, stream_data.strip()):
                try:
                    decompressed = zlib.decompress(candidate)
                    chunks.append(decompressed.lower())
                    break
                except Exception:
                    continue

        # Decode hex strings (ASCII and UTF-16BE)
        for match in self.PDF_HEX_REGEX.finditer(raw_bytes):
            hex_clean = re.sub(rb"\s+", b"", match.group(1))
            if len(hex_clean) % 2 == 1:
                hex_clean = hex_clean[:-1]
            try:
                decoded = bytes.fromhex(hex_clean.decode("ascii"))
                chunks.append(decoded.lower())
                if decoded.startswith(b"\xfe\xff"):
                    chunks.append(
                        decoded[2:].decode("utf-16-be", errors="ignore").lower().encode("utf-8")
                    )
            except Exception:
                continue

        # Decode raw UTF-16BE segments (e.g., (\xfe\xff...))
        idx = 0
        while True:
            bom = raw_bytes.find(b"\xfe\xff", idx)
            if bom == -1:
                break
            end = raw_bytes.find(b")", bom)
            if end == -1:
                end = min(len(raw_bytes), bom + 512)
            segment = raw_bytes[bom + 2 : end]
            try:
                chunks.append(
                    segment.decode("utf-16-be", errors="ignore").lower().encode("utf-8")
                )
            except Exception:
                pass
            idx = bom + 2

        # Parse pypdf metadata if available
        try:
            reader = pypdf.PdfReader(fpath, strict=False)
            if reader.metadata:
                for val in reader.metadata.values():
                    if val is not None:
                        chunks.append(str(val).lower().encode("utf-8", errors="ignore"))
        except Exception:
            pass

        return chunks

    def check_file_generator_signatures(self) -> Tuple[bool, Dict[str, Any]]:
        """Check 2: Scan all assets (case-insensitively + decoded PDF streams/metadata) for generator signatures."""
        if not os.path.isdir(self.assets_dir):
            return False, {"error": "Assets directory missing"}

        files = sorted(os.listdir(self.assets_dir))
        violations: List[Dict[str, str]] = []
        scanned_count = 0

        for fname in files:
            fpath = os.path.join(self.assets_dir, fname)
            if not os.path.isfile(fpath):
                continue

            fname_lower = fname.lower()
            try:
                with open(fpath, "rb") as fp:
                    raw_bytes = fp.read()

                if fname_lower.endswith(".svg"):
                    scanned_count += 1
                    content_lower = raw_bytes.lower()
                    matched_sigs = set()
                    for sig in self.BANNED_SVG_SIGNATURES:
                        if sig.lower() in content_lower:
                            sig_str = sig.decode(errors="ignore")
                            if sig_str not in matched_sigs:
                                matched_sigs.add(sig_str)
                                violations.append({"file": fname, "signature": sig_str})
                    if self.SVG_GENERATOR_ATTR_REGEX.search(raw_bytes) and 'generator="' not in matched_sigs:
                        violations.append({"file": fname, "signature": "generator=<attr>"})
                elif fname_lower.endswith(".pdf"):
                    scanned_count += 1
                    searchable_chunks = self._extract_pdf_searchable_chunks(fpath, raw_bytes)
                    matched_sigs = set()
                    for sig in self.BANNED_PDF_SIGNATURES:
                        sig_lower = sig.lower()
                        if any(sig_lower in chunk for chunk in searchable_chunks):
                            sig_str = sig.decode(errors="ignore")
                            if sig_str not in matched_sigs:
                                matched_sigs.add(sig_str)
                                violations.append({"file": fname, "signature": sig_str})
            except Exception as exc:
                violations.append({"file": fname, "error": str(exc)})

        passed = len(violations) == 0
        return passed, {
            "scanned_files": scanned_count,
            "violations_count": len(violations),
            "violations": violations[:10],
        }

    def check_git_workspace_forensics(self) -> Tuple[bool, Dict[str, Any]]:
        """Check 3: Inspect git working tree, workspace files (including gitignored), and git log."""
        suspect_items: List[Dict[str, str]] = []
        seen_keys = set()

        def _record(source: str, path_str: str) -> None:
            norm = path_str.replace("\\", "/")
            key = (source, norm)
            if key not in seen_keys:
                seen_keys.add(key)
                suspect_items.append({"source": source, "path": path_str})

        # 3a. Check Git status with -uall and exact porcelain slicing (never strip() before [3:])
        try:
            res = subprocess.run(
                ["git", "status", "--porcelain", "-uall"],
                cwd=self.repo_root,
                capture_output=True,
                text=True,
                check=True,
                timeout=10,
            )
            for line in res.stdout.splitlines():
                raw_line = line.rstrip("\r\n")
                if not raw_line:
                    continue
                filepath_field = (
                    raw_line[3:].strip() if len(raw_line) > 3 else raw_line.strip()
                )
                candidates = (
                    [p.strip() for p in filepath_field.split(" -> ")]
                    if " -> " in filepath_field
                    else [filepath_field]
                )
                for cand in candidates:
                    cand_clean = cand.strip().strip('"')
                    if self.GENERATOR_SCRIPT_PATTERN.search(cand_clean):
                        _record("git_status", cand_clean)
        except Exception:
            pass

        # 3b. Unconditionally walk the repository workspace (catches .gitignore'd folders like tmp/ or playground/)
        for root, dirs, fnames in os.walk(self.repo_root):
            dirs[:] = [d for d in dirs if d not in (".git", "node_modules")]
            for fn in fnames:
                rel_path = os.path.relpath(os.path.join(root, fn), self.repo_root)
                if self.GENERATOR_SCRIPT_PATTERN.search(rel_path):
                    _record("fs_scan", rel_path)

        # 3c. Check recent Git log (last 20 commits)
        try:
            log_res = subprocess.run(
                ["git", "log", "-n", "20", "--name-only", "--oneline"],
                cwd=self.repo_root,
                capture_output=True,
                text=True,
                check=True,
                timeout=10,
            )
            for line in log_res.stdout.splitlines():
                stripped = line.strip()
                if stripped and self.GENERATOR_SCRIPT_PATTERN.search(stripped):
                    _record("git_log", stripped)
        except Exception:
            pass

        passed = len(suspect_items) == 0
        return passed, {
            "suspect_scripts_found": len(suspect_items),
            "suspect_items": suspect_items,
        }

    def check_shell_history(self) -> Tuple[bool, Dict[str, Any]]:
        """Check 4: Audit all accessible host shell history files for banned asset generation commands."""
        history_candidates = [
            os.path.expandvars(
                r"%APPDATA%\Microsoft\Windows\PowerShell\PSReadLine\ConsoleHost_history.txt"
            ),
            os.path.expanduser("~/.bash_history"),
            os.path.expanduser("~/.zsh_history"),
        ]

        found_histories = [cand for cand in history_candidates if os.path.isfile(cand)]
        if not found_histories:
            return True, {
                "status": "SKIPPED",
                "reason": "No host shell history file accessible",
            }

        runner_or_sink_re = re.compile(
            r"\b(python|python3|py|node|bash|pwsh|powershell|foreach-object|set-content|out-file|add-content|new-item)\b|\bfor\s+",
            re.IGNORECASE,
        )
        verification_script_re = re.compile(
            r"(verify_all\.py|tier[1-4]_[a-z0-9_]+\.py|\bpytest\b|\bunittest\b)",
            re.IGNORECASE,
        )
        readonly_shell_re = re.compile(
            r"\b(get-childitem|gci|measure-object|select-string|get-content|test-path|ls|dir|wc)\b",
            re.IGNORECASE,
        )
        write_sink_re = re.compile(
            r"\b(set-content|out-file|add-content|new-item|open\(|write|pypdf|pymupdf|fitz|reportlab|weasyprint|cairo)\b|>>?",
            re.IGNORECASE,
        )
        inline_python_re = re.compile(r"\b(python|python3|py)\s+-c\b", re.IGNORECASE)
        readonly_python_re = re.compile(
            r"\b(listdir|scandir|getsize|getmtime|isfile|isdir|exists|len\()\b",
            re.IGNORECASE,
        )

        suspect_commands: List[str] = []
        readable_histories: List[str] = []

        for hist_path in found_histories:
            try:
                with open(hist_path, "r", encoding="utf-8", errors="ignore") as fp:
                    lines = fp.readlines()[-300:]
                readable_histories.append(hist_path)
            except Exception:
                continue

            for cmd in lines:
                cmd_stripped = cmd.strip()
                cmd_lower = cmd_stripped.lower()
                if "generated_assets" not in cmd_lower:
                    continue
                if not runner_or_sink_re.search(cmd_lower):
                    continue
                if verification_script_re.search(cmd_lower):
                    continue
                if readonly_shell_re.search(cmd_lower) and not write_sink_re.search(cmd_lower):
                    continue
                if (
                    inline_python_re.search(cmd_lower)
                    and readonly_python_re.search(cmd_lower)
                    and not write_sink_re.search(cmd_lower)
                ):
                    continue
                suspect_commands.append(cmd_stripped)

        if not readable_histories:
            return True, {
                "status": "SKIPPED",
                "reason": "Shell history files found but unreadable",
            }

        passed = len(suspect_commands) == 0
        return passed, {
            "history_file": readable_histories[0],
            "history_files": readable_histories,
            "suspect_commands_count": len(suspect_commands),
            "suspect_commands": suspect_commands,
        }

    def check_scratch_state_audit(self) -> Tuple[bool, Dict[str, Any]]:
        """Check 5: Audit agent state folders for zero executable generator scripts."""
        if not self.teamwork_dir or not os.path.isdir(self.teamwork_dir):
            return True, {
                "status": "SKIPPED",
                "reason": "Teamwork scratch directory not specified or missing",
            }

        executable_scripts_in_state: List[str] = []
        worker_dirs: List[str] = []
        banned_script_exts = self.BANNED_EXTENSIONS - {".tmp"}

        for root, dirs, files in os.walk(self.teamwork_dir):
            for dname in dirs:
                if dname.startswith("worker_"):
                    worker_dirs.append(dname)
            for fname in files:
                ext = os.path.splitext(fname)[1].lower()
                if ext in banned_script_exts:
                    executable_scripts_in_state.append(os.path.join(root, fname))

        passed = len(executable_scripts_in_state) == 0
        return passed, {
            "worker_directories_count": len(worker_dirs),
            "executable_scripts_in_state": executable_scripts_in_state,
        }

    def check_timestamp_distribution(self) -> Tuple[bool, Dict[str, Any]]:
        """Check 6: Analyze overall span and local burst density to detect script execution."""
        if not os.path.isdir(self.assets_dir):
            return False, {"error": "Assets directory missing"}

        files = [
            os.path.join(self.assets_dir, fname)
            for fname in os.listdir(self.assets_dir)
            if os.path.isfile(os.path.join(self.assets_dir, fname))
        ]
        if len(files) < 10:
            return True, {
                "status": "IN_PROGRESS",
                "files_count": len(files),
                "note": "Insufficient files to evaluate burst distribution",
            }

        mtimes = sorted(os.path.getmtime(fpath) for fpath in files)
        span_seconds = mtimes[-1] - mtimes[0]
        avg_interval = span_seconds / max(len(mtimes) - 1, 1)
        deltas = [mtimes[i + 1] - mtimes[i] for i in range(len(mtimes) - 1)]
        median_delta = sorted(deltas)[len(deltas) // 2]

        # Sliding 2.0-second window max file count for local burst density
        left = 0
        max_files_in_2s = 0
        for right in range(len(mtimes)):
            while mtimes[right] - mtimes[left] > 2.0:
                left += 1
            window_count = right - left + 1
            if window_count > max_files_in_2s:
                max_files_in_2s = window_count
        burst_ratio_2s = max_files_in_2s / len(mtimes)

        is_overall_burst = len(files) >= 20 and span_seconds < 2.0
        is_density_burst = len(files) >= 20 and burst_ratio_2s >= 0.90
        is_window_burst = max_files_in_2s >= 50 and median_delta < 0.01
        is_script_burst = is_overall_burst or is_density_burst or is_window_burst
        passed = not is_script_burst

        return passed, {
            "total_files": len(files),
            "time_span_seconds": round(span_seconds, 2),
            "time_span_minutes": round(span_seconds / 60.0, 2),
            "avg_seconds_per_file": round(avg_interval, 2),
            "median_delta_seconds": round(median_delta, 4),
            "max_files_in_2s_window": max_files_in_2s,
            "burst_ratio_2s": round(burst_ratio_2s, 4),
            "is_script_burst": is_script_burst,
        }

    def run_all_checks(self) -> Dict[str, Any]:
        """Run all 6 forensic checks and return structured PASS/FAIL evidence."""
        results: Dict[str, Dict[str, Any]] = {}
        all_passed = True
        failures: List[str] = []
        errors: List[str] = []

        checks = [
            ("check1_directory_cleanliness", self.check_assets_directory_cleanliness),
            ("check2_generator_signatures", self.check_file_generator_signatures),
            ("check3_git_workspace_forensics", self.check_git_workspace_forensics),
            ("check4_shell_history", self.check_shell_history),
            ("check5_scratch_state_audit", self.check_scratch_state_audit),
            ("check6_timestamp_distribution", self.check_timestamp_distribution),
        ]

        for check_name, check_fn in checks:
            passed, evidence = check_fn()
            results[check_name] = {"passed": passed, "evidence": evidence}
            if not passed:
                all_passed = False
                failures.append(check_name)
                errors.append(f"{check_name} failed: {evidence}")

        return {
            "tier": 4,
            "name": "Integrity Forensics Audit (Requirement R4)",
            "status": "PASS" if all_passed else "FAIL",
            "passed": all_passed,
            "failures": failures,
            "errors": errors,
            "details": results,
        }


def verify_tier4_integrity(
    assets_dir=ASSETS_DIR,
    repo_root=REPO_ROOT,
    teamwork_dir: Optional[str] = None,
) -> Dict[str, Any]:
    """Entry point for Tier 4 integrity audit."""
    resolved_teamwork = teamwork_dir
    if resolved_teamwork is None and DEFAULT_TEAMWORK_DIR.is_dir():
        resolved_teamwork = str(DEFAULT_TEAMWORK_DIR)
    auditor = Tier4IntegrityAuditor(
        assets_dir=os.fspath(assets_dir),
        repo_root=os.fspath(repo_root),
        teamwork_dir=os.fspath(resolved_teamwork) if resolved_teamwork else None,
    )
    return auditor.run_all_checks()


if __name__ == "__main__":
    assets_arg = sys.argv[1] if len(sys.argv) > 1 else ASSETS_DIR
    repo_arg = sys.argv[2] if len(sys.argv) > 2 else REPO_ROOT
    teamwork_arg = sys.argv[3] if len(sys.argv) > 3 else None

    result = verify_tier4_integrity(assets_arg, repo_arg, teamwork_arg)
    print(f"Tier 4 Forensics Audit Result: {result['status']}")
    for check_key, check_val in result["details"].items():
        sub_status = "PASS" if check_val["passed"] else "FAIL"
        print(f"  [{sub_status}] {check_key}: {check_val['evidence']}")
    sys.exit(0 if result["passed"] else 1)
