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


def inventory(root, built=False):
    expected = json.loads((EVIDENCE / "public-files.json").read_bytes())
    public = root / PUBLIC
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
                check(digest(path.read_bytes()) != STUDY, "Design study in static output")


def archived(record):
    """Reconcile all original inputs and outputs, allowing exactly one removal in Git."""
    os.environ.pop("DATABASE_URL", None)
    verify_env()
    source = STORE / "builds/phase11-rc2"
    raw = (source / "candidate.json").read_bytes()
    check(record["label"] == source.name and digest(raw) == record["receipt"], "Candidate receipt")
    original = json.loads(raw)
    check(original["inputs"][PRIVATE] == STUDY and original["build"] == record["build"], "Archive")
    inventory(ROOT)
    current = {name: digest(data) for name, data in inputs()}
    check(PRIVATE not in current and {**current, PRIVATE: STUDY} == original["inputs"],
          "Expected only the private study to be removed")
    check(manifest(source, original["inputs"]) == original, "Original candidate changed")
    print(original["build"], len(current), "current inputs plus archived study,",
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
        inventory(ROOT, args.built)
        print("Reviewed file inventory matched. Distribution permission is separate.")
