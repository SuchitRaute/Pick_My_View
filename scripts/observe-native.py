"""Record descriptive timings and compare workloads only on a different display clock.

The official release comparator and AC checks in verify-native.py stay separate.
"""
import json
import os
from pathlib import Path
import runpy
import statistics
import subprocess
import sys

from candidate import STORE, BASE, ROOT

native = runpy.run_path(str(ROOT / "scripts/verify-native.py"))
conditions, read, sha = (native[key] for key in ("conditions", "read", "sha"))


def check(ok, message):
    if not ok:
        raise RuntimeError(message)


def main(label):
    subprocess.run([sys.executable, "-B", "scripts/candidate.py", "verify", label], check=True)
    candidate = BASE / label
    build = native["build"](candidate)
    initial = conditions()
    check(not native["stable"](initial), "Use verify-native.py for acceptance on AC at 144 Hz")
    archive = read(ROOT / "docs/design/evidence/phase-10/native.json")
    folder = STORE / "temp" / ("phase11-observation-" + build)
    folder.mkdir()
    report = {"build": build, "initial": initial, "timingAcceptance": "ineligible",
              "reference": archive["build"], "trials": {}}

    def save():
        (folder / "observation.json").write_text(json.dumps(report, indent=2) + "\n")

    def unchanged(state):
        return (state["mode"] == initial["mode"] and state["power"][0] == initial["power"][0]
                and state["power"][3] == initial["power"][3])

    save()
    for case in [*archive["fixtures"], "concurrent"]:
        concurrent = case == "concurrent"
        name = "cricket" if concurrent else case
        anchor = archive["fixtures"][name]
        reference = STORE / anchor["path"]
        check(sha(reference) == anchor["sha256"], "Unauthenticated workload")
        before = read(reference)
        out = folder / case
        out.mkdir()
        state = conditions()
        check(unchanged(state), "Power or mode changed")
        check(state["power"][0] or state["power"][2] > 20, "Low battery")
        env = dict(os.environ, PMV_HEADING_ROLE="candidate", PMV_RENDER_BUILD=str(candidate),
                   PMV_RENDER_OUTPUT=str(out), PMV_BROWSER_CHANNEL="chromium",
                   PMV_RENDER_MS="3000", PMV_RENDER_REPEATS="3")
        command = (["tests/recommendation-performance.mjs", str(candidate), str(out), name]
                   if concurrent else ["tests/render-performance.mjs", name])
        with (out / "run.log").open("w") as log:
            status = subprocess.run(["node", *command], env=env, stdout=log, stderr=subprocess.STDOUT)
        row = {"start": state, "end": conditions(), "exit": status.returncode}
        report["trials"][case] = row
        save()
        check(unchanged(row["end"]), "Conditions changed during trial")
        if status.returncode:
            continue
        path = out / "report.json"
        data = read(path)
        check(data["build"] == build and data["fixtures"] == [name], "Wrong candidate")
        for key in ("version", "browser", "channel", "os", "cpu", "viewport", "dpr", "mode",
                    "duration", "repeats", "harness", "headingRole", "headings"):
            check(data[key] == before[key], "Workload changed: " + key)
        rows = data["results"]
        check(len(rows) == len(before["results"]) == 6, "Incomplete samples")
        for old, new in zip(before["results"], rows):
            check((old["eyes"], old["rep"]) == (new["eyes"], new["rep"]), "Pair mismatch")
            check(new["idle"]["submissions"] == 0, "Unexpected idle draw")
            for stage in ("rotation", "fullscreen"):
                for key in ("gpu", "pixels"):
                    check(old[stage][key] == new[stage][key], "Buffer or device mismatch")
        extended = rows[-1]["extended"]
        check(30000 <= extended["elapsedMs"] <= 31000 and extended["submissions"] > 1,
              "Incomplete extended trial")
        row.update(path=path.relative_to(STORE).as_posix(), sha256=sha(path),
                   replay=sum(r["steps"] for r in data["headings"]), idle=0,
                   extendedMs=extended["elapsedMs"],
                   startupMs=statistics.median(r["selectionLoadMs"] for r in rows))
        for eyes in (1, 2):
            for stage in ("rotation", "fullscreen"):
                samples = [r[stage] for r in rows if r["eyes"] == eyes]
                row[f"{eyes}-{stage}"] = {
                    key: round(statistics.median(s[key] for s in samples), 4)
                    for key in ("avgFps", "p95", "p99")}
        save()
        print(case, row["2-fullscreen"], row["end"], flush=True)
    check(len(report["trials"]) == 9 and all("path" in r for r in report["trials"].values()),
          "Incomplete observation")


if __name__ == "__main__":
    main(sys.argv[1])
