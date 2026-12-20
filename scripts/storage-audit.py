"""Measure unique Windows file allocations and check a proposed peak increase."""
import argparse
import ctypes
import json
import os
import shutil
import sys
from collections import Counter
from ctypes import wintypes
from pathlib import Path


class StandardInfo(ctypes.Structure):
    _fields_ = [("allocation", ctypes.c_longlong), ("length", ctypes.c_longlong),
                ("links", wintypes.DWORD), ("pending", ctypes.c_byte),
                ("directory", ctypes.c_byte)]


def category(parts):
    if parts[0] == ".git":
        return "git"
    if "node_modules" in parts or parts[0] in {"npm", "cache", "browsers", "playwright", "python"}:
        return "dependencies_tools_caches"
    if "evidence" in parts or parts[0] in {"test-results", "logs", "backups", ".playwright-mcp"}:
        return "evidence_logs_backups"
    if parts[0] in {"builds", "temp"} or ".next" in parts or "dist" in parts:
        return "builds_and_temporary"
    if parts[0] in {"assets", "models", "downloads"} or Path(parts[-1]).suffix.lower() in {".glb", ".gltf", ".png", ".jpg", ".webp", ".ktx2"}:
        return "assets_and_downloads"
    return "source_docs_other"


def measure(roots):
    kernel = ctypes.WinDLL("kernel32", use_last_error=True)
    open_file = kernel.CreateFileW
    open_file.argtypes = [wintypes.LPCWSTR, wintypes.DWORD, wintypes.DWORD,
                          wintypes.LPVOID, wintypes.DWORD, wintypes.DWORD, wintypes.HANDLE]
    open_file.restype = wintypes.HANDLE
    info = kernel.GetFileInformationByHandleEx
    info.argtypes = [wintypes.HANDLE, ctypes.c_int, wintypes.LPVOID, wintypes.DWORD]
    kernel.CloseHandle.argtypes = [wintypes.HANDLE]
    seen = set()
    totals = Counter()
    categories = Counter()
    def fail(error):
        raise error
    # Legacy build trees can exceed MAX_PATH after a verified cross-volume copy.
    extended = [Path("\\\\?\\" + str(root)) for root in roots]
    for root, walk_root in zip(roots, extended):
        for directory, dirs, files in os.walk(walk_root, onerror=fail):
            for name in list(dirs) + files:
                path = Path(directory, name)
                if path.is_symlink() or path.is_junction():
                    if not any(path.resolve().is_relative_to(r) for r in extended):
                        raise ValueError(f"Include linked storage root for {path}")
                    if name in dirs:
                        dirs.remove(name)
                    continue
                if name in dirs:
                    continue
                stat = path.stat()
                key = (stat.st_dev, stat.st_ino)
                if key in seen:
                    continue
                seen.add(key)
                handle = open_file(str(path), 0, 7, None, 3, 0, None)
                if handle == wintypes.HANDLE(-1).value:
                    raise ctypes.WinError(ctypes.get_last_error(), str(path))
                try:
                    data = StandardInfo()
                    if not info(handle, 1, ctypes.byref(data), ctypes.sizeof(data)):
                        raise ctypes.WinError(ctypes.get_last_error(), str(path))
                    parts = path.relative_to(walk_root).parts
                    totals[str(root / parts[0])] += data.allocation
                    categories[category(parts)] += data.allocation
                finally:
                    kernel.CloseHandle(handle)
    return totals, categories


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--extra-root", type=Path, action="append", default=[])
    parser.add_argument("--peak-bytes", type=int, required=True)
    args = parser.parse_args()
    if args.peak_bytes < 0:
        parser.error("Expected nonnegative peak growth in bytes")
    roots = [Path("D:/Projects/PickMyView"), Path("D:/DevStorage/PickMyView"), *args.extra_root]
    # A machine-local inventory keeps shared historical caches in routine preflights.
    inventory = roots[1] / "storage-extra-roots.json"
    if inventory.exists():
        entries = json.loads(inventory.read_text(encoding="utf-8-sig"))
        if not isinstance(entries, list) or not all(isinstance(p, str) and Path(p).is_absolute() for p in entries):
            raise ValueError("Invalid machine-local storage root inventory")
        for entry in entries:
            path = Path(entry)
            try:
                path.lstat()
            except FileNotFoundError:
                print(f"Absent inventory root (zero allocation): {path}", file=sys.stderr)
                continue
            roots.append(path)
    totals, categories = measure(list(dict.fromkeys(p.resolve(strict=True) for p in roots)))
    used = sum(totals.values())
    projected = used + args.peak_bytes
    free = shutil.disk_usage(roots[0]).free
    thresholds = [(48, "stop growth"), (43, "protect reserve"), (40, "optimize"),
                  (35, "monitor duplication"), (0, "routine monitoring")]
    action = next(label for limit, label in thresholds if projected >= limit * 10**9)
    print(json.dumps(dict(allocated_bytes=used, projected_bytes=projected,
                          projected_action=action, volume_free_bytes=free,
                          remaining_bytes=48_000_000_000-used, categories=categories, groups=totals), indent=2))
    if projected > 48_000_000_000 or used >= 48_000_000_000 or args.peak_bytes > free:
        raise SystemExit(2)
