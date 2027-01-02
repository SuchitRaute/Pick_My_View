"""Reverify recorded Phase 11 local results without launching a browser or writing a build."""
from pathlib import Path
import json
import subprocess
from candidate import STORE, ROOT, digest
from release_assets import archived, inventory, PRIVATE

FILE = ROOT / "docs/design/evidence/phase-11/validation.json"


def sha(path):
    return digest(path.read_bytes())


def read(path):
    return json.loads(path.read_bytes())


def require(condition, detail):
    if not condition:
        raise ValueError(detail)


def references(data):
    if isinstance(data, dict):
        if {"path", "sha256"} <= set(data):
            yield data["path"], data["sha256"]
        for item in data.values():
            yield from references(item)
    if isinstance(data, list):
        for item in data:
            yield from references(item)


def verify_operations(record):
    # Keep the interrupted receipt and the original staged source intact on D.
    # The publication-safe key parser has its own independent rehearsal.
    name = "tests/release-operations.mjs"
    folder = STORE / "logs/phase11-resume"
    require(sha(folder / "original-operations.mjs") == record["testInputs"][name],
            "Original operations test")
    followup = read(FILE.with_name("operations.json"))
    require(followup["build"] == record["build"] and followup["receipt"] == sha(FILE),
            "Interrupted receipt")
    report = folder / "operations.json"
    require(sha(report) == followup["reportSHA256"], "Repeat operations report")
    observed = read(report)
    require(observed == followup["repeat"], "Published repeat summary")
    require([row["build"] for row in observed["checks"]] ==
            [record["build"], read(STORE / "builds/phase11-rc1/candidate.json")["build"],
             record["build"]], "Rollback order")
    require(observed["unavailable"] == 4 and observed["events"] >= 4
            and observed["pages"] == [{"topic": topic, "width": width}
                                      for width in (320, 1280)
                                      for topic in ("privacy", "terms", "access")],
            "Rollback outages or Help checks")
    return {name: followup["testSHA256"]}


def verify_recovery(record, original):
    proof = read(FILE.with_name("recovery.json"))
    require(proof["localOnly"] and proof["build"] == record["build"]
            and proof["original"] == record["source"], "Recovery identity")
    require(sha(FILE.with_name("native.json")) == proof["comparisonSHA256"]
            and sha(FILE.with_name("public-files.json")) == proof["publicFilesSHA256"],
            "Comparison or public inventory changed")
    for name, expected in references(proof):
        path = (STORE / name).resolve()
        require(path.is_relative_to(STORE) and sha(path) == expected, name)
    manifest = STORE / proof["distribution"]["path"]
    filtered = read(manifest)
    expected = original["inputs"] | original["outputs"]
    del expected[PRIVATE]
    require(filtered == expected and len(filtered) == 770, "Filtered inventory")
    for name, value in filtered.items():
        require(sha(manifest.parent / name) == value, name)
    inventory(manifest.parent, built=True)
    local = proof["loopback"]
    report = read(STORE / local["path"])
    require(report == local["report"] and report["local"] and report["ok"]
            and report["build"] == record["build"] and len(report["rows"]) == 24
            and sum(row.get("method") == "learned" for row in report["rows"]) == 8,
            "Loopback integration")
    profile = proof["profile"]
    capture = read(STORE / profile["path"])
    require(capture["diagnostic"] and len(capture["windows"]) == 8 and all(
        profile[k] == capture[k] for k in ("initial", "final", "assets", "browser")), "Profile")
    for row, summary in zip(capture["windows"], profile["windows"], strict=True):
        dimensions = row["dimensions"]
        require(all(summary[k] == row[k] for k in ("name", "build", "stage", "requests",
                                                   "dimensions", "activity"))
                and summary["pixels"] == row["measure"]["pixels"] ==
                [dimensions[k] * dimensions["dpr"] for k in ("width", "height")],
                "Diagnostic dimensions or activity")
    print("Verified 770 filtered files, 8 diagnostic windows and 24 local probe responses")
    return proof["testInputs"]


def verify():
    record = read(FILE)
    _, original_manifest = archived(record)
    candidate = STORE / "builds" / record["label"] / "candidate.json"
    manifest = read(candidate)
    require(sha(candidate) == record["receipt"] and manifest["build"] == record["build"],
            "Manifest mismatch")
    original = subprocess.check_output(["git", "show", "a88827c97163d71d76b248dcf6deba529067c1f7:scripts/verify-database.ps1"], cwd=ROOT)
    runner = "scripts/verify-database.ps1"
    require(digest(original.replace(b"\r\n", b"\n")) == record["testInputs"][runner], "Database test at intake")
    changes = verify_recovery(record, original_manifest)
    require(set(changes).intersection(record["testInputs"]) == {runner}, "Unexpected test replacement")
    for name, expected in (record["testInputs"] | verify_operations(record) | changes).items():
        # Git checkout settings can change line endings of text scripts.
        require(digest((ROOT / name).read_bytes().replace(b"\r\n", b"\n")) == expected, name)
    for name, expected in record["files"].items():
        path = (STORE / name).resolve()
        require(path.is_relative_to(STORE) and sha(path) == expected, name)
    prior = ROOT / "docs/design/evidence/phase-10"
    refs = [row for name in prior.glob("*.json") for row in references(read(name))]
    require(len(refs) == 116 and len(set(refs)) == 107, "Phase 10 references")
    for name, expected in set(refs):
        require(sha(STORE / name) == expected, name)
    anchor = read(prior / "native.json")
    results = STORE / "temp" / record["browserRun"]
    matrix = read(results / "matrix.json")
    require(matrix["build"] == record["build"] and len(matrix["results"]) == 12
            and all(row["pass"] for row in matrix["results"]), "Browser matrix")
    visual = results / "visual"
    checked = read(visual / "comparison.json")
    require(len(checked) == 8, "Visual set")
    reviewed = read(ROOT / "tests/reviewed-render-frames.json")
    historical = read(ROOT / "docs/design/evidence/phase-04/framebuffers.json")
    for row in checked:
        name = row["name"]
        require(next(r["candidate"] for r in historical if r["name"] == name) == row["reference"],
                "Visual anchor " + name)
        require(row["candidate"] == reviewed.get(name, {}).get("candidate", row["reference"]), name)
        for index, key in enumerate(("reference", "candidate")):
            require(sha(visual / f"{name}-{index}-buffer.png") == row[key], name)
    observations = read(STORE / record["observation"])
    require(observations["build"] == record["build"] and
            observations["timingAcceptance"] == "ineligible", "Descriptive measurements only")
    require(set(observations["trials"]) == set(anchor["fixtures"]) | {"concurrent"}, "Coverage")
    for case, trial in observations["trials"].items():
        require(sha(STORE / trial["path"]) == trial["sha256"], case)
        result = read(STORE / trial["path"])
        name = "cricket" if case == "concurrent" else case
        reference = read(STORE / anchor["fixtures"][name]["path"])
        require(result["headings"] == reference["headings"] and
                result["harness"] == anchor["harness"] and
                result["build"] == record["build"], "Replay " + case)
        require(sum(r["steps"] for r in result["headings"]) == 288, "Steps " + case)
        for current, old in zip(result["results"], reference["results"], strict=True):
            for stage in ("rotation", "fullscreen"):
                require(current[stage]["pixels"] == old[stage]["pixels"], "Pixels " + case)
        require(30000 <= result["results"][-1]["extended"]["elapsedMs"] <= 31000, "Duration " + case)
        require(len(result["results"]) == 6 and all(
            r["idle"]["submissions"] == 0 for r in result["results"]), "Idle " + case)
    print("Verified", len(record["files"]), "files,", len(record["testInputs"]),
          "test inputs, 116 previous references and", len(observations["trials"]),
          "descriptive trials. No timing or deployment approval.")


if __name__ == "__main__":
    verify()
