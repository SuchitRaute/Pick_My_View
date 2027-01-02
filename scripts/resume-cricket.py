"""Complete the interrupted reverse block once, leaving all previous paths intact."""
import json
import runpy

from candidate import ROOT, STORE, digest, verify_env
from release_assets import archived


def main():
    replay = runpy.run_path(str(ROOT / "scripts/replay-native.py"))
    native = replay["NATIVE"]
    require, checked = replay["require"], replay["checked"]
    read, sha, stable = replay["read"], replay["sha"], replay["stable"]
    state = native["conditions"]
    if not stable(state()):
        raise SystemExit("Requires mains, saver off and 1920 x 1200 at 144 Hz")
    verify_env()
    directory = replay["DIRECTORY"]
    validation = read(directory / "validation.json")
    for runner in ("scripts/verify-native.py", "tests/render-performance.mjs",
                   "tests/render-regression.mjs", "tests/recommendation-performance.mjs"):
        require(digest((ROOT / runner).read_bytes().replace(b"\r\n", b"\n")) ==
                validation["testInputs"][runner], runner)
    candidate, _ = archived(validation)
    control = STORE / "builds/phase10-final"
    prior = read(directory / "native.json")
    interrupted = prior["series"]["interrupted"]
    checked(interrupted)
    require(interrupted["decision"] == "ineligible-power-and-display-change", "Power history")
    anchor = read(replay["REFERENCE"])
    require(sha(replay["REFERENCE"]) == prior["archiveSHA256"]
            and native["build"](control) == anchor["build"] == prior["reference"]
            and native["build"](candidate) == prior["build"], "Build identities")
    original = checked(anchor["fixtures"]["cricket"])
    loaded = checked(anchor["series"]["reverse"]["trials"]["concurrent"])
    # Same order as verify-native.py --phase11 --reverse-load.
    order = [("concurrent", candidate, True), ("control-concurrent", control, False),
             ("cricket", candidate, False), ("control-loaded", control, True)]
    output = STORE / "temp" / ("phase11-native-" + prior["build"] + "-reverse-recovered")
    evidence = {"build": prior["build"], "reference": prior["reference"], "initial": state(),
                "archiveSHA256": sha(replay["REFERENCE"]), "trials": {}}
    require(stable(evidence["initial"]), "Power changed")
    output.mkdir()
    def save():
        temporary = output / "checkpoint.tmp"
        temporary.write_text(json.dumps(evidence, indent=2) + "\n", encoding="utf8")
        temporary.replace(output / "native.json")

    rows = evidence["trials"]
    save()
    try:
        for label, root, traffic in order:
            row = native["trial"]("cricket", root, output / label, traffic)
            rows[label] = row
            save()
            require(stable(row["end"]) and row["exit"] == 0, "Interrupted " + label)
            fixture, summary = replay["trial"](label, row, native["build"](root), anchor)
            require(fixture == "cricket", label)
            if traffic:
                row["inference"] = summary["inference"]
        for label in ("concurrent", "cricket"):
            row = rows[label]
            controls = {"archive": None, "paired": checked(rows["control-concurrent"])}
            if label == "concurrent":
                controls.update(loadedArchive=loaded, loadedPair=checked(rows["control-loaded"]))
            for key, other in controls.items():
                row[key] = replay["replay"](original, checked(row), "cricket", other)
                print(label, key, row[key], flush=True)
                save()
    finally:
        evidence["final"] = state()
        save()
    require(stable(evidence["final"]), "Final power or mode changed")
    if any(row[key]["exit"] for row in rows.values() for key in replay["ATTEMPTS"] if key in row):
        raise SystemExit("Review all differences, including archive misses")


if __name__ == "__main__":
    main()
