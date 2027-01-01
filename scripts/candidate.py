"""Build or verify a locked local release from the reviewed Git index."""
import hashlib
import json
import os
from pathlib import Path
import re
import subprocess
import sys

STORE = Path("D:/DevStorage/PickMyView")
BASE = STORE / "builds"
ROOT = Path(__file__).resolve().parents[1]
INPUTS = ["apps", "packages", ".prettierignore", ".prettierrc.json", "package.json",
          "package-lock.json", "eslint.config.mjs", "prisma.config.ts"]
BLOCKED = re.compile(rb"-----BEGIN [A-Z ]*PRIVATE KEY-----|(?:AKIA|ASIA)[A-Z0-9]{16}|(?:gh[pousr]_|github_pat_|sk-proj-)[\w-]{22,}|postgres(?:ql)?://[^/\s:]+:[^$@\s]{6,}@")


def digest(data):
    return hashlib.sha256(data).hexdigest()


def checked(*cmd, cwd=ROOT):
    return subprocess.check_output(cmd, cwd=cwd)


def verify_env():
    for name in ("TEMP", "TMP", "PLAYWRIGHT_BROWSERS_PATH", "NODE_COMPILE_CACHE",
                 "NPM_CONFIG_CACHE", "PYTHONPYCACHEPREFIX"):
        if not Path(os.environ[name]).resolve().is_relative_to(STORE):
            raise ValueError(name)
    if any(k.startswith(("NEXT_PUBLIC_", "PICKMYVIEW_", "OIDC_", "PG", "PMV_"))
           or k in ("DATABASE_URL", "BOOKING_PROVIDER", "NODE_OPTIONS", "VERCEL", "RENDER") for k in os.environ):
        raise ValueError("Use a clean build environment")


def inputs():
    files = checked("git", "ls-files", "-z", "--", *INPUTS).decode().strip("\0").split("\0")
    if checked("git", "diff", "--name-only", "--", *INPUTS):
        raise ValueError("Stage reviewed source changes before packaging")
    for name in sorted(files):
        path = ROOT / name
        if (not path.resolve().is_relative_to(ROOT) or path.is_symlink()
                or path.name.startswith(".env") or path.suffix in (".key", ".pem", ".pfx")):
            raise ValueError(name)
        data = path.read_bytes()
        if BLOCKED.search(data):
            raise ValueError("Review sensitive input " + name)
        yield name, data


def manifest(target, hashes):
    for name, value in hashes.items():
        if digest((target / name).read_bytes()) != value:
            raise ValueError("Input mismatch " + name)
    outputs = {}
    for sub in ["apps/web/.next", "apps/api/dist", "apps/api/generated"]:
        for path in sorted((target / sub).rglob("*")):
            if path.is_file() and "cache" not in path.relative_to(target / sub).parts:
                data = path.read_bytes()
                if BLOCKED.search(data):
                    raise ValueError("Review generated output " + path.name)
                # Next populates this route on the first browser visit. Compare
                # its body with the tracked icon before omitting runtime state.
                rel = path.relative_to(target).as_posix()
                if re.fullmatch(r"apps/web/\.next/server/route-cache/APP_ROUTE/"
                                r"[a-f0-9]{64}/\$/icon\.svg\.(body|meta)", rel):
                    body = path.with_suffix(".body")
                    meta = json.loads(path.with_suffix(".meta").read_bytes())
                    if (digest(body.read_bytes()) != hashes["apps/web/app/icon.svg"]
                            or meta["status"] != 200
                            or meta["headers"]["content-type"] != "image/svg+xml"
                            or meta["routeCache"]["owner"]["sourceRoute"] != "/icon.svg/route"):
                        raise ValueError("Unexpected runtime icon cache")
                    continue
                outputs[rel] = digest(data)
    return dict(build=(target / "apps/web/.next/BUILD_ID").read_text().strip(),
                node=checked("node", "-v").decode().strip(),
                npm=checked("npm.cmd", "-v").decode().strip(),
                lock=hashes["package-lock.json"],
                installed=digest((target / "node_modules/.package-lock.json").read_bytes()),
                inputs=hashes, outputs=outputs)


def main():
    # Do not forward a machine-wide database URL into the build process.
    os.environ.pop("DATABASE_URL", None)
    verify_env()
    mode, label = sys.argv[1:]
    if not re.fullmatch("phase11-rc[1-9][0-9]*", label) or mode not in ("build", "verify"):
        raise ValueError("Expected build|verify phase11-rcN")
    target = (BASE / label).resolve()
    if target.parent != BASE:
        raise ValueError("Invalid staging path")
    hashes = {}
    if mode == "build":
        target.mkdir()
    for name, data in inputs():
        hashes[name] = digest(data)
        if mode == "build":
            dest = target / name
            dest.parent.mkdir(parents=True, exist_ok=True)
            dest.write_bytes(data)
    receipt = target / "candidate.json"
    if mode == "build":
        subprocess.run(["npm.cmd", "ci", "--offline", "--ignore-scripts", "--no-audit",
                        "--no-fund"], cwd=target, check=True)
        subprocess.run(["npm.cmd", "run", "build"], cwd=target, check=True)
        info = manifest(target, hashes)
        receipt.write_text(json.dumps(info, indent=2) + "\n", encoding="utf-8")
    else:
        info = manifest(target, hashes)
        if info != json.loads(receipt.read_bytes()):
            raise ValueError("Candidate differs from manifest")
    print(info["build"], len(hashes), "inputs", len(info["outputs"]), "outputs",
          digest(receipt.read_bytes()))


if __name__ == "__main__":
    main()
