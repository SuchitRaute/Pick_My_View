"""Check the bytes to be published. Never print matching values."""
import re
import subprocess
import sys
from pathlib import PurePosixPath
from candidate import BLOCKED

PRIVATE = re.compile(
    rb"(?i)(?:[a-z0-9._%+-]+@(?:gmail|outlook|hotmail)\.com|"
    rb"(?:access_token|client_secret|api_key|password|relay_key)\s*[:=]\s*[\x22\x27][\w/+=.-]{16,}|"
    rb"(?:eyJ[\w-]{10,}\.[\w-]{10,}\.[\w-]{10,}|sb_secret_[\w-]{12,}))"
)


def git(*args):
    return subprocess.check_output(["git", *args])


def check(head):
    diff = ["HEAD^", "HEAD"] if head else ["--cached"]
    git("diff", *diff, "--check")
    paths = git("diff", *diff, "--name-only", "--diff-filter=ACMRT", "-z").decode().split("\0")
    failed = []
    count = 0
    for path in filter(None, paths):
        name = PurePosixPath(path)
        data = git("show", ("HEAD:" if head else ":") + path)
        count += 1
        if (name.name.startswith(".env") and name.name != ".env.example"
                or name.suffix.lower() in {".key", ".pem", ".dump", ".log", ".pfx", ".har"}
                or len(data) > 5_000_000 or BLOCKED.search(data) or PRIVATE.search(data)):
            failed.append(path)
    if failed:
        raise SystemExit("Review before publication: " + ", ".join(failed))
    if not count:
        raise SystemExit("No changed files checked")
    print("Checked", count, "files for credentials, personal addresses, sizes and whitespace")


if __name__ == "__main__":
    check(sys.argv[1:] == ["--head"])
