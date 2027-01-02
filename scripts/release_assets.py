"""Check the web inventory and create a clean local test tree without changing rc2."""
import argparse
import base64
import json
import os
from pathlib import Path

from candidate import ROOT, STORE, digest, inputs, manifest, verify_env

EVIDENCE = ROOT / "docs/design/evidence/phase-11"
PUBLIC = "apps/web/public/"
PRIVATE = PUBLIC + "design/stadium-study.jpg"
STUDY = "1c5ed6683ec0ea3bf5d2a102b700b94a806326f4b26c7541b778a4a6d2bc0d23"


def check(ok, description):
    if not ok:
        raise ValueError(description)


def inventory(root, built=False, *, check_references=False):
    expected = json.loads((EVIDENCE / "public-files.json").read_bytes())
    public = root / PUBLIC
    if check_references:
        for folder in ("app", "features"):
            for path in (root / "apps/web" / folder).rglob("*"):
                if path.suffix in {".ts", ".tsx", ".css"}:
                    check(b"/design/stadium-study.jpg" not in path.read_bytes(),
                          "Private study reference in " + path.name)
    actual = {}
    for path in public.rglob("*"):
        check(not path.is_symlink() and not path.is_junction(), "Linked public asset")
        if path.is_file():
            data = path.read_bytes()
            if path.suffix == ".txt":
                data = data.replace(b"\r\n", b"\n")
            actual[path.relative_to(public).as_posix()] = digest(data)
    check(len(expected) == 14 and actual == expected and STUDY not in actual.values(),
          "Unreviewed or missing public file")
    if built:
        static = root / "apps/web/.next/static"
        check(static.is_dir() and any(static.rglob("*.js")), "Missing production static output")
        for path in static.rglob("*"):
            check(not path.is_symlink() and not path.is_junction(), "Linked static asset")
            if path.is_file():
                check(path.suffix in {".css", ".js", ".woff2"}, "Review new static file type")
                data = path.read_bytes()
                check(digest(data) != STUDY, "Design study in static output")
                if check_references:
                    check(b"/design/stadium-study.jpg" not in data, "Private study URL in static output")


def archived(record, followup=None):
    """Bind rc2 to the filtered tree or to an explicitly reviewed successor."""
    os.environ.pop("DATABASE_URL", None)
    verify_env()
    source = STORE / "builds/phase11-rc2"
    raw = (source / "candidate.json").read_bytes()
    check(record["label"] == source.name and digest(raw) == record["receipt"], "Candidate receipt")
    original = json.loads(raw)
    check(original["inputs"][PRIVATE] == STUDY and original["build"] == record["build"], "Archive")
    inventory(ROOT, check_references=True)
    current = {name: digest(data) for name, data in inputs()}
    expected = original["inputs"].copy()
    del expected[PRIVATE]
    if followup is not None:
        allowed = {"apps/web/app/(platform)/help/" + name
                   for name in ("Operator.tsx", "page.tsx", "[topic]/page.tsx")} | {"apps/web/proxy.ts"}
        check(set(followup["changes"]) == allowed, "Unexpected build delta")
        expected.update(followup["changes"])
        target = STORE / "builds/phase11-rc3"
        raw_next = (target / "candidate.json").read_bytes()
        check(digest(raw_next) == followup["receipt"], "Follow-up receipt")
        updated = json.loads(raw_next)
        check(updated["build"] == followup["build"] and updated["inputs"] == expected
              and manifest(target, expected) == updated, "Follow-up candidate changed")
        check(all(updated[k] == original[k] for k in ("node", "npm", "lock", "installed")),
              "Build toolchain or dependencies changed")
        inventory(target, built=True)
        print(updated["build"], len(expected), "follow-up inputs and",
              len(updated["outputs"]), "follow-up outputs verified")
        correction = json.loads((EVIDENCE / "studio.json").read_bytes())
        check(set(correction["changes"]) == {"apps/web/app/style.css",
              "apps/web/features/cricket/Studio.tsx", "apps/web/features/design/Preview.tsx"},
              "Unexpected studio change")
        expected.update(correction["changes"])
        fixed = STORE / "builds/phase11-rc4"
        check(correction["previous"] == updated["build"], "Studio baseline")
        raw_fixed = (fixed / "candidate.json").read_bytes()
        check(digest(raw_fixed) == correction["receipt"], "Studio receipt")
        latest = json.loads(raw_fixed)
        check(latest["build"] == correction["build"] != updated["build"]
              and latest["inputs"] == expected and manifest(fixed, expected) == latest,
              "Studio build or source mismatch")
        check(all(latest[k] == original[k] for k in ("node", "npm", "lock", "installed")),
              "Studio toolchain or lock changed")
        for path, value in updated["outputs"].items():
            if path.startswith("apps/api/"):
                check(latest["outputs"].get(path) == value, "Studio API output changed")
        inventory(fixed, built=True, check_references=True)
        private = (source / PRIVATE).read_bytes()
        check(digest(private) == STUDY, "Historical study identity")
        encoded = base64.b64encode(private)
        for path in latest["inputs"] | latest["outputs"]:
            data = (fixed / path).read_bytes()
            check(private not in data and encoded not in data, "Study embedded in " + path)
        print(latest["build"], len(expected), "studio inputs,", len(latest["outputs"]), "outputs")
    check(current == expected, "Unreviewed change since archived candidate")
    check(manifest(source, original["inputs"]) == original, "Original candidate changed")
    print(original["build"], len(original["inputs"]), "archived inputs,",
          len(original["outputs"]), "original outputs verified")
    return source, original


def prepare():
    source, original = archived(json.loads((EVIDENCE / "validation.json").read_bytes()))
    target = STORE / "builds" / ("phase11-filtered-" + original["build"])
    target.mkdir()
    private = (source / PRIVATE).read_bytes()
    encoded = base64.b64encode(private)
    hashes = {}
    for name, expected in (original["inputs"] | original["outputs"]).items():
        if name == PRIVATE:
            continue
        data = (source / name).read_bytes()
        check(digest(data) == expected and private not in data and encoded not in data, name)
        dest = target / name
        dest.parent.mkdir(parents=True, exist_ok=True)
        with dest.open("xb") as handle:
            handle.write(data)
        hashes[name] = digest(dest.read_bytes())
        check(hashes[name] == expected, name)
    inventory(target, built=True)
    receipt = json.dumps(hashes, sort_keys=True, indent=2).encode()
    (target / "filtered-files.json").write_bytes(receipt)
    print("Local test tree only", target, len(hashes), "files", digest(receipt))


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument("--prepare", action="store_true")
    parser.add_argument("--built", action="store_true")
    args = parser.parse_args()
    if args.prepare:
        prepare()
    else:
        inventory(ROOT, args.built, check_references=True)
        print("Reviewed file inventory matched. Distribution permission is separate.")
