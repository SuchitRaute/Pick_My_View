"""Reproduce the local Phase 11 decisions without rendering or editing earlier reports."""
import argparse
import json
import runpy
import statistics
import subprocess
from candidate import ROOT, STORE, digest

NATIVE = runpy.run_path(str(ROOT / "scripts/verify-native.py"))
read, sha, stable = (NATIVE[name] for name in ("read", "sha", "stable"))
DIRECTORY = ROOT / "docs/design/evidence/phase-11"
REFERENCE = DIRECTORY.parent / "phase-10/native.json"
ATTEMPTS = ("archive", "paired", "loadedArchive", "loadedPair")


def require(condition, label):
    if not condition:
        raise ValueError(label)


def checked(row):
    path = (STORE / row["path"]).resolve()
    require(path.is_relative_to(STORE) and sha(path) == row["sha256"], row["path"])
    return path


def replay(before, after, name, control):
    cmd = ["node", "tests/render-regression.mjs", str(before), str(after), name]
    if control:
        cmd += ["--phase10-control", str(control)]
    result = subprocess.run(cmd, cwd=ROOT, capture_output=True, text=True)
    if not result.stdout:
        require("incompatible idle callback cadence" in result.stderr, "Unexpected rejection " + name)
        return {"invalid": True, "exit": result.returncode}
    return {"exit": result.returncode, **json.loads(result.stdout)}


def trial(label, row, build, anchor):
    require(stable(row["start"]) and stable(row["end"]), "Power or mode " + label)
    require(row["exit"] == 0 and row["build"] == build, "Incomplete trial " + label)
    path = checked(row)
    data = read(path)
    fixture = data["fixtures"][0]
    reference = read(checked(anchor["fixtures"][fixture]))
    for key in ("version", "browser", "channel", "os", "cpu", "viewport", "dpr",
                "mode", "duration", "repeats", "harness", "fixtures", "headingRole", "headings"):
        require(data[key] == reference[key], label + " " + key)
    require(data["build"] == build and data["harness"] == anchor["harness"], label)
    require(row["replay"] == sum(x["steps"] for x in data["headings"]) == 288, label)
    samples = data["results"]
    require(len(samples) == 6 and row["idle"] == 0, label)
    for old, current in zip(reference["results"], samples, strict=True):
        require(current["idle"]["submissions"] == 0, "Idle " + label)
        require((old["eyes"], old["rep"]) == (current["eyes"], current["rep"]), label)
        for stage in ("rotation", "fullscreen"):
            for key in ("gpu", "pixels"):
                require(old[stage][key] == current[stage][key], label + " " + key)
    extended = samples[-1]["extended"]
    require(30000 <= extended["elapsedMs"] <= 31000 and extended["submissions"] > 1, label)
    for eyes in (1, 2):
        for stage in ("rotation", "fullscreen"):
            for key, value in row[f"{eyes}-{stage}"].items():
                values = [r[stage][key] for r in samples if r["eyes"] == eyes]
                median = None if None in values else round(statistics.median(values), 4)
                require(median == value, label + " " + key)
    item = {k: row[k] for k in ("path", "sha256", "idle", "replay", "heapDelta")}
    item["extendedMs"] = round(extended["elapsedMs"], 2)
    item["fullscreen"] = [row["2-fullscreen"][k] for k in ("avgFps", "p95", "p99")]
    if label in ("concurrent", "control-loaded"):
        trace = path.with_name("inference.json")
        iv = read(trace)
        require(iv["build"] == build and len(iv["byFixture"]) == 8
                and all(x["count"] > 0 for x in iv["byFixture"].values())
                and iv["count"] == sum(x["count"] for x in iv["byFixture"].values()), label)
        item["inference"] = {"sha256": sha(trace),
                             **{k: iv[k] for k in ("count", "medianMs", "p95Ms", "p99Ms", "maxMs")}}
    return fixture, item


def summarize():
    validation = read(DIRECTORY / "validation.json")
    anchor = read(REFERENCE)
    for file in ("scripts/verify-native.py", "tests/render-regression.mjs", "tests/render-performance.mjs",
                 "tests/recommendation-performance.mjs"):
        require(digest((ROOT / file).read_bytes().replace(b"\r\n", b"\n")) ==
                validation["testInputs"][file], file)
    require(sha(REFERENCE) == read(REFERENCE.with_name("validation.json"))["nativeReceiptSHA256"],
            "Historical reference")
    loaded = checked(anchor["series"]["reverse"]["trials"]["concurrent"])
    build = validation["build"]
    result = {"build": build, "reference": anchor["build"], "archiveSHA256": sha(REFERENCE),
              "harness": anchor["harness"], "series": {}, "decisions": 0}
    for block, suffix in (("original", ""), ("recheck", "-recheck"), ("interrupted", "-reverse-load")):
        receipt = STORE / "temp" / ("phase11-native-" + build + suffix) / "native.json"
        if block == "recheck" and not receipt.exists():
            continue
        evidence = read(receipt)
        require(all(evidence[k] == result[k] for k in ("build", "reference", "archiveSHA256")), block)
        rows = evidence["trials"]
        if block == "interrupted":
            require(stable(evidence["initial"]) and not stable(evidence["final"])
                    and list(rows) == ["concurrent"], block)
            row = rows["concurrent"]
            report = read(checked(row))
            require(stable(row["start"]) and not stable(row["end"]) and
                    report["build"] == row["build"] == build and report["harness"] == anchor["harness"]
                    and report["fixtures"] == ["cricket"] and not set(row).intersection(ATTEMPTS), block)
            result["series"][block] = {"path": receipt.relative_to(STORE).as_posix(),
                "sha256": sha(receipt), "report": row["sha256"], "start": row["start"],
                "end": row["end"], "decision": "ineligible-power-and-display-change"}
            continue
        require(stable(evidence["initial"]) and stable(evidence["final"]), block)
        require(evidence["order"] == [n for n in rows if not n.startswith("control-")], block)
        if block == "original":
            require(set(evidence["order"]) == set(anchor["fixtures"]) | {"concurrent"}, block)
        output = {}
        result["series"][block] = {"path": receipt.relative_to(STORE).as_posix(),
                                   "sha256": sha(receipt), "trials": output}
        for label, row in rows.items():
            control = label.startswith("control-")
            fixture, item = trial(label, row, anchor["build"] if control else build, anchor)
            output[label] = item
            if control:
                continue
            require(fixture == ("cricket" if label == "concurrent" else label), label)
            before = checked(anchor["fixtures"][fixture])
            controls = {"archive": None}
            if "paired" in row:
                key = "control-" + fixture
                controls["paired"] = checked(rows[key])
            if label == "concurrent":
                controls["loadedArchive"] = loaded
            require(set(controls) == set(ATTEMPTS).intersection(row), label)
            for key, path in controls.items():
                actual = replay(before, checked(row), fixture, path)
                require(actual == row[key], block + " " + label + " " + key)
                item[key] = "cadence" if actual.get("invalid") else "miss" if actual["exit"] else "pass"
                result["decisions"] += 1
            print(block, label, item["fullscreen"], {k: item[k] for k in controls})
    return result


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--record", action="store_true", help="Create the first summary, never overwrite")
    args = parser.parse_args()
    summary = summarize()
    target = DIRECTORY / "native.json"
    if args.record:
        with target.open("x", encoding="utf-8", newline="\n") as handle:
            handle.write(json.dumps(summary, indent=2) + "\n")
    require(read(target) == summary, "Native receipt mismatch")
    print("Reproduced", summary["decisions"], "decisions, including non-passing results.")
