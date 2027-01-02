"""Replay the single recovered reverse block and Yachts pair against the original anchors."""
import json
import runpy
import sys
from candidate import ROOT, STORE, digest

base = runpy.run_path(str(ROOT / "scripts/replay-native.py"))
directory = base["DIRECTORY"]
read, sha, stable = (base[key] for key in ("read", "sha", "stable"))
require, checked = base["require"], base["checked"]


def summarize():
    prior = read(directory / "native.json")
    anchor = read(base["REFERENCE"])
    validation = read(directory / "validation.json")
    require(sha(base["REFERENCE"]) == prior["archiveSHA256"], "Reference changed")
    require(prior["reference"] == anchor["build"] and prior["build"] == validation["build"], "Build")
    for name in ("scripts/verify-native.py", "tests/render-regression.mjs",
                 "tests/render-performance.mjs", "tests/recommendation-performance.mjs"):
        require(digest((ROOT / name).read_bytes().replace(b"\r\n", b"\n")) ==
                validation["testInputs"][name], name)
    result = {k: prior[k] for k in ("build", "reference", "archiveSHA256")}
    for block, order in {
        "reverse": ["concurrent", "control-concurrent", "cricket", "control-loaded"],
        "yachts": ["yachts", "control-yachts"],
    }.items():
        folder = "phase11-native-" + prior["build"] + "-" + block + "-recovered"
        path = STORE / "temp" / folder / "native.json"
        data = read(path)
        rows = data["trials"]
        require(list(rows) == order and stable(data["initial"]) and stable(data["final"]), block)
        require(all(data[k] == prior[k] for k in ("build", "reference", "archiveSHA256")), block)
        output = {}
        result[block] = {"path": path.relative_to(STORE).as_posix(), "sha256": sha(path),
                         "initial": data["initial"], "final": data["final"], "trials": output}
        for label, row in rows.items():
            control = label.startswith("control-")
            fixture = "yachts" if block == "yachts" else "cricket"
            build = prior["reference" if control else "build"]
            actual, item = base["trial"](label, row, build, anchor)
            require(actual == fixture and checked(row) == path.parent / label / "report.json", label)
            output[label] = item
            if control:
                continue
            before = checked(anchor["fixtures"][fixture])
            controls = {"archive": None, "paired": checked(rows[order[1]])}
            if label == "concurrent":
                controls["loadedArchive"] = checked(anchor["series"]["reverse"]["trials"]["concurrent"])
                controls["loadedPair"] = checked(rows["control-loaded"])
                require(item["inference"] == row["inference"], "Concurrent load")
            require(set(controls) == set(base["ATTEMPTS"]).intersection(row), label)
            for key, other in controls.items():
                decision = base["replay"](before, checked(row), fixture, other)
                require(decision == row[key], label + " " + key)
                item[key] = "cadence" if decision.get("invalid") else "miss" if decision["exit"] else "pass"
            print(label, item["fullscreen"], {k: item[k] for k in controls})
    trace = STORE / "logs/phase11-resume/pacing-mains.json"
    diagnostic = read(trace)
    require(diagnostic["diagnostic"] and stable(diagnostic["initial"])
            and stable(diagnostic["final"]), "Power or display changed during diagnostic")
    require([(w["build"], w["name"], w["stage"]) for w in diagnostic["windows"]] ==
            [(b, f, s) for b in (prior["reference"], prior["build"])
             for f in ("movies", "airlines") for s in ("rotation", "fullscreen")], "Trace coverage")
    result["diagnostic"] = {"path": trace.relative_to(STORE).as_posix(), "sha256": sha(trace)}
    return result


if __name__ == "__main__":
    target = directory / "mains.json"
    summary = summarize()
    if sys.argv[1:] == ["--record"]:
        with target.open("x", encoding="utf8", newline="\n") as handle:
            handle.write(json.dumps(summary, indent=2) + "\n")
    require(summary == read(target), "Mains receipt mismatch")
    print("Eight decisions reproduced. Timing misses and cadence rejections remain in the record.")
