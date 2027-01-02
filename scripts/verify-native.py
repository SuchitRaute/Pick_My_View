"""Run retained native comparisons sequentially on the measured Windows laptop."""
import argparse
import ctypes
import hashlib
import json
import os
import statistics
import struct
import subprocess
from pathlib import Path

ROOT = Path("D:/DevStorage/PickMyView")


def sha(path):
    return hashlib.sha256(path.read_bytes()).hexdigest()


def read(path):
    return json.loads(path.read_text(encoding="utf-8"))


def build(root):
    return (root / "apps/web/.next/BUILD_ID").read_text().strip()


def conditions():
    info = ctypes.create_string_buffer(12)
    if not ctypes.windll.kernel32.GetSystemPowerStatus(info):
        raise RuntimeError("Cannot read AC status")
    mode = ctypes.create_string_buffer(220)
    struct.pack_into("<H", mode, 68, 220)
    if not ctypes.windll.user32.EnumDisplaySettingsW(None, 0xFFFFFFFF, mode):
        raise RuntimeError("Cannot verify presentation mode")
    return {"mode": list(struct.unpack_from("<5I", mode, 168)), "power": list(info.raw[:4])}


def stable(state):
    return state["mode"] == [32, 1920, 1200, 0, 144] and state["power"][0] == 1 and state["power"][3] == 0


def trial(name, root, folder, concurrent=False):
    folder.mkdir()
    start = conditions()
    if not stable(start):
        raise RuntimeError("Run on AC at the original 144 Hz with saver off")
    env = dict(os.environ, PMV_HEADING_ROLE="candidate", PMV_RENDER_BUILD=str(root),
               PMV_RENDER_OUTPUT=str(folder), PMV_BROWSER_CHANNEL="chromium",
               PMV_RENDER_MS="3000", PMV_RENDER_REPEATS="3")
    args = (["tests/recommendation-performance.mjs", str(root), str(folder), name]
            if concurrent else ["tests/render-performance.mjs", name])
    print(folder.name, "start", start, flush=True)
    with (folder / "run.log").open("w", encoding="utf-8") as log:
        status = subprocess.run(["node", *args], env=env, stdout=log, stderr=subprocess.STDOUT)
    end = conditions()
    row = {"start": start, "end": end, "exit": status.returncode}
    report = folder / "report.json"
    if status.returncode or not report.exists():
        return row
    data = read(report)
    if data["build"] != build(root) or data["fixtures"] != [name]:
        raise RuntimeError("Candidate identity mismatch")
    row.update(build=data["build"], path=report.relative_to(ROOT).as_posix(), sha256=sha(report),
               replay=sum(x["steps"] for x in data["headings"]),
               idle=sum(r["idle"]["submissions"] for r in data["results"]),
               startupMs=round(statistics.median(r["selectionLoadMs"] for r in data["results"]), 2),
               heapDelta=data["results"][-1]["heapAfter"] - data["results"][-1]["heapBefore"])
    for eyes in (1, 2):
        for kind in ("rotation", "fullscreen"):
            samples = [r[kind] for r in data["results"] if r["eyes"] == eyes]
            row[f"{eyes}-{kind}"] = {
                key: round(statistics.median(r[key] for r in samples), 4)
                if all(r[key] is not None for r in samples) else None
                for key in ("avgFps", "p95", "p99", "low1Fps", "cpuSubmitMs", "gpuMs", "calls", "triangles")
            }
    print(folder.name, "end", row["2-fullscreen"], end, flush=True)
    return row


def compare(name, anchor, candidate, control=None):
    cmd = ["node", "tests/render-regression.mjs", str(anchor), str(ROOT / candidate["path"]), name]
    if control:
        option = "--phase10-control" if read(anchor)["build"] == "PjMjoQQGXPxViyvb4g695" else "--phase9-control"
        cmd.extend([option, str(ROOT / control["path"])])
    result = subprocess.run(cmd, text=True, capture_output=True)
    if not result.stdout:
        (ROOT / candidate["path"]).with_suffix(".comparison.log").write_text(result.stderr, encoding="utf-8")
        return {"invalid": True, "exit": result.returncode}
    return {"exit": result.returncode, **json.loads(result.stdout)}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("candidate", type=Path)
    parser.add_argument("--phase11", action="store_true", help="Use the signed-off Phase 10 reference")
    mode = parser.add_mutually_exclusive_group()
    mode.add_argument("--recheck", nargs="+", help="Predeclared disrupted fixtures, candidate first")
    mode.add_argument("--reverse-load", action="store_true",
                      help="Reverse the loaded and isolated Cricket pairs after a disputed trial")
    args = parser.parse_args()
    phase = 10 if args.phase11 else 9
    REFERENCE = ROOT / f"builds/phase{phase}-final"
    ARCHIVE = Path(f"docs/design/evidence/phase-{phase:02d}/native.json")
    candidate = args.candidate.resolve()
    if not candidate.is_relative_to(ROOT / "builds"):
        raise ValueError("Use an isolated D-drive production build")
    for key in ("TEMP", "TMP", "PLAYWRIGHT_BROWSERS_PATH", "NPM_CONFIG_CACHE", "NODE_COMPILE_CACHE"):
        if not Path(os.environ[key]).resolve().is_relative_to(ROOT):
            raise ValueError(key)
    archive = read(ARCHIVE)
    if build(REFERENCE) != archive["build"] or build(candidate) == archive["build"]:
        raise RuntimeError("Unexpected control or candidate")
    suffix = "-reverse-load" if args.reverse_load else "-recheck" if args.recheck else ""
    output = ROOT / "temp" / (f"phase{phase+1}-native-" + build(candidate) + suffix)
    anchors = {}
    for name, fixture in archive["fixtures"].items():
        saved = fixture if args.phase11 else fixture["acceptedPhase9"]
        path = ROOT / saved["path"]
        accepted = (archive["comparisonsReproduced"] == 22 and fixture["idle"] == 0
                    and fixture["replay"] == 288) if args.phase11 else fixture["matchedPass"]
        if not accepted or sha(path) != saved["sha256"] or read(path)["build"] != build(REFERENCE):
            raise RuntimeError("Reference report mismatch")
        anchors[name] = path
    if args.phase11:
        saved = archive["series"]["reverse"]["trials"]["concurrent"]
    else:
        if not archive["concurrent"]["matchedPass"]:
            raise RuntimeError("Missing concurrent acceptance")
        saved = archive["concurrent"]["acceptedPhase9"]
    loaded = ROOT / saved["path"]
    if sha(loaded) != saved["sha256"] or read(loaded)["build"] != build(REFERENCE):
        raise RuntimeError("Concurrent report mismatch")
    order = ["cricket", *[key for key in anchors if key != "cricket"], "concurrent"]
    if args.recheck:
        if len(set(args.recheck)) != len(args.recheck) or not set(args.recheck) <= set(order):
            raise ValueError("Expected distinct known fixture names")
        order = args.recheck
    if args.reverse_load:
        order = ["concurrent", "cricket"]
    receipt = {"build": build(candidate), "reference": build(REFERENCE), "order": order,
               "archiveSHA256": sha(ARCHIVE), "initial": conditions(), "trials": {}}
    if not stable(receipt["initial"]):
        raise RuntimeError("Acceptance requires AC, 144 Hz and saver off before allocating a run")
    output.mkdir()
    records = receipt["trials"]

    def save():
        (output / "native.json").write_text(json.dumps(receipt, indent=2) + "\n", encoding="utf-8")

    def run(name, label, root, concurrent=False):
        row = trial(name, root, output / label, concurrent)
        records[label] = row
        save()
        if not stable(row["end"]):
            raise RuntimeError("Display or AC conditions changed")
        return row

    try:
        control = None if args.recheck or args.reverse_load else run("cricket", "control-cricket", REFERENCE)
        for name in order:
            key = "cricket" if name == "concurrent" else name
            row = run(key, name, candidate, name == "concurrent")
            if row["exit"]:
                continue
            row["archive"] = compare(key, anchors[key], row)
            # One matched control for Cricket and one diagnostic per other disputed fixture.
            # Never repeat a candidate to select a more favorable result.
            if key == "cricket" or row["archive"]["exit"]:
                paired = control if key == "cricket" and control else run(key, "control-" + name, REFERENCE)
                if args.reverse_load:
                    control = paired
                if not paired["exit"]:
                    row["paired"] = compare(key, anchors[key], row, paired)
            if name == "concurrent":
                row["loadedArchive"] = compare(key, anchors[key], row, {"path": str(loaded)})
            save()
            print(name, row["archive"], row.get("paired"), flush=True)
        if args.reverse_load and "path" in records["concurrent"]:
            matched = run("cricket", "control-loaded", REFERENCE, True)
            if not matched["exit"]:
                row = records["concurrent"]
                row["loadedPair"] = compare("cricket", anchors["cricket"], row, matched)
                print("Concurrent controls", row["loadedArchive"], row["loadedPair"], flush=True)
    finally:
        receipt["final"] = conditions()
        save()
    checks = ("archive", "paired", "loadedArchive", "loadedPair")
    if any(r["exit"] or "path" not in r or any(r.get(c, {}).get("exit") for c in checks)
           for r in records.values()):
        raise SystemExit("Review all recorded timing differences")


if __name__ == "__main__":
    main()
