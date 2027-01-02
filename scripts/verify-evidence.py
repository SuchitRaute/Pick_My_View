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


def verify_followup(record, followup):
    root = STORE / "logs/phase11-rc3"
    build = followup["build"]
    require(build != record["build"], "New build must have its own identity")
    prior = read(STORE / "builds/phase11-rc2/candidate.json")
    current = read(STORE / "builds/phase11-rc3/candidate.json")

    def api(data):
        return {k: v for k, v in data["outputs"].items() if k.startswith("apps/api/")}

    require(api(prior) == api(current) and len(api(current)) == 148, "API output changed")
    notice = read(root / "notices.json")
    require(notice["build"] == build and notice["pages"] == [
        {"path": page, "width": width, "violations": 0}
        for width in (320, 1280) for page in ("/help", "/help/privacy", "/help/access", "/help/terms")
    ], "Information pages")
    surfaces = [name for name in read(FILE.with_name("public-files.json")) if name.startswith("surfaces/")]
    require(len(surfaces) == 2 and notice["policies"] == [
        {"mode": mode, "file": name, "policy": "private, max-age=3600, immutable"
         if mode == "opt-in" else "private, no-store"}
        for mode in ("default", "preview", "opt-in") for name in surfaces
    ], "Surface cache policies")
    matrix = read(root / "matrix.json")
    require(matrix["build"] == build and len(matrix["results"]) == 12
            and all(row["pass"] for row in matrix["results"]), "New browser matrix")
    visual = root / "visual"
    previous = STORE / "temp" / record["browserRun"] / "visual"
    frames = read(visual / "comparison.json")
    require(len(frames) == 8 and frames == read(previous / "comparison.json"), "Reviewed images")
    for row in frames:
        for i, kind in enumerate(("reference", "candidate")):
            require(sha(visual / f"{row['name']}-{i}-buffer.png") == row[kind], "Framebuffer")
    require(read(visual / "high-dpi.json") == read(previous / "high-dpi.json"), "High DPI")
    require((root / "journeys.status").read_text().splitlines() ==
            ["smoke 0", "camera 0", "session 1"], "Original rc3 session failure")
    require((root / "session.log").read_text().count("404 http://127.0.0.1:3198/design/stadium-study.jpg") == 5
            and not (root / "session/report.json").exists(), "Missing rc3 failure evidence")
    print("rc3 verified 8 Help views, 6 cache policies, 12 layouts, 8 images and the failed session")

    studio = read(FILE.with_name("studio.json"))
    root = STORE / "logs/phase11-rc4"
    build = studio["build"]
    require(studio["localOnly"] and studio["previous"] == followup["build"], "Studio scope")
    for path, expected in studio["files"].items():
        local = (STORE / path).resolve()
        require(local.is_relative_to(root) and sha(local) == expected, path)
    actual = read(root / "notices.json")
    widths = actual.pop("studio")
    require(widths == studio["studio"] and [w["width"] for w in widths] == [390, 768, 1366] and
            all(0 < w["jsBytes"] <= 220 * 1024 and w["violations"] == 0 for w in widths),
            "Studio budget or accessibility")
    require(actual == {**notice, "build": build}, "Studio Help and cache")
    require((root / "checks.status").read_text().splitlines() ==
            ["session 0", "notices 0", "visual 0"], "Corrected studio checks")
    require((root / "camera.status").read_text().splitlines() == ["camera 0"], "Cricket camera")
    require(read(root / "visual/comparison.json") == frames, "Studio visual comparison")
    require(read(root / "visual/high-dpi.json") == read(visual / "high-dpi.json"), "Studio density")
    for row in frames:
        for i, kind in enumerate(("reference", "candidate")):
            require(sha(root / f"visual/{row['name']}-{i}-buffer.png") == row[kind], "Studio image")
    session = read(root / "session/report.json")
    require(session["build"] == build and set(session["fixtures"]) == {r["name"] for r in frames}
            and all(f["stereoVerified"] and len(f["stereo"]) == 2 and not f["errors"]
                    and f["motion"] and f["ambience"] and f["fullscreen"]
                    for f in session["fixtures"].values()), "Stereo")
    print("rc4 verified 8 Help views, 6 cache policies, 8 images and 16 simulated positions")
    report = read(root / "probe.json")
    restore = studio["restore"]
    helper = STORE / "logs/phase11-resume/rc4-restored-probe.ps1"
    require(restore["script"] == helper.relative_to(STORE).as_posix() and
            sha(helper) == restore["sha256"] and
            restore["schemaDump"].upper() in helper.read_text(encoding="utf-8"),
            "Restore helper or checked dump changed")
    logs = sorted(root.glob("local-stack-*.log"))
    log = logs[-1].read_text(encoding="utf-8-sig")
    require(logs[-1].relative_to(STORE).as_posix() in studio["files"] and
            "Verified domains, accounts, applied history 7|0|9" in log and
            "Verified demonstration roles, lock-only writes and account erasure" in log and
            "Synthetic discovery rows 116" in log and
            [restore[key] for key in ("domains", "accountsBeforeSeed", "migrations", "syntheticListings")]
            == [7, 0, 9, 116], "Restore verification")
    require(report == studio["localProbe"] and report["local"] and report["ok"]
            and report["build"] == build and report["learned"] == 8,
            "Corrected loopback identity")
    rows = report["rows"]
    denied = {"direct", "live-private", "ready-private", "admin", "callback",
              "design-route", "design-image", "design-optimizer"}
    assets = {"stadium", *(name.split("/")[-1] for name in surfaces)}
    learned = {"recommendation-" + str(i) for i in range(1, 9)}
    expected = denied | assets | learned | {"live", "ready", "help", "privacy", "terms",
                                             "access", "matches", "catalogue"}
    require(len(rows) == len(expected) and {row["check"] for row in rows} == expected,
            "Loopback coverage")
    for row in rows:
        name = row["check"]
        require(row["status"] == (404 if name in denied else 200), name)
        if name in assets:
            require(row["bytes"] > 0 and row["cache"] == "private, no-store", name)
        if name in learned:
            require(row["method"] == "learned", name)
    print("rc4 verified", len(rows), "local HTTPS responses including 8 model recommendations")


def verify():
    record = read(FILE)
    followup = read(FILE.with_name("followup.json"))
    _, original_manifest = archived(record, followup)
    previous = "9aaad7f554eb77ebd3947d1d6ad84c8a32d6e152"
    studio = read(FILE.with_name("studio.json"))
    # Preserve the original index versions when a check itself changed after rc3.
    replacements = {"scripts/release_assets.py", "scripts/verify-evidence.py", "tests/release-notices.mjs"}
    probes = {"scripts/probe-hosted.mjs", "tests/hosted-probe.mjs", "tests/loopback-probe.mjs"}
    require(set(studio["checks"]) == replacements | probes, "Studio check inventory")
    for name, expected in followup["checks"].items():
        base = STORE / "logs/phase11-rc4/rc3-checks" if name in replacements else ROOT
        require(digest((base / name).read_bytes().replace(b"\r\n", b"\n")) == expected, name)
    for name, expected in studio["checks"].items():
        require(digest((ROOT / name).read_bytes().replace(b"\r\n", b"\n")) == expected, name)
    for name, expected in followup["files"].items():
        path = (STORE / name).resolve()
        require(path.is_relative_to(STORE) and sha(path) == expected, name)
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
        if name in {"scripts/check-publication.py", "scripts/release_assets.py",
                    "tests/profile-pacing.mjs", "scripts/probe-hosted.mjs",
                    "tests/hosted-probe.mjs", "tests/loopback-probe.mjs"}:
            require(name in followup["checks"] or name in studio["checks"], "Missing replacement " + name)
            data = subprocess.check_output(["git", "show", previous + ":" + name], cwd=ROOT)
        else:
            data = (ROOT / name).read_bytes()
        require(digest(data.replace(b"\r\n", b"\n")) == expected, name)
    for name, expected in record["files"].items():
        path = (STORE / name).resolve()
        require(path.is_relative_to(STORE) and sha(path) == expected, name)
    verify_followup(record, followup)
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
